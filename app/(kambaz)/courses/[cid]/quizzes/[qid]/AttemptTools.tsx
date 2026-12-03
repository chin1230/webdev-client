"use client";

import { useEffect, useRef, useState } from "react";

export function Countdown({ until, onExpire }: { until: number; onExpire: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let done = false;
    function tick() {
      const time = Date.now();
      setNow(time);
      if (!done && time >= until) {
        done = true;
        onExpire();
      }
    }
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [until, onExpire]);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return (
    <p>
      Time remaining: {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </p>
  );
}

export function Camera({ onReady }: { onReady: (value: boolean) => void }) {
  const stream = useRef<MediaStream | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const alive = useRef(false);
  const [status, setStatus] = useState("");
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stream.current?.getTracks().forEach((t) => t.stop());
      onReady(false);
    };
  }, [onReady]);
  async function enable() {
    try {
      const next = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (!alive.current) {
        next.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current?.getTracks().forEach((t) => t.stop());
      stream.current = next;
      if (video.current) video.current.srcObject = next;
      onReady(true);
      setStatus("Camera enabled");
      next.getVideoTracks()[0].onended = () => {
        if (alive.current) {
          onReady(false);
          setStatus("Camera disconnected");
        }
      };
    } catch {
      setStatus("Allow camera access to continue.");
    }
  }
  return (
    <div>
      <p>Webcam required. The camera preview stays on this device.</p>
      <button type="button" className="rounded border px-3 py-1" onClick={enable}>
        Enable camera
      </button>
      <span className="ml-2">{status}</span>
      <video ref={video} muted autoPlay playsInline className="max-h-24" />
    </div>
  );
}
