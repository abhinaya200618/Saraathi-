import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X } from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const [ready, setReady] = useState(false);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setReady(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }

    let cancelled = false;
    setError(null);
    setReady(false);

    async function start() {
      if (!window.isSecureContext) {
        setError('Camera access requires HTTPS or localhost.');
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Camera API is not supported in this browser.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setReady(true);
        }
      } catch (err) {
        const name = (err as { name?: string })?.name;
        if (name === 'NotAllowedError') {
          setError('Camera permission denied. Allow camera access in browser settings.');
        } else {
          setError((err as Error)?.message || 'Unable to start camera.');
        }
      }
    }

    void start();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [isOpen, facing]);

  if (!isOpen) return null;

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !ready) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `saarthi-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        onCapture(file);
        onClose();
      },
      'image/jpeg',
      0.9
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl bg-[#121026] border border-white/15 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div>
            <h3 className="text-sm font-semibold text-white">Local Camera Capture</h3>
            <p className="text-xs text-[#A39CCC]">
              Photos stay on this device and are read locally via offline OCR.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="p-2 rounded-lg text-[#B5AEE0] hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative bg-[#070611] aspect-video flex items-center justify-center overflow-hidden">
          {error ? (
            <div className="px-6 text-center text-sm text-rose-300 max-w-sm">{error}</div>
          ) : (
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/12 bg-white/5 hover:bg-white/10 text-xs font-medium text-[#E5E0FA] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Switch Camera</span>
          </button>

          <button
            type="button"
            disabled={!ready}
            onClick={handleSnap}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7C5CFF] hover:bg-[#8E72FF] disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Capture & Read Locally</span>
          </button>
        </div>
      </div>
    </div>
  );
};
