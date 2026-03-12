import cv2
import numpy as np
import base64
from shirt_transfer import transfer_pattern

def run_transfer(design_path, shirt_path, placement=None):
    """
    Wrapper for shirt_transfer.transfer_pattern to match the required evaluation format.
    """
    with open(design_path, "rb") as f:
        design_b64 = base64.b64encode(f.read()).decode('utf-8')
    with open(shirt_path, "rb") as f:
        shirt_b64 = base64.b64encode(f.read()).decode('utf-8')
        
    result = transfer_pattern(design_b64, shirt_b64, placement)
    
    if not result['success']:
        raise Exception(f"Transfer failed: {result.get('error')}")
        
    # Convert result b64 back to cv2
    res_data = result['result']
    if "," in res_data:
        res_data = res_data.split(",")[1]
    nparr = np.frombuffer(base64.b64decode(res_data), np.uint8)
    output_image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    return output_image, result.get('_mask')
