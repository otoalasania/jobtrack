"use client";

import { useEffect, useRef, useState } from "react";
import { MaximizeIcon, PauseIcon, PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

export function DemoVideo({ duration }: { duration: number }) {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<FullscreenVideo>(null);
  const pausedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        else if (!pausedByUser.current) video.play().catch(() => {});
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    pausedByUser.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function seek(seconds: number) {
    if (videoRef.current) videoRef.current.currentTime = seconds;
    setTime(seconds);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (playerRef.current?.requestFullscreen) playerRef.current.requestFullscreen();
    else videoRef.current?.webkitEnterFullscreen?.();
  }

  return (
    <div ref={playerRef} className="flex flex-col border bg-card text-card-foreground shadow-window">
      <video
        ref={videoRef}
        src="/demo.mp4"
        poster="/demo-poster.jpg"
        width={1280}
        height={720}
        muted
        loop
        playsInline
        preload="none"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        aria-label="A walk through JobTrack: the dashboard, searching the table, dragging a card on the board and adding a note to its history"
        className="block h-auto min-h-0 w-full flex-1 cursor-pointer object-contain"
      />
      <div className="flex items-center gap-3 border-t bg-muted p-3 sm:gap-4">
        <Button size="icon" onClick={togglePlay} aria-label={playing ? "Pause video" : "Play video"}>
          {playing ? <PauseIcon /> : <PlayIcon />}
        </Button>
        <div className="relative h-5 min-w-0 flex-1 border bg-card has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
          <div className="h-full bg-chart-1" style={{ width: `${Math.min(time / duration, 1) * 100}%` }} />
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={time}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Video position"
            aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
            className="absolute -inset-y-3 inset-x-0 m-0 h-11 w-full cursor-pointer opacity-0"
          />
        </div>
        <span className="text-sm font-semibold tabular-nums">
          {formatTime(time)} / {formatTime(duration)}
        </span>
        <Button variant="outline" size="icon" onClick={toggleFullscreen} aria-label="Full screen">
          <MaximizeIcon />
        </Button>
      </div>
    </div>
  );
}
