import cv2
import numpy as np
import random
import os

def augment_image(image, mask=None):
    """
    Applies random augmentations: scale, rotate, brightness, perspective.
    """
    h, w = image.shape[:2]
    
    # 1. Scaling
    scale = random.uniform(0.5, 1.2)
    new_h, new_w = int(h * scale), int(w * scale)
    image = cv2.resize(image, (new_w, new_h))
    if mask is not None:
        mask = cv2.resize(mask, (new_w, new_h))
    
    # 2. Rotation
    angle = random.uniform(-15, 15)
    M = cv2.getRotationMatrix2D((new_w//2, new_h//2), angle, 1.0)
    image = cv2.warpAffine(image, M, (new_w, new_h))
    if mask is not None:
        mask = cv2.warpAffine(mask, M, (new_w, new_h))
        
    # 3. Brightness
    brightness = random.uniform(0.7, 1.3)
    image = np.clip(image.astype(float) * brightness, 0, 255).astype(np.uint8)
    
    # 4. Perspective Distortion
    pts1 = np.float32([[0, 0], [new_w, 0], [0, new_h], [new_w, new_h]])
    offset = min(new_w, new_h) * 0.05
    pts2 = np.float32([
        [random.uniform(0, offset), random.uniform(0, offset)],
        [new_w - random.uniform(0, offset), random.uniform(0, offset)],
        [random.uniform(0, offset), new_h - random.uniform(0, offset)],
        [new_w - random.uniform(0, offset), new_h - random.uniform(0, offset)]
    ])
    M_persp = cv2.getPerspectiveTransform(pts1, pts2)
    image = cv2.warpPerspective(image, M_persp, (new_w, new_h))
    if mask is not None:
        mask = cv2.warpPerspective(mask, M_persp, (new_w, new_h))
        
    return image, mask

def load_dataset(designs_dir, shirts_dir):
    """
    Loads file paths for designs and shirts.
    """
    designs = [os.path.join(designs_dir, f) for f in os.listdir(designs_dir) if f.endswith(('.png', '.jpg', '.jpeg'))]
    shirts = [os.path.join(shirts_dir, f) for f in os.listdir(shirts_dir) if f.endswith(('.png', '.jpg', '.jpeg'))]
    return designs, shirts
