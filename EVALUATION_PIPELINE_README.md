# Automated Evaluation Pipeline - README

This pipeline automates the accuracy testing of the shirt design transfer feature.

## Directory Structure
- `/dataset`: Contains `designs/`, `shirts/`, and `ground_truth/` images. Includes `generator.py` for synthetic data.
- `/metrics`: Core implementations for IoU, SSIM, LPIPS, and Weighted Overall Score.
- `/scripts`: `batch_runner.py` for large-scale tests and `wrapper.py` for the transfer function.
- `/database`: SQLite database storing all batch results.
- `/dashboard`: Streamlit dashboard for visualization.

## How to Run

### 1. Prepare Dataset
Place your images in:
- `dataset/designs/`
- `dataset/shirts/`
- Optional ground truth in `dataset/ground_truth/` (Format: `{design}_{shirt}_mask.png` and `{design}_{shirt}_result.png`)

### 2. Run Batch Evaluation
Execute the batch runner to process all combinations:
```bash
python scripts/batch_runner.py
```

### 3. Launch Dashboard
Visualize results with the Streamlit dashboard:
```bash
streamlit run dashboard/app.py
```

## Metrics & Thresholds
- **Placement (IoU)**: Threshold > 0.6
- **Appearance (SSIM)**: Threshold > 0.7
- **Perceptual (LPIPS)**: Threshold < 0.4
- **Overall Score**: `0.4*IoU + 0.3*SSIM + 0.3*(1-LPIPS)`
