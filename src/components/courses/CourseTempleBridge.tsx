"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Compass, Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { COURSES_META, type CourseId } from "@/lib/courses/schema";

interface BridgeLesson {
  id: string;
  course: CourseId;
  module: string;
  title: string;
  difficulty: string;
  href: string;
}

export function CourseTempleBridge({ lessons }: { lessons: BridgeLesson[] }) {
  const [course, setCourse] = useState<CourseId>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("synapse_chosen_course");
      if (saved === "ml" || saved === "quant" || saved === "cp") return saved;
    }
    return "ml";
  });
  const [open, setOpen] = useState(false);

  const courseLessons = lessons.filter((l) => l.course === course);
  const meta = COURSES_META[course];

  return (
    <div className="fixed bottom-4 left-4 z-30 flex flex-col items-start gap-2">
      {open && (
        <div className="w-80 border border-[#c9a24d]/40 bg-[#120f0c]/95 p-4 text-[#f2eadc] shadow-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#c9a24d]/20 pb-2">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[#c9a24d]">
                {meta.kanji} · Active Path
              </div>
              <div className="font-temple-serif text-base">{meta.title}</div>
            </div>
            <div className="flex gap-1">
              {(["ml", "quant", "cp"] as CourseId[]).map((cid) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => {
                    setCourse(cid);
                    localStorage.setItem("synapse_chosen_course", cid);
                  }}
                  className={`px-2 py-0.5 text-[10px] uppercase border ${
                    cid === course
                      ? "border-[#c9a24d] text-[#c9a24d] bg-[#c9a24d]/15"
                      : "border-[#c9a24d]/20 text-[#9c8e78]"
                  }`}
                >
                  {cid}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {courseLessons.map((l, idx) => (
              <Link
                key={l.id}
                href={l.href}
                className="flex items-center justify-between gap-2 border border-[#c9a24d]/20 bg-[#181410] px-3 py-2 text-xs hover:border-[#c9a24d]"
              >
                <span className="truncate">
                  {idx === 0 && <Sparkles className="w-3 h-3 inline text-[#c9a24d] mr-1" />}
                  {l.title}
                </span>
                <ArrowRight className="w-3 h-3 text-[#c9a24d] shrink-0" />
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#c9a24d]/15 text-[11px]">
            <Link href={`/?mode=choose`} className="text-[#c9a24d] hover:underline">
              Change Course Scroll
            </Link>
            <Link href={`/?replay=1`} className="inline-flex items-center gap-1 text-[#9c8e78] hover:text-[#f2eadc]">
              <RotateCcw className="w-3 h-3" /> Replay Intro
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 border border-[#c9a24d]/50 bg-[#120f0c]/90 px-3.5 py-2 text-xs uppercase tracking-wider text-[#c9a24d] hover:border-[#c9a24d] shadow-lg"
      >
        <Compass className="w-3.5 h-3.5" />
        {meta.title} ({courseLessons.length} Shrines)
      </button>
    </div>
  );
}
