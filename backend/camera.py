import cv2
from detector import detect_fire

def main():
    # Open the default camera (0 is usually the built-in webcam)
    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("Error: Could not open webcam.")
        return

    print("Camera started! Press 'q' to quit.")

    while True:
        # Read a frame from the camera
        ret, frame = cap.read()
        if not ret:
            print("Failed to grab frame.")
            break

        # Run detection
        fire_detected = detect_fire(frame)

        # Draw results on the frame
        if fire_detected:
            # Display "FIRE DETECTED" in red color
            cv2.putText(frame, "FIRE DETECTED", (50, 50), 
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 3, cv2.LINE_AA)
            # You can also call your send_alert() function here if you want! 
            # (Make sure to add a delay so it doesn't send 30 emails per second)
        else:
            # Normal state
            cv2.putText(frame, "Monitoring for fire...", (50, 50), 
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2, cv2.LINE_AA)

        # Show the video feed in a new window
        cv2.imshow('Fire Detection Camera Feed', frame)

        # Press 'q' to exit the camera window
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    # Clean up
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
