"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface VirtualTryOnModalProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  productImage: string;
  category: string;
}

type Step = "input" | "processing" | "result";

export function VirtualTryOnModal({
  open,
  onClose,
  productName,
  productImage,
  category,
}: VirtualTryOnModalProps) {
  const [step, setStep] = useState<Step>("input");
  const [mode, setMode] = useState<"upload" | "camera">("upload");
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [resultPhoto, setResultPhoto] = useState<string | null>(null);
  const [overlayImg, setOverlayImg] = useState<string | null>(null);
  const [apiMessage, setApiMessage] = useState("");
  const [error, setError] = useState("");
  const [sliderPos, setSliderPos] = useState(50);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      setError("");
    }
    return () => stopCamera();
  }, [open]);

  const startCamera = async () => {
    setError("");
    setMode("camera");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 720 },
          height: { ideal: 960 },
        },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setError(
        "Camera access denied or unavailable. Please upload a photo instead.",
      );
      setMode("upload");
    }
  };

  const captureSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 800;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setUserPhoto(dataUrl);
    stopCamera();
    setMode("upload");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid JPG, PNG, or WebP image.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => setUserPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const runTryOn = async () => {
    if (!userPhoto) return;
    setError("");
    setStep("processing");
    try {
      const res = await fetch("/api/virtual-tryon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userImage: userPhoto,
          productImage,
          productName,
          category,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Try-on failed.");
      setResultPhoto(data.resultImage);
      setOverlayImg(data.productOverlay || null);
      setApiMessage(data.message || "");
      setSliderPos(50);
      setStep("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStep("input");
    }
  };

  const handleDownload = () => {
    if (!resultPhoto) return;
    const a = document.createElement("a");
    a.href = resultPhoto;
    a.download = `drapexis-tryon-${productName.toLowerCase().replace(/\s+/g, "-")}.jpg`;
    a.click();
  };

  const handleRetry = () => {
    setResultPhoto(null);
    setOverlayImg(null);
    setStep("input");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="pdp-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            stopCamera();
            onClose();
          }}
        >
          <motion.div
            className="pdp-modal"
            style={{
              maxWidth: 680,
              width: "92vw",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            initial={{ y: 20, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <div>
                <span className="eyebrow" style={{ color: "#9A7B56" }}>
                  AI Virtual Try-On Studio
                </span>
                <h3
                  className="serif"
                  style={{ fontSize: 28, fontWeight: 400, margin: "4px 0 0" }}
                >
                  {productName}
                </h3>
              </div>
              <button
                type="button"
                className="pdp-chip"
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
              >
                Close ✕
              </button>
            </div>

            {error && (
              <div
                style={{
                  padding: "10px 12px",
                  background: "#F6E4E4",
                  color: "#8E262E",
                  fontSize: 12,
                  marginBottom: 14,
                }}
              >
                {error}
              </div>
            )}

            {/* Step 1: Upload or Camera */}
            {step === "input" && (
              <div>
                <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                  <button
                    type="button"
                    className={`pdp-chip ${mode === "upload" ? "active" : ""}`}
                    onClick={() => {
                      stopCamera();
                      setMode("upload");
                    }}
                  >
                    Upload Photo
                  </button>
                  <button
                    type="button"
                    className={`pdp-chip ${mode === "camera" ? "active" : ""}`}
                    onClick={startCamera}
                  >
                    Use Camera
                  </button>
                </div>

                {mode === "camera" ? (
                  <div style={{ textAlign: "center" }}>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{
                        width: "100%",
                        maxHeight: 360,
                        objectFit: "cover",
                        background: "#121212",
                        border: "1px solid var(--line)",
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-gold"
                      style={{ marginTop: 14 }}
                      onClick={captureSnapshot}
                    >
                      Capture Photo
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: userPhoto ? "1fr 180px" : "1fr",
                      gap: 16,
                      alignItems: "center",
                    }}
                  >
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        border: "1px dashed #C8A97E",
                        background: "#FAF8F5",
                        padding: userPhoto ? 12 : 42,
                        textAlign: "center",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        style={{ display: "none" }}
                      />
                      {userPhoto ? (
                        <img
                          src={userPhoto}
                          alt="Uploaded preview"
                          style={{
                            width: "100%",
                            maxHeight: 320,
                            objectFit: "contain",
                          }}
                        />
                      ) : (
                        <>
                          <div style={{ fontSize: 28, marginBottom: 8 }}>✦</div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>
                            Click to upload a front-facing photo
                          </div>
                          <div
                            className="muted"
                            style={{ fontSize: 11, marginTop: 6 }}
                          >
                            JPG, PNG, or WebP · Well-lit plain background works
                            best
                          </div>
                        </>
                      )}
                    </div>

                    {userPhoto && (
                      <div
                        style={{
                          textAlign: "center",
                          border: "1px solid var(--line)",
                          padding: 10,
                        }}
                      >
                        <span className="eyebrow" style={{ fontSize: 9 }}>
                          Selected Garment
                        </span>
                        <img
                          src={productImage}
                          alt={productName}
                          style={{
                            width: "100%",
                            height: 150,
                            objectFit: "cover",
                            marginTop: 8,
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    justifyContent: "flex-end",
                    marginTop: 20,
                  }}
                >
                  {userPhoto && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setUserPhoto(null)}
                    >
                      Clear Photo
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-gold"
                    disabled={!userPhoto}
                    onClick={runTryOn}
                  >
                    Generate Virtual Try-On ↗
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Processing Animation */}
            {step === "processing" && (
              <div style={{ padding: "56px 20px", textAlign: "center" }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.4,
                    ease: "linear",
                  }}
                  style={{
                    width: 48,
                    height: 48,
                    border: "2px solid var(--line)",
                    borderTopColor: "#C8A97E",
                    borderRadius: "50%",
                    margin: "0 auto 18px",
                  }}
                />
                <div
                  className="serif"
                  style={{ fontSize: 24, marginBottom: 6 }}
                >
                  Fitting {productName}…
                </div>
                <p className="muted" style={{ fontSize: 12, margin: 0 }}>
                  Aligning garment proportions, lighting, and drape preview
                </p>
              </div>
            )}

            {/* Step 3: Before / After Comparison Slider */}
            {step === "result" && userPhoto && resultPhoto && (
              <div>
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: 400,
                    overflow: "hidden",
                    background: "#121212",
                    border: "1px solid var(--line)",
                    userSelect: "none",
                  }}
                >
                  {/* Before (Original Photo) */}
                  <img
                    src={userPhoto}
                    alt="Before"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                  <span
                    className="pill"
                    style={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      zIndex: 3,
                      fontSize: 9,
                    }}
                  >
                    BEFORE
                  </span>

                  {/* After (Clipped Try-On View) */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      clipPath: `inset(0 0 0 ${sliderPos}%)`,
                      zIndex: 2,
                      background: "#121212",
                    }}
                  >
                    <img
                      src={resultPhoto}
                      alt="After Try-On"
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                    {overlayImg && (
                      <img
                        src={overlayImg}
                        alt="Garment preview overlay"
                        style={{
                          position: "absolute",
                          top: "26%",
                          left: "50%",
                          transform: "translateX(-50%)",
                          width: "38%",
                          maxHeight: "48%",
                          objectFit: "contain",
                          opacity: 0.82,
                          filter: "drop-shadow(0 12px 24px rgba(0,0,0,.45))",
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </div>
                  <span
                    className="pill"
                    style={{
                      position: "absolute",
                      top: 12,
                      right: 12,
                      zIndex: 3,
                      fontSize: 9,
                      background: "#C8A97E",
                      color: "#0B0B0C",
                    }}
                  >
                    AFTER
                  </span>

                  {/* Divider Line */}
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: `${sliderPos}%`,
                      width: 2,
                      background: "#C8A97E",
                      zIndex: 4,
                      pointerEvents: "none",
                    }}
                  />

                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    aria-label="Compare before and after try-on"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      opacity: 0,
                      cursor: "ew-resize",
                      zIndex: 5,
                    }}
                  />
                </div>

                {apiMessage && (
                  <p
                    className="muted"
                    style={{ fontSize: 11, marginTop: 10, marginBottom: 0 }}
                  >
                    {apiMessage}
                  </p>
                )}

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    marginTop: 18,
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleRetry}
                  >
                    ↺ Try Another Photo
                  </button>
                  <button
                    type="button"
                    className="btn btn-gold"
                    onClick={handleDownload}
                  >
                    Download Preview ↓
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
