# Fire Sentinel - AI Fire Detection System

A real-time fire detection system powered by **YOLOv8** neural networks. Detect fire anomalies from images or live camera feeds with high accuracy.

---

## Features

✨ **Real-Time Detection** - Detect fire in images and live camera streams  
🧠 **AI-Powered** - Uses YOLOv8 (lightweight nano model)  
📱 **Web Interface** - Modern, intuitive UI with cyberpunk aesthetic  
📷 **Dual Mode** - Upload images or use live camera feed  
🔔 **Alert System** - Email notifications on fire detection (with cooldown)  
⚡ **Fast Processing** - Optimized for quick inference  
🌐 **CORS Enabled** - Cross-origin requests supported  

---

## Project Structure

```
aiproject/
├── backend/
│   ├── app.py              # Flask API server
│   ├── camera.py           # Camera/stream handler
│   ├── detector.py         # Fire detection logic (YOLOv8)
│   ├── requirements.txt    # Python dependencies
│   └── yolov8n.pt          # YOLOv8 nano model weights
├── frontend/
│   ├── index.html          # Main web interface
│   ├── script.js           # Client-side logic
│   └── styles.css          # UI styling
└── README.md               # This file
```

---

## Tech Stack

### Backend
- **Flask** - Web framework for API endpoints
- **OpenCV (cv2)** - Image processing
- **Ultralytics** - YOLOv8 model integration
- **NumPy** - Numerical computations
- **Flask-CORS** - Cross-Origin Resource Sharing

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling with animations
- **Vanilla JavaScript** - Dynamic interactions

### AI/ML
- **YOLOv8n** - Nano model for fire detection

---

## Installation

### Prerequisites
- Python 3.8+
- pip (Python package manager)

### Backend Setup

1. **Clone or navigate to the project:**
   ```bash
   cd aiproject/backend
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Verify YOLOv8 model:**
   - Ensure `yolov8n.pt` is in the backend folder
   - If missing, it will auto-download on first run

### Frontend
- No installation needed! The frontend is served automatically by Flask.

---

## Running the Application

### Start the Backend Server

```bash
cd backend
python app.py
```

The server will start on `http://localhost:5000`

### Access the Web Interface

Open your browser and navigate to:
```
http://localhost:5000
```

---

## API Endpoints

### Health Check
- **GET** `/health`
- Response: `{"status": "ok"}`

### Fire Detection
- **POST** `/detect`
- **Request:** Form data with image file
  ```
  Content-Type: multipart/form-data
  Field: image (binary)
  ```
- **Response:** 
  ```json
  {
    "fire_detected": true/false,
    "confidence": 0.0-1.0
  }
  ```

### Serve Frontend
- **GET** `/`
- Returns the main web interface

---

## Usage

### Upload Image Mode
1. Click "📁 Upload Image"
2. Select an image from your device
3. Click "Detect Fire"
4. View results with confidence scores

### Live Camera Mode
1. Click "📷 Live Camera"
2. Grant camera permissions when prompted
3. Real-time fire detection runs automatically

---

## Configuration

### Email Alerts (Optional)
Edit `app.py` to configure email notifications:

```python
ALERT_COOLDOWN = 30  # Seconds between alerts (prevent spam)
```

Set up email credentials in the `send_alert_if_needed()` function to enable notifications.

### Model Tuning
Modify detection parameters in `detector.py`:
- Confidence threshold
- IoU (Intersection over Union)
- Model size (nano, small, medium, large)

---

## Performance

- **Model**: YOLOv8n (Nano)
- **Input Resolution**: 640x640
- **Inference Time**: ~50-100ms per image (CPU)
- **Memory Usage**: Low (~500MB)

For faster inference, consider using a GPU:
```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

---

## Troubleshooting

### Issue: `ModuleNotFoundError: No module named 'flask'`
**Solution:** Install dependencies
```bash
pip install -r requirements.txt
```

### Issue: Camera not working
**Solution:** 
- Check browser permissions
- Use HTTPS in production
- Ensure `camera.py` is properly configured

### Issue: Slow detection
**Solution:**
- Use GPU acceleration
- Reduce input image size
- Switch to YOLOv8n (smaller) model

### Issue: False positives
**Solution:**
- Adjust confidence threshold in `detector.py`
- Retrain model with custom dataset (if needed)

---

## Future Enhancements

- 🎬 Video file support
- 📊 Detection history/analytics
- 🔐 Authentication system
- 🌍 Multi-language support
- 📈 Performance metrics dashboard
- 🤖 Model retraining pipeline
- 🚨 Integration with external alert systems (SMS, Slack)

---

## License

This project is open source. Feel free to use, modify, and distribute.

---

## Support

For issues, questions, or contributions:
1. Check the troubleshooting section
2. Review the codebase comments
3. Test with sample images

---

## Author

Fire Sentinel Development Team

**Version:** 1.0.0  
**Last Updated:** April 2026
