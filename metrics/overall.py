def calculate_overall_score(iou, ssim, lpips):
    """
    Computes a weighted overall accuracy score.
    overall_score = 0.4 * IoU + 0.3 * SSIM + 0.3 * (1 - LPIPS)
    """
    return 0.4 * iou + 0.3 * ssim + 0.3 * (1 - lpips)
