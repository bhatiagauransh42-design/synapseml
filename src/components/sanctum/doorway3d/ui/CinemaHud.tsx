"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Video, Film, Volume2, VolumeX, Camera } from "lucide-react";
import type { CameraMode, PerfStats } from "../types";
import { TIMELINE_DURATION } from "../timeline";

interface CinemaHudProps {
  isPlaying: boolean;
  currentTime: number;
  cameraMode: CameraMode;
  audioEnabled: boolean;
  isRecording: boolean;
  exportStatus: string;
  stats: PerfStats;
  onTogglePlay: () => void;
  onReplay: () => void;
  onScrub: (t: number) => void;
  onToggleCamera: () => void;
  onToggleAudio: () => void;
  onRecordWebm: () => void;
  onDeterministicExport4K: () => void;
  onDeterministicExport8K: () => void;
}

export function CinemaHud({
  isPlaying,
  currentTime,
  cameraMode,
  audioEnabled,
  isRecording,
  exportStatus,
  stats,
  onTogglePlay,
  onReplay,
  onScrub,
  onToggleCamera,
  onToggleAudio,
  onRecordWebm,
  onDeterministicExport4K,
  onDeterministicExport8K,
}: CinemaHudProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let timer = window.setTimeout(() => setVisible(false), 4000);
    const wake = () => {
      setVisible(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(false), 4000);
    };
    window.addEventListener("pointermove", wake, { passive: true });
    window.addEventListener("keydown", wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("keydown", wake);
    };
  }, []);

  return (
    <div
      className={`pointer-events-auto absolute bottom-4 left-4 right-4 z-30 mx-auto max-w-5xl border border-[#c9a24d]/35 bg-[#0e0c0a]/92 px-4 py-3 text-xs text-[#f2eadc] shadow-2xl transition-opacity duration-500 ${
        visible || isRecording || exportStatus ? "opacity-100" : "opacity-20 hover:opacity-100"
      }`}
    >
      {/* Top row: Scrubber */}
      <div className="flex items-center gap-3 mb-2.5">
        <span className="w-12 font-mono text-[11px] text-[#c9a24d]">
          {currentTime.toFixed(2)}s
        </span>
        <input
          type="range"
          min={0}
          max={TIMELINE_DURATION}
          step={1 / 60}
          value={currentTime}
          onChange={(e) => onScrub(parseFloat(e.target.value))}
          aria-label="Cinema Timeline Scrubber"
          className="flex-1 accent-[#c9a24d] cursor-pointer"
        />
        <span className="w-12 text-right font-mono text-[11px] text-[#c8bca8]">
          {TIMELINE_DURATION.toFixed(1)}s
        </span>
      </div>

      {/* Bottom row: Controls & Export */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onTogglePlay} className="temple-plaque-btn text-[11px]">
            {isPlaying ? <Pause className="h-3.5 w-3.5 text-[#c9a24d]" /> : <Play className="h-3.5 w-3.5 text-[#c9a24d]" />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>

          <button type="button" onClick={onReplay} className="temple-plaque-btn text-[11px]">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>

          <button type="button" onClick={onToggleCamera} className="temple-plaque-btn text-[11px]">
            <Camera className="h-3.5 w-3.5 text-[#c9a24d]" />
            <span>{cameraMode === "cinematic" ? "Cinematic Camera" : "Free Orbit Camera"}</span>
          </button>

          <button type="button" onClick={onToggleAudio} className="temple-plaque-btn text-[11px]">
            {audioEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#c9a24d]" /> : <VolumeX className="h-3.5 w-3.5 text-[#c8bca8]" />}
            <span>{audioEnabled ? "Unmuted" : "Muted"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden sm:inline font-mono text-[10px] text-[#c8bca8] mr-1">
            {stats.fps} fps · {stats.renderWidth}×{stats.renderHeight}
          </span>
          <button
            type="button"
            onClick={onRecordWebm}
            disabled={isRecording}
            className="temple-seal-btn text-[11px] py-1.5 px-3"
          >
            <Video className="h-3.5 w-3.5 inline mr-1.5" />
            <span>{isRecording ? "Recording 15s..." : "Record & Download 15s Video (.webm)"}</span>
          </button>
          <button
            type="button"
            onClick={onDeterministicExport4K}
            className="temple-plaque-btn text-[11px]"
          >
            <Film className="h-3.5 w-3.5 text-[#c9a24d]" />
            <span>4K Export</span>
          </button>
          <button
            type="button"
            onClick={onDeterministicExport8K}
            className="temple-plaque-btn text-[11px]"
          >
            <Film className="h-3.5 w-3.5 text-[#c9a24d]" />
            <span>8K Tiled Still</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <div className="mt-2 text-[11px] text-[#c9a24d]">{exportStatus}</div>
      )}
    </div>
  );
}
