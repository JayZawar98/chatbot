import sqlite3
import os
from datetime import datetime

# ==========================================
# 📁 DATABASE CONFIGURATION
# ==========================================
DB_PATH = "chat_history.db"

def get_db_connection():
    """Create a persistent database connection and return it."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Automatically create tables on application startup."""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Create conversations table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    # 2. Create messages table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversation_id INTEGER,
        sender TEXT, -- "user" or "bot"
        message TEXT, -- actual text OR image path/base64
        message_type TEXT, -- "text" or "image"
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (conversation_id) REFERENCES conversations (id)
    )
    ''')
    
    # 3. Create evaluation_logs table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS evaluation_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT,
        gcs REAL,
        ssim REAL,
        overall_score REAL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    conn.commit()
    conn.close()
    print(f"✅ Database initialized: {os.path.abspath(DB_PATH)}")

def create_conversation():
    """Creates a new conversation row and returns the conversation ID."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO conversations DEFAULT VALUES")
    conversation_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return conversation_id

def save_message(conversation_id, sender, message_text, message_type="text"):
    """
    Inserts a message into the messages table and commits immediately.
    Logs the action for debugging.
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute(
            "INSERT INTO messages (conversation_id, sender, message, message_type) VALUES (?, ?, ?, ?)",
            (conversation_id, sender, message_text, message_type)
        )
        
        conn.commit()
        conn.close()
        
        # DEBUG LOGGING (Requirement 7)
        preview = (message_text[:50] + '...') if len(message_text) > 50 else message_text
        if message_type == "image":
            preview = "[Image Data]"
            
        print(f"DEBUG: Message saved to DB: [{sender}] {preview} (Type: {message_type}, Conv: {conversation_id})")
        return True
    except Exception as e:
        print(f"❌ ERROR saving to DB: {e}")
        return False

def get_conversation_history(conversation_id):
    """Returns all messages for a specific conversation ordered by timestamp."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT sender, message, message_type, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC",
        (conversation_id,)
    )
    rows = cursor.fetchall()
    history = [dict(row) for row in rows]
    conn.close()
    return history

def get_all_conversations():
    """Returns a list of all conversations for the history sidebar."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, created_at FROM conversations ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conversations = [dict(row) for row in rows]
    conn.close()
    return conversations

def log_evaluation_result(session_id, gcs, ssim, overall):
    """Logs an accuracy result for evaluation."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO evaluation_logs (session_id, gcs, ssim, overall_score) VALUES (?, ?, ?, ?)",
            (session_id, gcs, ssim, overall)
        )
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        print(f"❌ ERROR logging evaluation: {e}")
        return False

def get_evaluation_matrix():
    """Returns all logs and aggregate accuracy from the NEW unified system."""
    try:
        # Check if chatbot.db exists in current dir
        db_file = "chatbot.db"
        if not os.path.exists(db_file):
            print(f"⚠️ Warning: {db_file} not found at {os.getcwd()}")
            return {"logs": [], "stats": {"avg_accuracy": 0, "sample_count": 0}}

        # Use a separate connection to chatbot.db
        conn = sqlite3.connect(db_file)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        # New system table is evaluation_results
        cursor.execute("SELECT * FROM evaluation_results ORDER BY timestamp DESC")
        logs = [dict(row) for row in cursor.fetchall()]
        
        # Adjust field names to match what the old frontend expects (gcs, ssim, created_at)
        formatted_logs = []
        for log in logs:
            formatted_logs.append({
                "session_id": log["session_id"],
                "gcs": log["iou"],
                "ssim": log["ssim"],
                "overall_score": log["overall_score"],
                "created_at": log["timestamp"]
            })
            
        cursor.execute("SELECT AVG(overall_score) as avg_accuracy, COUNT(*) as sample_count FROM evaluation_results")
        stats = dict(cursor.fetchone())
        
        conn.close()
        return {"logs": formatted_logs, "stats": stats}
    except Exception as e:
        print(f"Error bridging evaluation data: {e}")
        # Fallback to empty if not ready
        return {"logs": [], "stats": {"avg_accuracy": 0, "sample_count": 0}}

if __name__ == "__main__":
    init_db()
