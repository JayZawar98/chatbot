import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip().strip('"').strip("'")

try:
    genai.configure(api_key=GEMINI_API_KEY)
    print(f"Testing gemini-flash-latest with NEW KEY...")
    model = genai.GenerativeModel('gemini-flash-latest')
    response = model.generate_content("Hello, provide a 1 sentence response.")
    print(f"SUCCESS: {response.text.strip()}")
except Exception as e:
    print(f"FAILED: {e}")
