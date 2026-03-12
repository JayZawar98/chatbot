import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "evaluation_results.db")

def init_eval_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS batch_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        design_name TEXT,
        shirt_name TEXT,
        iou REAL,
        ssim REAL,
        lpips REAL,
        overall_score REAL,
        is_failure BOOLEAN,
        failure_reason TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    conn.commit()
    conn.close()

def save_batch_result(data):
    """
    data: dict containing design_name, shirt_name, iou, ssim, lpips, overall_score, is_failure, failure_reason
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO batch_results 
    (design_name, shirt_name, iou, ssim, lpips, overall_score, is_failure, failure_reason)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        data['design_name'], data['shirt_name'], data['iou'], 
        data['ssim'], data['lpips'], data['overall_score'],
        data['is_failure'], data['failure_reason']
    ))
    conn.commit()
    conn.close()

def get_all_results():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM batch_results ORDER BY timestamp DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

if __name__ == "__main__":
    init_eval_db()
