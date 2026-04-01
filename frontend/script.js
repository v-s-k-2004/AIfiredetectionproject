const SERVER = "/detect";

let stream = null;
let autoScanInterval = null;
let frameCount = 0;
let fpsTimer = null;
let lastFps = 0;

// ─── Sound Alert ─────────────────────────────────────────────────────────────

function playAlertSound() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
}

// ─── Mode Switch ─────────────────────────────────────────────────────────────

function switchMode(mode) {
    const uploadMode = document.getElementById("uploadMode");
    const cameraMode = document.getElementById("cameraMode");
    const uploadBtn  = document.getElementById("uploadModeBtn");
    const camBtn     = document.getElementById("cameraModeBtn");

    clearResult();

    if (mode === "upload") {
        uploadMode.style.display = "block";
        cameraMode.style.display = "none";
        uploadBtn.classList.add("active");
        camBtn.classList.remove("active");
        stopCamera();
    } else {
        uploadMode.style.display = "none";
        cameraMode.style.display = "block";
        camBtn.classList.add("active");
        uploadBtn.classList.remove("active");
        showCameraPlaceholder();
    }
}

// ─── Upload Mode ──────────────────────────────────────────────────────────────

function updateFileName() {
    const input = document.getElementById("imageInput");
    const text  = document.getElementById("uploadText");
    text.innerText = input.files.length > 0 ? input.files[0].name : "Select an image to analyze";
}

async function uploadImage() {
    const input = document.getElementById("imageInput");
    if (input.files.length === 0) {
        showResult("Please select an image first.", "");
        return;
    }

    const formData = new FormData();
    formData.append("image", input.files[0]);

    setLoading(true);
    clearResult();

    try {
        const data = await postToServer(formData);
        displayResult(data.fire_detected);
        logEntry(data.fire_detected);
    } catch (err) {
        showResult("⚠ Error connecting to server.", "");
        console.error(err);
    } finally {
        setLoading(false);
    }
}

// ─── Camera Mode ──────────────────────────────────────────────────────────────

async function startCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "environment" }
        });

        const video = document.getElementById("videoFeed");
        video.srcObject = stream;

        // Remove placeholder if any
        const ph = document.querySelector(".cam-offline");
        if (ph) ph.remove();

        // Show scan line
        document.getElementById("scanLine").style.display = "block";

        // Show/hide buttons
        document.getElementById("startCamBtn").style.display = "none";
        document.getElementById("stopCamBtn").style.display = "inline-block";
        document.getElementById("snapBtn").style.display = "inline-block";

        // FPS counter
        startFpsCounter();

        showResult("📷 Camera active — scan a frame or enable auto-scan", "");
    } catch (err) {
        showResult("⚠ Camera access denied. Please allow camera permissions.", "");
        console.error(err);
    }
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(t => t.stop());
        stream = null;
    }

    stopAutoScan();
    stopFpsCounter();

    const video = document.getElementById("videoFeed");
    video.srcObject = null;

    document.getElementById("scanLine").style.display = "none";
    document.getElementById("startCamBtn").style.display = "inline-block";
    document.getElementById("stopCamBtn").style.display = "none";
    document.getElementById("snapBtn").style.display = "none";
    document.getElementById("autoScanToggle").checked = false;
    document.getElementById("hudFps").innerText = "-- FPS";

    showCameraPlaceholder();
    clearResult();
}

function showCameraPlaceholder() {
    const container = document.getElementById("cameraContainer");
    // Clear old placeholder
    const old = container.querySelector(".cam-offline");
    if (old) old.remove();

    const ph = document.createElement("div");
    ph.className = "cam-offline";
    ph.innerHTML = `<span>📷</span><p>CAMERA OFFLINE</p>`;
    container.appendChild(ph);
}

async function snapAndDetect() {
    if (!stream) {
        showResult("⚠ Camera is not active.", "");
        return;
    }

    const blob = await captureFrameBlob();
    if (!blob) return;

    setLoading(true);
    clearResult();

    try {
        const formData = new FormData();
        formData.append("image", blob, "frame.jpg");
        const data = await postToServer(formData);
        displayResult(data.fire_detected);
        logEntry(data.fire_detected);
        drawOverlay(data.fire_detected);
    } catch (err) {
        showResult("⚠ Error connecting to server.", "");
        console.error(err);
    } finally {
        setLoading(false);
    }
}

function captureFrameBlob() {
    const video = document.getElementById("videoFeed");
    if (!video.videoWidth) return null;

    const canvas = document.createElement("canvas");
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);

    return new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.85));
}

// ─── Auto-Scan ────────────────────────────────────────────────────────────────

function toggleAutoScan() {
    const on = document.getElementById("autoScanToggle").checked;
    if (on) {
        if (!stream) {
            document.getElementById("autoScanToggle").checked = false;
            showResult("⚠ Start the camera first.", "");
            return;
        }
        startAutoScan();
    } else {
        stopAutoScan();
    }
}

function startAutoScan() {
    const ms = parseInt(document.getElementById("scanInterval").value);
    autoScanInterval = setInterval(() => snapAndDetect(), ms);
}

function stopAutoScan() {
    if (autoScanInterval) {
        clearInterval(autoScanInterval);
        autoScanInterval = null;
    }
}

// ─── Canvas Overlay ───────────────────────────────────────────────────────────

function drawOverlay(fireDected) {
    const canvas = document.getElementById("overlayCanvas");
    const video  = document.getElementById("videoFeed");
    canvas.width  = video.clientWidth;
    canvas.height = video.clientHeight;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (fireDected) {
        ctx.strokeStyle = "rgba(239,68,68,0.8)";
        ctx.lineWidth = 2;
        ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

        ctx.fillStyle = "rgba(239,68,68,0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 14px Orbitron, monospace";
        ctx.textAlign = "center";
        ctx.fillText("⚠ FIRE DETECTED", canvas.width / 2, canvas.height / 2);
    }

    // Clear after 3 sec
    setTimeout(() => ctx.clearRect(0, 0, canvas.width, canvas.height), 3000);
}

// ─── FPS Counter ─────────────────────────────────────────────────────────────

function startFpsCounter() {
    const video = document.getElementById("videoFeed");
    fpsTimer = setInterval(() => {
        if (video.srcObject) {
            // Estimate FPS from stream track settings
            const track = video.srcObject.getVideoTracks()[0];
            if (track) {
                const settings = track.getSettings();
                const fps = settings.frameRate ? Math.round(settings.frameRate) : "~30";
                document.getElementById("hudFps").innerText = `${fps} FPS`;
            }
        }
    }, 1000);
}

function stopFpsCounter() {
    if (fpsTimer) { clearInterval(fpsTimer); fpsTimer = null; }
}

// ─── Server ───────────────────────────────────────────────────────────────────

async function postToServer(formData) {
    const response = await fetch(SERVER, { method: "POST", body: formData });
    if (!response.ok) throw new Error("Server error: " + response.status);
    return response.json();
}

// ─── UI Helpers ──────────────────────────────────────────────────────────────

function displayResult(fireDetected) {
    if (fireDetected) {
        showResult("🔥 CRITICAL: FIRE DETECTED", "danger");
        playAlertSound();
    } else {
        showResult("✅ SAFE: No Anomalies", "safe");
    }
}

function showResult(text, cls) {
    const el = document.getElementById("result");
    el.innerText = text;
    el.className = cls ? `${cls} show` : "show";
}

function clearResult() {
    const el = document.getElementById("result");
    el.className = "";
    el.innerText = "";
}

function setLoading(on) {
    const btn    = document.getElementById("detectBtn");
    const text   = document.getElementById("btnText");
    const loader = document.getElementById("loader");

    if (!btn) return; // Camera mode

    if (on) {
        btn.classList.add("loading");
        if (text) text.style.display = "none";
        if (loader) loader.style.display = "block";
    } else {
        btn.classList.remove("loading");
        if (text) text.style.display = "block";
        if (loader) loader.style.display = "none";
    }
}

function logEntry(fireDetected) {
    const logBox  = document.getElementById("alertLog");
    const logList = document.getElementById("logList");

    logBox.style.display = "block";

    const now = new Date().toLocaleTimeString();
    const li  = document.createElement("li");
    li.className = fireDetected ? "fire" : "safe";
    li.innerHTML = fireDetected
        ? `🔥 <strong>FIRE DETECTED</strong> — ${now}`
        : `✅ Clear — ${now}`;

    logList.prepend(li);

    // Keep log to 20 entries
    while (logList.children.length > 20) logList.removeChild(logList.lastChild);
}