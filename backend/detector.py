from ultralytics import YOLO

# Load YOLO model
model = YOLO("yolov8n.pt")  # you can replace with fire-trained model

def detect_fire(frame):
    results = model(frame)

    fire_detected = False

    # 1. First run YOLO detection (if you ever use a custom fire YOLO model, check classes here)
    for result in results:
        for box in result.boxes:
            conf = float(box.conf[0])
            # If you train a fire model, check class == fire. Right now, we ignore COCO objects for fire.
            
    # 2. Add OpenCV Color / Thermal Masking to actually detect the fire element!
    import cv2
    import numpy as np

    # Convert the image to HSV color space
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)

    # Define color range for fire (bright yellow/orange/red)
    lower_fire = np.array([5, 50, 50], dtype="uint8")
    upper_fire = np.array([35, 255, 255], dtype="uint8")

    # Threshold the HSV image to get only fire colors
    mask = cv2.inRange(hsv, lower_fire, upper_fire)

    # Count how many fire-colored pixels exist
    fire_pixels = cv2.countNonZero(mask)
    print(f"[*] Fire pixels detected: {fire_pixels}")
    
    # If the threshold is large enough, we classify as fire!
    if fire_pixels > 500:  
        fire_detected = True

    return fire_detected