from flask import Flask, request, jsonify
from flask_cors import CORS
import time
import re
import base64
import io
from PIL import Image
from main_database import init_db, create_conversation, save_message, get_conversation_history, get_all_conversations, get_evaluation_matrix
from shirt_transfer import transfer_pattern
from evaluation_utils import audit_transfer
from database.evaluation_db import init_eval_db, get_all_results, get_accuracy_matrix, get_stats, run_evaluation_session

app = Flask(__name__)
CORS(app)

# Initialize databases
init_db()
init_eval_db()

# ==========================================
# 🔑 API CONFIGURATION
# ==========================================
# The API key is now loaded securely from the .env file

import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip().strip('"').strip("'")
USE_REAL_AI = os.getenv("USE_REAL_AI", "False").lower() == "true"
# ==========================================

import os
try:
    import google.generativeai as genai
except ImportError:
    genai = None

# System prompt for the chatbot
SYSTEM_PROMPT = """You are a professional customer support chatbot.

Your responsibilities:
1. Understand the user's query clearly.
2. Provide helpful, concise, and friendly responses.
3. If the user shares a link or media, acknowledge it.
4. If the query is unclear, ask clarifying questions.
5. Always maintain a polite tone.

Response Rules:
- Keep answers under 5 sentences unless needed.
- Avoid technical jargon.
- Provide actionable help when possible.
"""

def call_gemini_api(user_message, image_data=None):
    """Call the Gemini API to get a real response, supporting multimodal input"""
    if not genai:
        return "Error: google-generativeai library not installed."
    if not GEMINI_API_KEY:
        return "Error: Gemini API key not set."
        
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-flash-latest')
        
        prompt_parts = [f"{SYSTEM_PROMPT}\n\nUser Message: {user_message}"]
        
        if image_data:
            try:
                # Handle data URL prefix
                if ',' in image_data:
                    image_data = image_data.split(',')[1]
                
                image_bytes = base64.b64decode(image_data)
                img = Image.open(io.BytesIO(image_bytes))
                
                # Ensure image is in a supported format and size
                if img.mode != 'RGB':
                    img = img.convert('RGB')
                
                # Resize if too large (Gemini has limits, and good to optimize)
                max_size = (1024, 1024)
                img.thumbnail(max_size, Image.LANCZOS)
                
                prompt_parts.append(img)
            except Exception as img_err:
                print(f"Image processing error: {img_err}")
                # Continue with just text if image fails
        
        response = model.generate_content(prompt_parts)
        return response.text
    except Exception as e:
        error_msg = str(e)
        print(f"Gemini API Error: {error_msg}")
        if "429" in error_msg:
            return "⚠️ Rate limit reached. Please wait a moment."
        return f"Error calling Gemini: {error_msg}"

# Mock LLM responses (Fallback)
def generate_bot_response(user_message, context=None):
    """
    Generate a bot response based on user message.
    """
    # If Real AI is enabled, try to use it
    if USE_REAL_AI:
        return call_gemini_api(user_message)

    # --- BELOW IS THE MOCK LOGIC (Fallback) ---
    
    # Detect if message contains links
    url_pattern = r'https?://[^\s]+'
    urls = re.findall(url_pattern, user_message)
    
    # Context-aware responses
    if urls:
        url = urls[0]
        domain = re.search(r'https?://([^/]+)', url).group(1)
        return f"I can see you've shared a link from {domain}. Let me know what you'd like help with regarding this link, and I'll do my best to assist you!"
    
    # Greeting detection
    greetings = ['hello', 'hi', 'hey', 'greetings']
    if any(greeting in user_message.lower() for greeting in greetings):
        return "Hello! 👋 How can I help you today? Feel free to ask me anything or share links and media for assistance."
    
    # Help/support keywords
    help_keywords = ['help', 'support', 'assist', 'problem', 'issue']
    if any(keyword in user_message.lower() for keyword in help_keywords):
        return "I'm here to help! Could you please provide more details about what you need assistance with? The more specific you are, the better I can help you."
    
    # Question detection
    if '?' in user_message:
        return "That's a great question! Based on what you're asking, I'd recommend providing more context so I can give you the most accurate answer. What specific aspect would you like to know more about?"
    
    # Default intelligent response
    responses = [
        "I understand what you're saying. Could you elaborate a bit more so I can provide the most helpful response?",
        "That is interesting! Tell me more.",
        "I'm here to help! What would you like to know or accomplish with this?",
        "Got it! Let me know if you have any specific questions.",
        "I see. Is there anything specific you'd like me to help you with?"
    ]
    
    # Simple hash-based selection for consistency
    index = sum(ord(c) for c in user_message) % len(responses)
    return responses[index]


@app.route('/api/conversations', methods=['POST', 'GET'])
def manage_conversations():
    """Create or list conversations"""
    try:
        if request.method == 'POST':
            conv_id = create_conversation()
            return jsonify({'conversation_id': conv_id})
        else:
            conversations = get_all_conversations()
            return jsonify({'conversations': conversations})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history/<int:conversation_id>', methods=['GET'])
def history(conversation_id):
    """Retrieve chat history for a session"""
    try:
        messages = get_conversation_history(conversation_id)
        return jsonify({'history': messages})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analyze-image', methods=['POST'])
def analyze_image():
    """Dedicated endpoint for image analysis"""
    try:
        data = request.json
        image_data = data.get('image') # Base64
        user_message = data.get('message', 'Describe this image.')
        conversation_id = data.get('conversation_id')
        
        if not image_data:
            return jsonify({'error': 'No image data provided'}), 400
            
        # 1. Save user image message to DB (Store image data in message column as requested)
        if conversation_id:
            save_message(conversation_id, 'user', image_data, 'image')
            
        # 2. Call Gemini Vision
        analysis = call_gemini_api(user_message, image_data)
        
        # 3. Save bot response to DB
        if conversation_id:
            save_message(conversation_id, 'bot', analysis, 'text')
            
        return jsonify({
            'reply': analysis,
            'timestamp': time.time()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Main chat endpoint with persistence and optional image support
    """
    try:
        data = request.json
        user_message = data.get('message', '')
        image_data = data.get('image') # Support for image in main chat too
        conversation_id = data.get('conversation_id')
        context = data.get('context', {})
        
        if not user_message and not image_data:
            return jsonify({'error': 'Message or image is required'}), 400
        
        if not conversation_id:
            conversation_id = create_conversation()
        
        # 1. Save user message (Store image data in message column if type is image)
        msg_type = 'image' if image_data else 'text'
        content = image_data if image_data else user_message
        save_message(conversation_id, 'user', content, msg_type)
        
        # 2. Generate AI response
        bot_reply = call_gemini_api(user_message, image_data) if USE_REAL_AI else generate_bot_response(user_message, context)
        
        # 3. Save bot response
        save_message(conversation_id, 'bot', bot_reply, 'text')
        
        return jsonify({
            'reply': bot_reply,
            'conversation_id': conversation_id,
            'timestamp': time.time()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/chat/stream', methods=['POST'])
def chat_stream():
    """
    Streaming endpoint for real-time responses
    """
    try:
        data = request.json
        user_message = data.get('message', '')
        
        # Generate response
        bot_reply = generate_bot_response(user_message)
        
        # Simulate streaming by sending chunks
        def generate():
            words = bot_reply.split()
            for i, word in enumerate(words):
                chunk = word + (' ' if i < len(words) - 1 else '')
                yield f"data: {chunk}\n\n"
                time.sleep(0.05)  # Simulate typing delay
        
        return app.response_class(generate(), mimetype='text/event-stream')
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/transfer-design', methods=['POST'])
def shirt_design_transfer():
    """
    Endpoint for transferring pattern from source shirt to target shirt
    """
    try:
        data = request.json
        source_image = data.get('source_image')
        target_image = data.get('target_image')
        
        if not source_image or not target_image:
            return jsonify({'success': False, 'error': 'Both source and target images are required'}), 400
            
        result = transfer_pattern(source_image, target_image, data.get('placement'), data.get('source_crop'))
        
        # Background Evaluation Audit (Requirement: Separate feature)
        if result.get('success'):
            audit_transfer(source_image, target_image, result['result'], data.get('placement'))
            
        # Strip internal evaluation mask — numpy arrays are not JSON serializable
        result.pop('_mask', None)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/evaluation/matrix', methods=['GET'])
def get_eval_matrix():
    try:
        # Legacy data
        old_matrix = get_evaluation_matrix()
        
        # New system data
        new_matrix = get_accuracy_matrix()
        
        # Merge or prioritize (usually user wants the most recent/relevant)
        # For now, we'll keep the response format consistent but use new data source
        # if the request is coming from the new Accuracy Matrix view.
        return jsonify({"success": True, "matrix": old_matrix, "new_matrix": new_matrix})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'service': 'chatbot-api'})

# ==========================================
# 📊 EVALUATION SYSTEM ENDPOINTS
# ==========================================

@app.route('/api/dataset', methods=['GET'])
def get_dataset():
    """Returns all raw evaluation records"""
    try:
        data = get_all_results()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/accuracy-matrix', methods=['GET'])
def get_matrix():
    """Returns aggregated accuracy matrix by session"""
    try:
        data = get_accuracy_matrix()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/run-evaluation', methods=['POST'])
def run_eval():
    """Simulates a new shirt design transfer session"""
    try:
        result = run_evaluation_session()
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/statistics', methods=['GET'])
def get_statistics():
    """Returns summary metrics and chart data"""
    try:
        data = get_stats()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ==========================================


if __name__ == '__main__':
    print("🤖 Chatbot API Server Starting...")
    print("📡 Endpoints:")
    print("   POST /api/chat - Send message and get response")
    print("   POST /api/chat/stream - Get streaming response")
    print("   GET /api/health - Health check")
    print("\n🚀 Server running on http://localhost:5000")
    app.run(debug=True, port=5000)
