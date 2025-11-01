import { useEffect, useRef, useState } from "react";

export default function Video() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [fps, setFps] = useState(10); // frames per second

  //Start camera manually
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setIsStreaming(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Camera access denied. Please enable permissions.");
    }
  };

  //Stop camera manually
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
      setIsStreaming(false);
      setPrediction(null);
    }
  };

  //Function to capture and send frame
  const sendFrame = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Match canvas to video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw current frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64String = canvas.toDataURL("image/jpeg").split(",")[1];

    // Send to backend (mock or actual)
    try {
      const res = await fetch("http://localhost:5000/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frame: base64String,
          frame_id: `frame_${Date.now()}`,
        }),
      });

      const data = await res.json();
      setPrediction(data);
    } catch (err) {
      console.error("Error sending frame:", err);
    }
  };

  // Real-time loop — only runs when streaming
  useEffect(() => {
    if (!isStreaming) return;
    const interval = 1000 / fps;
    const loop = setInterval(sendFrame, interval);
    return () => clearInterval(loop);
  }, [isStreaming, fps]);

  // Stop camera when leaving page
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  return (
    <div className="p-6 text-center">
      <h1 className="text-3xl font-bold mb-4">🎥 Real-Time Defect Detection</h1>

      <div className="flex flex-col items-center gap-4">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="rounded-lg border w-[480px] h-[360px] bg-black"
        />

        <canvas ref={canvasRef} className="hidden" />

        <div className="flex gap-4 mt-3">
          {!isStreaming ? (
            <button
              onClick={startCamera}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
            >
              Start Camera
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg"
            >
              Stop Camera
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 mt-4">
          <label className="text-gray-700 font-medium">FPS:</label>
          <input
            type="range"
            min="1"
            max="30"
            value={fps}
            onChange={(e) => setFps(Number(e.target.value))}
            className="w-48"
          />
          <span className="text-gray-700">{fps} fps</span>
        </div>

        {prediction && (
          <div className="mt-4 p-4 border rounded bg-gray-50 text-left w-[480px]">
            <h2 className="text-xl font-semibold mb-2">Live Prediction</h2>
            <p className="text-sm text-gray-700">
              <strong>Class:</strong>{" "}
              {prediction?.top_prediction?.class ?? "N/A"}
            </p>
            <p className="text-sm text-gray-700">
              <strong>Confidence:</strong>{" "}
              {(prediction?.top_prediction?.confidence * 100).toFixed(2)}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
