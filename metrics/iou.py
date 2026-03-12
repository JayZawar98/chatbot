import cv2
import numpy as np

def calculate_iou(predicted_mask, ground_truth_mask):
    """
    Computes Intersection over Union (IoU) for binary masks.
    masks are np.ndarrays (binary or 0-255).
    """
    # Ensure binary
    p_mask = (predicted_mask > 0).astype(np.uint8)
    gt_mask = (ground_truth_mask > 0).astype(np.uint8)
    
    intersection = np.logical_and(p_mask, gt_mask).sum()
    union = np.logical_or(p_mask, gt_mask).sum()
    
    if union == 0:
        return 0.0
    
    return float(intersection) / float(union)
