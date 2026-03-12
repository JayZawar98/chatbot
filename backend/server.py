"""
Mock Backend Server for Chatbot Demo
This is a simple Flask server that simulates AI responses
"""

from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import time
import json
import random

app = Flask(__name__)
CORS(app)

# Mock AI responses based on context
RESPONSES = {
    'analytics-dashboard': [
        "Based on your current metrics, I can see that revenue is trending upward. Would you like me to break down the contributing factors?",
        "Your conversion rate has improved by 0.8% this month. This is likely due to the recent UX improvements.",
        "I notice you're viewing the {metric} metric. The {change} change is {sentiment}. Would you like insights on how to improve it?",
        "Your active user count is strong at 8,492. Compared to last month, this represents solid growth.",
        "The average session duration has decreased slightly. This could indicate users are finding what they need faster, or there might be engagement issues to investigate.",
    ],
    'default': [
        "I'm here to help! What would you like to know?",
        "That's an interesting question. Let me think about that...",
        "Based on the information available, here's what I can tell you...",
        "I understand you're asking about {topic}. Here's my analysis...",
        "Great question! Let me provide some insights on that.",
    ]
}

def generate_response(message, context):
    """Generate a contextual response"""
    project_context = context.get('projectContext', 'default')
    context_data = context.get('contextData', {})
    
    # Select response pool based on project
    response_pool = RESPONSES.get(project_context, RESPONSES['default'])
    response = random.choice(response_pool)
    
    # Add context-specific information
    if 'selectedMetric' in context_data and context_data['selectedMetric']:
        metric = context_data['selectedMetric']
        response = response.replace('{metric}', metric)
        response = response.replace('{change}', 'positive' if random.random() > 0.5 else 'negative')
        response = response.replace('{sentiment}', 'encouraging' if random.random() > 0.5 else 'concerning')
    
    # Add message-specific context
    response = response.replace('{topic}', message[:50])
    
    return response

@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle chat messages"""
    try:
        data = request.json
        message = data.get('message', '')
        context = data.get('context', {})
        stream = data.get('stream', False)
        
        if not message:
            return jsonify({'error': 'No message provided'}), 400
        
        # Generate response
        response_text = generate_response(message, context)
        
        # Handle streaming
        if stream:
            def generate():
                words = response_text.split(' ')
                for word in words:
                    chunk = {
                        'type': 'chunk',
                        'content': word + ' '
                    }
                    yield f"data: {json.dumps(chunk)}\n\n"
                    time.sleep(0.05)  # Simulate typing delay
                
                yield f"data: {json.dumps({'type': 'end'})}\n\n"
            
            return Response(generate(), mimetype='text/event-stream')
        
        # Standard response
        return jsonify({
            'response': response_text,
            'metadata': {
                'timestamp': time.time(),
                'context': context.get('projectContext', 'default')
            }
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history', methods=['GET', 'POST', 'DELETE'])
def history():
    """Handle chat history (mock implementation)"""
    if request.method == 'GET':
        # Return empty history for demo
        return jsonify({'history': []})
    
    elif request.method == 'POST':
        # Accept history but don't store it
        return jsonify({'success': True})
    
    elif request.method == 'DELETE':
        # Accept clear request
        return jsonify({'success': True})

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'chatbot-api'})

if __name__ == '__main__':
    print("🚀 Mock Chatbot API Server")
    print("📡 Running on http://localhost:8000")
    print("💡 This is a demo server with simulated AI responses")
    print()
    app.run(host='0.0.0.0', port=8000, debug=True)
