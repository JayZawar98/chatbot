import sqlite3
import os
import random
import uuid
from datetime import datetime

DB_PATH = "chatbot.db"

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_eval_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create evaluation_results table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS evaluation_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT NOT NULL,
        design_name TEXT,
        shirt_name TEXT,
        iou REAL,
        ssim REAL,
        lpips REAL,
        overall_score REAL,
        is_failure BOOLEAN,
        failure_reason TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    # Check if empty, then populate with samples
    cursor.execute("SELECT COUNT(*) FROM evaluation_results")
    if cursor.fetchone()[0] == 0:
        generate_sample_data(20)
        
    conn.commit()
    conn.close()

def calculate_score(iou, ssim, lpips):
    # overall = (0.5 * IoU) + (0.4 * SSIM) + (0.1 * (1 - LPIPS))
    overall = (0.5 * iou) + (0.4 * ssim) + (0.1 * (1 - lpips))
    return round(overall, 4)

def check_failure(iou, overall_score):
    # Failure if IoU < 0.2 OR overall_score < 0.65
    if iou < 0.2 or overall_score < 0.65:
        return True, "Low Accuracy" if iou < 0.2 else "Quality Threshold Unmet"
    return False, ""

def generate_sample_data(count=10):
    designs = ["floral_design.jpg", "geometric_pattern.png", "vintage_logo.jpg", "abstract_art.webp", "minimalist_type.svg"]
    shirts = ["white_tee.jpg", "black_hoodie.png", "navy_polo.jpg", "gray_sweatshirt.webp", "red_tank.png"]
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    for _ in range(count):
        session_id = str(uuid.uuid4())[:8]
        design = random.choice(designs)
        shirt = random.choice(shirts)
        
        iou = round(random.uniform(0.1, 0.95), 4)
        ssim = round(random.uniform(0.3, 0.98), 4)
        lpips = round(random.uniform(0.05, 0.5), 4)
        
        overall = calculate_score(iou, ssim, lpips)
        is_failure, reason = check_failure(iou, overall)
        
        cursor.execute('''
            INSERT INTO evaluation_results 
            (session_id, design_name, shirt_name, iou, ssim, lpips, overall_score, is_failure, failure_reason)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (session_id, design, shirt, iou, ssim, lpips, overall, is_failure, reason))
        
    conn.commit()
    conn.close()

def get_all_results():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM evaluation_results ORDER BY timestamp DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def get_accuracy_matrix():
    conn = get_db_connection()
    cursor = conn.cursor()
    # Aggregated by session or overall depending on context, 
    # requirement 2 asks for "Aggregated accuracy table... with Session ID, Mean IoU %..."
    # This implies one row per session ID if multiple samples exist, or unique sessions.
    
    cursor.execute('''
        SELECT 
            session_id, 
            AVG(iou) as mean_iou, 
            AVG(ssim) as mean_ssim, 
            AVG(overall_score) as mean_overall,
            MAX(timestamp) as timestamp
        FROM evaluation_results 
        GROUP BY session_id 
        ORDER BY timestamp DESC
    ''')
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def get_stats():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM evaluation_results")
    total_count = cursor.fetchone()[0]
    
    cursor.execute("SELECT AVG(overall_score) FROM evaluation_results")
    avg_accuracy = cursor.fetchone()[0] or 0
    
    cursor.execute("SELECT COUNT(*) FROM evaluation_results WHERE is_failure = 1")
    failure_count = cursor.fetchone()[0]
    
    failure_rate = (failure_count / total_count) if total_count > 0 else 0
    
    # Detailed stats for charts
    cursor.execute("SELECT session_id, iou, ssim, overall_score, is_failure, timestamp FROM evaluation_results ORDER BY timestamp ASC")
    chart_data = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    
    return {
        "total_sample_count": total_count,
        "aggregate_feature_accuracy": round(avg_accuracy * 100, 2),
        "failure_rate": round(failure_rate * 100, 2),
        "chart_data": chart_data
    }

def save_evaluation_result(session_id, iou, ssim, lpips, design_name=None, shirt_name=None):
    """Saves a real evaluation result to the database."""
    overall = calculate_score(iou, ssim, lpips)
    is_failure, reason = check_failure(iou, overall)
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO evaluation_results 
        (session_id, design_name, shirt_name, iou, ssim, lpips, overall_score, is_failure, failure_reason)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (session_id, design_name, shirt_name, iou, ssim, lpips, overall, is_failure, reason))
    conn.commit()
    conn.close()
    return {"success": True, "session_id": session_id}

def run_evaluation_session():
    # Simulates a new transfer session
    session_id = str(uuid.uuid4())[:8]
    generate_sample_data(1) # Add one new record
    return {"status": "success", "session_id": session_id}

if __name__ == "__main__":
    init_eval_db()
