import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip().strip('"').strip("'")

print(f"--- DIAGNOSTIC START ---")
print(f"Key Length: {len(GEMINI_API_KEY)}")

if not GEMINI_API_KEY:
    print("CRITICAL: No API key found in .env")
    exit(1)

try:
    genai.configure(api_key=GEMINI_API_KEY)
    print("Attempting to list models...")
    models = list(genai.list_models())
    
    if not models:
        print("No models found for this API key.")
    else:
        print(f"Found {len(models)} models:")
        for m in models:
            methods = ", ".join(m.supported_generation_methods)
            print(f"- {m.name} (Methods: {methods})")
            
    # Try a simple generation with a fallback list
    candidate_models = [
        'gemini-1.5-flash-latest',
        'gemini-1.5-flash',
        'gemini-1.5-pro',
        'gemini-pro',
        'gemini-1.0-pro'
    ]
    
    print("\n--- TEST GENERATION ---")
    success = False
    for model_name in candidate_models:
        try:
            print(f"Testing model: {model_name}...", end=" ")
            model = genai.GenerativeModel(model_name)
            response = model.generate_content("Say 'OK'")
            print(f"SUCCESS: {response.text.strip()}")
            success = True
            print(f"\n✅ RECOMMENDATION: Use '{model_name}'")
            break
        except Exception as e:
            err = str(e)
            if "404" in err:
                print("404 Not Found")
            else:
                print(f"Error: {err}")
    
    if not success:
        print("\n❌ All test models failed.")

except Exception as e:
    print(f"CRITICAL ERROR during diagnostic: {e}")

print(f"--- DIAGNOSTIC END ---")
