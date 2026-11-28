"use client";

import { useEffect, useRef } from "react";

// A real recording of the app. It only downloads and plays once you scroll to it,
// and it stays still for people who turned off animations.
export function DemoVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border bg-background shadow-2xl shadow-black/10">
      <div className="flex items-center gap-1.5 border-b bg-muted/50 px-4 py-3" aria-hidden>
        <span className="size-2.5 rounded-full bg-red-400" />
        <span className="size-2.5 rounded-full bg-amber-400" />
        <span className="size-2.5 rounded-full bg-emerald-400" />
      </div>
      <video
        ref={ref}
        src="/demo.mp4"
        poster="/demo-poster.jpg"
        width={1280}
        height={712}
        muted
        loop
        playsInline
        controls
        preload="none"
        aria-label="A walk through JobTrack: the dashboard, searching the table, dragging a card on the board and adding a note to its history"
        className="block h-auto w-full"
      />
    </div>
  );
}
