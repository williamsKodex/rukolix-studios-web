"use client";

import { useEffect, useRef } from "react";

/**
 * Plays an Agora video track into a div. Agora owns the <video> element
 * it creates inside, so this only hands it a container and stops it on
 * unmount or when the track changes.
 */
export default function VideoTile({ track, mirror = false, fit = "cover", className = "", children }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!track || !ref.current) return;
    track.play(ref.current, { fit, mirror });
    return () => {
      try {
        track.stop();
      } catch {
        // Track already closed.
      }
    };
  }, [track, mirror, fit]);

  return (
    <div className={`relative overflow-hidden bg-black ${className}`}>
      <div ref={ref} className="absolute inset-0" />
      {children}
    </div>
  );
}
