import cv2
import numpy as np
import base64
import io
from PIL import Image

def base64_to_cv2(b64_string):
    if "," in b64_string:
        b64_string = b64_string.split(",")[1]
    img_bytes = base64.b64decode(b64_string)
    nparr = np.frombuffer(img_bytes, np.uint8)
    return cv2.imdecode(nparr, cv2.IMREAD_COLOR)

def cv2_to_base64(img):
    _, buffer = cv2.imencode('.jpg', img, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    b64_string = base64.b64encode(buffer).decode('utf-8')
    return f"data:image/jpeg;base64,{b64_string}"

def get_shirt_mask(img, manual_rect=None):
    """
    Classical CV segmentation using GrabCut with contour cleanup and adaptive padding.
    """
    h, w = img.shape[:2]
    mask = np.zeros(img.shape[:2], np.uint8)
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)

    if manual_rect:
        # Add 10% padding to allow GrabCut better context for background vs shirt
        pad_w = int(manual_rect['width'] * 0.1)
        pad_h = int(manual_rect['height'] * 0.1)
        
        rx = max(0, int(manual_rect['x']) - pad_w)
        ry = max(0, int(manual_rect['y']) - pad_h)
        rw = min(w - rx, int(manual_rect['width']) + 2 * pad_w)
        rh = min(h - ry, int(manual_rect['height']) + 2 * pad_h)
        rect = (rx, ry, rw, rh)
    else:
        margin_w, margin_h = int(w * 0.1), int(h * 0.1)
        rect = (margin_w, margin_h, w - 2*margin_w, h - 2*margin_h)

    try:
        # Increased iterations for better convergence on complex edges
        cv2.grabCut(img, mask, rect, bgdModel, fgdModel, 7, cv2.GC_INIT_WITH_RECT)
        mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
        
        # Cleanup: Keep largest contour (the shirt)
        contours, _ = cv2.findContours(mask2, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if contours:
            largest_cnt = max(contours, key=cv2.contourArea)
            clean_mask = np.zeros_like(mask2)
            cv2.drawContours(clean_mask, [largest_cnt], -1, 1, thickness=cv2.FILLED)
            mask2 = clean_mask
            
        # Dilate mask slightly to be less aggressive at the design boundaries
        # This prevents the jagged "cut off" look seen in the user's example
        dilation_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
        mask2 = cv2.dilate(mask2, dilation_kernel, iterations=1)
        
        # Smooth edges
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
        mask2 = cv2.morphologyEx(mask2, cv2.MORPH_CLOSE, kernel)
        mask2 = cv2.GaussianBlur(mask2.astype(float), (5, 5), 0)
        return mask2
    except:
        return np.ones((h, w), np.float64)

def remove_background_smart(img):
    """
    Isolate design from white/uniform background using GrabCut inside the crop.
    """
    h, w = img.shape[:2]
    mask = np.zeros((h, w), np.uint8)
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    
    # Rectangle covering everything but a 1px border
    rect = (1, 1, w-2, h-2)
    
    try:
        cv2.grabCut(img, mask, rect, bgdModel, fgdModel, 3, cv2.GC_INIT_WITH_RECT)
        alpha = np.where((mask == 2) | (mask == 0), 0, 255).astype('uint8')
        # Smooth the alpha
        alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    except:
        # Fallback to thresholding
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        _, alpha = cv2.threshold(gray, 245, 255, cv2.THRESH_BINARY_INV)

    b, g, r = cv2.split(img)
    return cv2.merge([b, g, r, alpha])

def transfer_pattern(source_b64, target_b64, placement=None, source_crop=None):
    try:
        source_img = base64_to_cv2(source_b64)
        target_img = base64_to_cv2(target_b64)

        # 0. Precise Crop (Absolute coordinates from Requirement 3)
        if source_crop:
            sx, sy = int(source_crop['x']), int(source_crop['y'])
            sw, sh = int(source_crop['width']), int(source_crop['height'])
            source_img = source_img[sy:sy+sh, sx:sx+sw]

        # 1. High-Fidelity Background Removal
        source_rgba = remove_background_smart(source_img)

        # 2. Precise Target Segmentation
        target_mask_soft = get_shirt_mask(target_img, placement)

        # 3. Enhanced Lighting Map with Normalization
        target_gray = cv2.cvtColor(target_img, cv2.COLOR_BGR2GRAY).astype(float)
        
        # Normalization: Anchor to shirt mean to preserve vibrancy
        shirt_pixels = target_gray[target_mask_soft > 0.5]
        shirt_mean = np.mean(shirt_pixels) if len(shirt_pixels) > 0 else 127.5
        lighting_map = target_gray / shirt_mean
        lighting_map = np.clip(lighting_map, 0.5, 1.5) # Avoid extreme highlights/shadows

        # 4. Accurate Warping (Requirement 4: INTER_LANCZOS4)
        if placement:
            x_t, y_t = int(placement['x']), int(placement['y'])
            w_t, h_t = int(placement['width']), int(placement['height'])
        else:
            x_t, y_t, w_t, h_t = cv2.boundingRect((target_mask_soft > 0.5).astype(np.uint8))
        
        # Warp with High Quality Smoothing (Requirement 4)
        warped_rgba = cv2.resize(source_rgba, (w_t, h_t), interpolation=cv2.INTER_LANCZOS4)
        
        h_t_img, w_t_img = target_img.shape[:2]
        pattern_canvas = np.zeros((h_t_img, w_t_img, 3), dtype=np.uint8)
        alpha_canvas = np.zeros((h_t_img, w_t_img), dtype=np.uint8)

        # Place onto canvas with boundary checks
        y1, y2 = max(0, y_t), min(h_t_img, y_t + h_t)
        x1, x2 = max(0, x_t), min(w_t_img, x_t + w_t)
        wy1, wy2 = max(0, -y_t), min(h_t, h_t_img - y_t)
        wx1, wx2 = max(0, -x_t), min(w_t, w_t_img - x_t)

        if y2 > y1 and x2 > x1:
            pattern_canvas[y1:y2, x1:x2] = warped_rgba[wy1:wy2, wx1:wx2, :3]
            alpha_canvas[y1:y2, x1:x2] = warped_rgba[wy1:wy2, wx1:wx2, 3]

        # 5. Realistic Composition (Fix Faded Look)
        # Combined mask of pattern alpha and shirt area
        final_alpha = (alpha_canvas.astype(float) / 255.0) * target_mask_soft
        final_alpha_3d = cv2.merge([final_alpha, final_alpha, final_alpha])
        
        # Multiply pattern by lighting Map
        # CRITICAL: lighting_map can be > 1.0 due to normalization. 
        # Use np.clip to prevent uint8 overflow (which causes cyan speckles/glitches)
        lit_pattern_float = pattern_canvas.astype(float) * cv2.merge([lighting_map, lighting_map, lighting_map])
        lit_pattern = np.clip(lit_pattern_float, 0, 255).astype(np.uint8)

        # Alpha Blend: (Foreground * Alpha) + (Background * (1-Alpha))
        final_blend = lit_pattern.astype(float) * final_alpha_3d + target_img.astype(float) * (1 - final_alpha_3d)
        final_output = np.clip(final_blend, 0, 255).astype(np.uint8)

        # Return the result image. Mask is attached separately for evaluation (not JSON-safe).
        res_uri = cv2_to_base64(final_output)
        response = {
            "success": True,
            "result": res_uri, # Already contains "data:image/jpeg;base64,"
        }
        # Attach mask as a non-serialized attribute for internal evaluation use only
        response["_mask"] = final_alpha
        return response

    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }
