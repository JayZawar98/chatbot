import requests
import sqlite3
import os

API_BASE = "http://localhost:5000/api"
DB_PATH = "chat_history.db"

def test_persistence():
    print("🚀 Starting Persistence Test...")
    
    # 1. Start a conversation
    try:
        r = requests.post(f"{API_BASE}/conversations")
        conv_id = r.json().get('conversation_id')
        print(f"✅ Conversation created: ID {conv_id}")
    except Exception as e:
        print(f"❌ Failed to create conversation: {e}")
        return

    # 2. Send a message
    try:
        payload = {"message": "Hello Persistence!", "conversation_id": conv_id}
        r = requests.post(f"{API_BASE}/chat", json=payload)
        print(f"✅ Message sent. Bot replied: {r.json().get('reply')[:30]}...")
    except Exception as e:
        print(f"❌ Failed to send message: {e}")
        return

    # 3. Verify DB file
    if os.path.exists(DB_PATH):
        print(f"✅ Database file found: {DB_PATH}")
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("SELECT sender, message, message_type FROM messages WHERE conversation_id = ?", (conv_id,))
        rows = cursor.fetchall()
        
        print(f"📊 Messages in DB for ID {conv_id}:")
        for row in rows:
            sender, msg, m_type = row
            print(f"   - [{sender}] {msg} (Type: {m_type})")
            
        if len(rows) >= 2:
            print("🎉 SUCCESS: Both user and bot messages found in DB!")
        else:
            print("⚠️ WARNING: Expected at least 2 messages, found fewer.")
            
        conn.close()
    else:
        print(f"❌ Database file NOT found at {DB_PATH}")

if __name__ == "__main__":
    test_persistence()
