import streamlit as st
import pandas as pd
import sqlite3
import os
import matplotlib.pyplot as plt
import seaborn as sns

DB_PATH = "database/evaluation_results.db"

def load_data():
    if not os.path.exists(DB_PATH):
        return pd.DataFrame()
    conn = sqlite3.connect(DB_PATH)
    df = pd.read_sql_query("SELECT * FROM batch_results", conn)
    conn.close()
    return df

st.set_page_config(page_title="Shirt Transfer Accuracy Dashboard", layout="wide")

st.title("👕 Shirt Transfer Accuracy Evaluation Dashboard")

df = load_data()

if df.empty:
    st.warning("No evaluation data found. Run the batch runner script first.")
else:
    # 1. Metric Summaries
    col1, col2, col3, col4 = st.columns(4)
    with col1:
        st.metric("Mean Overall Accuracy", f"{df['overall_score'].mean():.2%}")
    with col2:
        st.metric("Mean IoU", f"{df['iou'].mean():.2%}")
    with col3:
        st.metric("Mean SSIM", f"{df['ssim'].mean():.2%}")
    with col4:
        st.metric("Mean LPIPS", f"{df['lpips'].mean():.3f}")

    # 2. Histograms
    st.subheader("Accuracy Distribution")
    fig, ax = plt.subplots(1, 2, figsize=(15, 5))
    sns.histplot(df['overall_score'], kde=True, ax=ax[0], color='skyblue')
    ax[0].set_title("Overall Score Distribution")
    sns.histplot(df['lpips'], kde=True, ax=ax[1], color='salmon')
    ax[1].set_title("LPIPS Score Distribution")
    st.pyplot(fig)

    # 3. Trends Over Time
    st.subheader("Accuracy Trends")
    df['timestamp'] = pd.to_datetime(df['timestamp'])
    trend_df = df.sort_values('timestamp')
    fig2, ax2 = plt.subplots(figsize=(15, 5))
    sns.lineplot(data=trend_df, x='timestamp', y='overall_score', ax=ax2)
    ax2.set_title("Overall Score Over Time")
    st.pyplot(fig2)

    # 4. Top Failures
    st.subheader("Top Failures")
    failures = df[df['is_failure'] == 1].sort_values('overall_score')
    if not failures.empty:
        st.table(failures[['design_name', 'shirt_name', 'iou', 'ssim', 'lpips', 'overall_score', 'failure_reason']].head(10))
    else:
        st.success("No failures detected based on current thresholds!")

    # 5. Raw Data
    if st.checkbox("Show Raw Data"):
        st.dataframe(df)
