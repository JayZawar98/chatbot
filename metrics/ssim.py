from skimage.metrics import structural_similarity as ssim
import cv2
import numpy as np

def calculate_ssim(output_image, ground_truth_image):
    """
    Computes Structural Similarity Index (SSIM) between two images.
    Images should be same size np.ndarrays.
    """
    # Ensure same size
    if output_image.shape != ground_truth_image.shape:
        ground_truth_image = cv2.resize(ground_truth_image, (output_image.shape[1], output_image.shape[0]))
    
    # Convert to grayscale for SSIM if color
    if len(output_image.shape) == 3:
        gray_out = cv2.cvtColor(output_image, cv2.COLOR_BGR2GRAY)
        gray_gt = cv2.cvtColor(ground_truth_image, cv2.COLOR_BGR2GRAY)
    else:
        gray_out = output_image
        gray_gt = ground_truth_image
        
    score, _ = ssim(gray_out, gray_gt, full=True)
    return float(score)
