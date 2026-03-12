import requests
import base64
import os

API_URL = "http://localhost:5000/api/analyze-image"

# Create a small dummy image in base64 (1x1 red dot)
dummy_image_b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="

payload = {
    "message": "What is in this image?",
    "image": f"data:image/png;base64,{dummy_image_b64}",
    "conversation_id": None
}

try:
    print("Testing /api/analyze-image...")
    response = requests.post(API_URL, json=payload)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
