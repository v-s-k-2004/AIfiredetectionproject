from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from detector import detect_fire
import smtplib
import time

import os

app = Flask(__name__, static_folder="../frontend", static_url_path="")
CORS(app, resources={r"/*": {"origins": "*"}})

@app.route("/")
def index():
    return app.send_static_file("index.html")

# Simple rate-limit for email alerts (don't spam)
last_alert_time = 0
ALERT_COOLDOWN = 30  # seconds


@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint"""
    return jsonify({"status": "ok"})


@app.route("/detect", methods=["POST"])
def detect():
    if "image" not in request.files:
        return jsonify({"error": "No image provided"}), 400

    file = request.files["image"]

    # Convert image to OpenCV format
    file_bytes = np.frombuffer(file.read(), np.uint8)
    frame = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)

    if frame is None:
        return jsonify({"error": "Invalid image"}), 400

    fire = detect_fire(frame)

    # Optionally send email alert (with cooldown so it doesn't spam)
    if fire:
        send_alert_if_needed()

    return jsonify({
        "fire_detected": fire
    })


def send_alert_if_needed():
    global last_alert_time
    now = time.time()
    
    # Sound alarm (ALWAYS beep immediately for fire)
    import winsound
    winsound.Beep(2500, 1000) # Frequency, duration
    
    if now - last_alert_time < ALERT_COOLDOWN:
        return  # Still in cooldown for email/remote alert
    last_alert_time = now
    send_alert()


def send_alert():
    sender = "your_email@gmail.com"
    password = "your_password"
    receiver = "receiver@gmail.com"

    message = "Subject: 🔥 Fire Alert!\n\nFire Detected! Take action immediately!"

    try:
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(sender, password)
        server.sendmail(sender, receiver, message)
        server.quit()
        print("✅ Alert email sent!")
    except Exception as e:
        print(f"⚠ Email alert failed: {e}")


if __name__ == "__main__":
    app.run(debug=True, port=3000)