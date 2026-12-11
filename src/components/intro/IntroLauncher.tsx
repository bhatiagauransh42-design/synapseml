"use client";

import React, { Suspense } from "react";
import dynamic from "next/dynamic";

const CinematicIntro3D = dynamic(
  () => import("./CinematicIntro3D").then((m) => m.CinematicIntro3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-screen h-[100dvh] bg-[#050506] flex items-center justify-center text-xs uppercase tracking-[0.25em] text-[#c9a24d]">
        Awakening Blade...
      </div>
    ),
  }
);

export function IntroLauncher() {
  return (
    <Suspense fallback={<div className="w-screen h-[100dvh] bg-[#050506]" />}>
      <CinematicIntro3D />
    </Suspense>
  );
}
