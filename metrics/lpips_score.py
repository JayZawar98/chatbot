import lpips
import torch
import numpy as np
import cv2

def calculate_lpips(img1, img2):
    """
    Computes LPIPS perceptual similarity between two images.
    Returns a score where 0 is identical and higher is more different.
    """
    loss_fn_alex = lpips.LPIPS(net='alex')
    
    # Preprocess images: scale to [-1, 1], convert to torch tensor [N, C, H, W]
    def preprocess(img):
        img = cv2.resize(img, (224, 224)) # Resize to standard for speed/AlexNet
        img = img.astype(np.float32) / 255.0
        img = img * 2.0 - 1.0
        img = np.transpose(img, (2, 0, 1)) # HWC to CHW
        img = img[np.newaxis, :, :, :] # Add batch dim
        return torch.from_numpy(img)

    t1 = preprocess(img1)
    t2 = preprocess(img2)
    
    with torch.no_grad():
        d = loss_fn_alex(t1, t2)
    
    return float(d.item())
