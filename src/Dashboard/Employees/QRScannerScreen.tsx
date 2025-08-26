import React, { useRef, useEffect, useState } from "react";
import axios from "axios";
import jsQR from "jsqr";

const QRScannerScreen: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraFacing, setCameraFacing] = useState<"user" | "environment">("environment");
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!scanning) return; // only start when scanning true

    let animationId: number;
    let stream: MediaStream;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: cameraFacing }
        });

        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true");
        await videoRef.current.play();

        videoRef.current.onloadedmetadata = () => {
          const canvas = canvasRef.current;
          if (!canvas || !videoRef.current) return;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          // set canvas size once
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;

          const tick = () => {
            if (!videoRef.current || !ctx || !scanning) return;

            ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);

            if (code) {
              handleScan(code.data);
            } else {
              animationId = requestAnimationFrame(tick);
            }
          };
          animationId = requestAnimationFrame(tick);
        };
      } catch (err) {
        console.error("Camera start failed", err);
        alert("Camera permission denied or no camera found.");
      }
    };

    startCamera();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      if (stream) stream.getTracks().forEach(track => track.stop());
      setScanning(false);
    };
  }, [scanning, cameraFacing]);

  const handleScan = async (data: string) => {
  setScanning(false);

  // 1. Debug: dekho QR se kya aa raha hai
  console.log("Raw scanned QR data:", data);

  // 2. Normalize string: trim & extra spaces remove
  const EmployeeQR = data.trim().replace(/\s+/g, ' ');

  // 3. Debug: server ko kya bheja jaa raha hai
  console.log("Sending EmployeeQR to server:", EmployeeQR);

  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

  try {
    const res = await axios.post(
      "http://localhost:5000/api/insertattendance",
      { EmployeeQR, A_Date: today }
    );

    console.log("Server response:", res.data); // Debug server response

    alert(
      `${res.data.msg}\nSignIn: ${res.data.data?.SignInTime || '-'}\nSignOut: ${res.data.data?.SignOutTime || '-'}\nTotal Hours: ${res.data.data?.TotalHours || 0}`
    );
  } catch (err: any) {
    console.error("Attendance error:", err.response?.data || err.message);
    alert("Attendance failed");
  }
};


  return (
    <div>
      <h2>Scan a QR</h2>
      <div style={{ marginBottom: "10px" }}>
        <button onClick={() => setCameraFacing("environment")}>Rear Camera</button>
        <button onClick={() => setCameraFacing("user")}>Front Camera</button>
      </div>
      <div style={{ marginBottom: "10px" }}>
        {!scanning ? (
          <button onClick={() => setScanning(true)}>Start Scanner</button>
        ) : (
          <button onClick={() => setScanning(false)}>Stop Scanner</button>
        )}
      </div>
      <video ref={videoRef} style={{ width: "100%", maxWidth: 400 }} />
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default QRScannerScreen;
