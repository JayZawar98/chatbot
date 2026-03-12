import cv2
import numpy as np
import base64
from main_database import log_evaluation_result
from shirt_transfer import remove_background_smart
from database.evaluation_db import save_evaluation_result

def base64_to_cv2(b64_string):
    if not b64_string: return None
    if "," in b64_string:
        b64_string = b64_string.split(",")[1]
    try:
        img_bytes = base64.b64decode(b64_string)
        nparr = np.frombuffer(img_bytes, np.uint8)
        return cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    except:
        return None

def calculate_iou(boxA, boxB):
    # box = [x, y, w, h]
    xA = max(boxA[0], boxB[0])
    yA = max(boxA[1], boxB[1])
    xB = min(boxA[0] + boxA[2], boxB[0] + boxB[2])
    yB = min(boxA[1] + boxA[3], boxB[1] + boxB[3])

    interWidth = max(0, xB - xA)
    interHeight = max(0, yB - yA)
    interArea = interWidth * interHeight

    boxAArea = boxA[2] * boxA[3]
    boxBArea = boxB[2] * boxB[3]

    return interArea / float(boxAArea + boxBArea - interArea + 1e-6)

def audit_transfer(source_img_b64, target_img_b64, result_img_b64, placement, session_id="standard"):
    """
    Audits a design transfer and logs metrics to the database.
    """
    try:
        source_crop = base64_to_cv2(source_img_b64)
        target_img = base64_to_cv2(target_img_b64)
        result_img = base64_to_cv2(result_img_b64)

        if source_crop is None or target_img is None or result_img is None:
            return False

        # 1. GCS: Geometric Consistency Score
        # Locate the pattern in the result image by diffing with target
        diff = cv2.absdiff(target_img, result_img)
        diff_gray = cv2.cvtColor(diff, cv2.COLOR_BGR2GRAY)
        _, diff_thresh = cv2.threshold(diff_gray, 20, 255, cv2.THRESH_BINARY)
        
        # Dilate to bridge gaps in thin line designs
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
        diff_thresh = cv2.dilate(diff_thresh, kernel, iterations=1)
        
        coords = cv2.findNonZero(diff_thresh)
        xr, yr, wr, hr = cv2.boundingRect(coords) if coords is not None else (0,0,0,0)
        
        target_box = [int(placement['x']), int(placement['y']), int(placement['width']), int(placement['height'])]
        rendered_box = [xr, yr, wr, hr]
        
        gcs = calculate_iou(target_box, rendered_box)

        # 2. Design-Centric SSIM Proxy: Texture Integrity
        ssim_proxy = 0.0
        if wr > 0 and hr > 0:
            # 2a. Isolate design in source
            source_rgba = remove_background_smart(source_crop)
            source_alpha = source_rgba[:, :, 3]
            
            # 2b. Tight Crop Source Design (Remove background padding)
            cnts, _ = cv2.findContours(source_alpha, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            if cnts:
                sx_t, sy_t, sw_t, sh_t = cv2.boundingRect(np.concatenate(cnts))
                tight_template = source_rgba[sy_t:sy_t+sh_t, sx_t:sx_t+sw_t, :3]
                tight_mask = source_alpha[sy_t:sy_t+sh_t, sx_t:sx_t+sw_t]
                
                # 2c. Prepare rendered region (Resize result area to match tight template's aspect)
                rendered_region = result_img[yr:yr+hr, xr:xr+wr]
                rendered_resized = cv2.resize(rendered_region, (sw_t, sh_t))
                
                # 2d. Masked Matching
                mask_3d = cv2.merge([tight_mask, tight_mask, tight_mask]) / 255.0
                src_masked = (tight_template.astype(float) * mask_3d).astype(np.uint8)
                res_masked = (rendered_resized.astype(float) * mask_3d).astype(np.uint8)
                
                res = cv2.matchTemplate(res_masked, src_masked, cv2.TM_CCOEFF_NORMED)
                ssim_proxy = max(0, float(res[0][0]))

        overall = (gcs + ssim_proxy) / 2
        
        # Log to Databases (Unifying old and new systems)
        log_evaluation_result(session_id, gcs, ssim_proxy, overall)
        save_evaluation_result(session_id, gcs, ssim_proxy, 0.1, "Audit Session", "Simulation") # LPIPS set to 0.1 as default
        
        return {
            "gcs": gcs,
            "ssim": ssim_proxy,
            "overall": overall
        }
    except Exception as e:
        print(f"Audit Error: {e}")
        return False
