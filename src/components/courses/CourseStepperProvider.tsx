"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { PublicPracticeQuestion } from "@/lib/courses/loader";
import type { CourseIntuitionQuestion, CourseId } from "@/lib/courses/schema";

interface CourseLessonContextValue {
  lessonId: string;
  course: CourseId;
  practice: PublicPracticeQuestion[];
  intuition: CourseIntuitionQuestion[];
  activeStep: number;
  setActiveStep: (step: number) => void;
  activeNodes: Record<string, string>;
  setActiveNodeForFlowchart: (flowchartId: string, nodeId: string) => void;
  solvedPracticeIds: string[];
  markPracticeSolved: (qId: string) => void;
  solvedIntuitionIds: string[];
  markIntuitionSolved: (qId: string) => void;
  lessonCompleted: boolean;
  markLessonComplete: () => void;
}

const CourseLessonContext = createContext<CourseLessonContextValue | null>(null);

export function useCourseLesson() {
  const ctx = useContext(CourseLessonContext);
  if (!ctx) throw new Error("useCourseLesson must be used inside CourseStepperProvider");
  return ctx;
}

export function CourseStepperProvider({
  lessonId,
  course,
  practice,
  intuition,
  children,
}: {
  lessonId: string;
  course: CourseId;
  practice: PublicPracticeQuestion[];
  intuition: CourseIntuitionQuestion[];
  children: React.ReactNode;
}) {
  const [activeStep, setActiveStep] = useState(1);
  const [activeNodes, setActiveNodes] = useState<Record<string, string>>({});
  const [solvedPracticeIds, setSolvedPracticeIds] = useState<string[]>([]);
  const [solvedIntuitionIds, setSolvedIntuitionIds] = useState<string[]>([]);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`synapse_course_progress_${lessonId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.practice)) setSolvedPracticeIds(parsed.practice);
        if (Array.isArray(parsed.intuition)) setSolvedIntuitionIds(parsed.intuition);
        if (parsed.completed) setLessonCompleted(true);
      }
      if (typeof window !== "undefined" && window.location.hash.startsWith("#step-")) {
        const n = Number(window.location.hash.replace("#step-", ""));
        if (n >= 1 && n <= 10) setActiveStep(n);
      }
    } catch {
      // ignore storage errors
    }
  }, [lessonId]);

  const persist = useCallback(
    (p: string[], i: string[], comp: boolean) => {
      try {
        localStorage.setItem(
          `synapse_course_progress_${lessonId}`,
          JSON.stringify({ practice: p, intuition: i, completed: comp })
        );
        if (comp) {
          const allRaw = localStorage.getItem("synapse_completed_course_lessons");
          const all: string[] = allRaw ? JSON.parse(allRaw) : [];
          if (!all.includes(lessonId)) {
            all.push(lessonId);
            localStorage.setItem("synapse_completed_course_lessons", JSON.stringify(all));
          }
        }
      } catch {
        // ignore
      }
    },
    [lessonId]
  );

  const setActiveNodeForFlowchart = useCallback((flowchartId: string, nodeId: string) => {
    setActiveNodes((prev) => ({ ...prev, [flowchartId]: nodeId }));
  }, []);

  const markPracticeSolved = useCallback(
    (qId: string) => {
      setSolvedPracticeIds((prev) => {
        const next = prev.includes(qId) ? prev : [...prev, qId];
        persist(next, solvedIntuitionIds, lessonCompleted);
        return next;
      });
    },
    [persist, solvedIntuitionIds, lessonCompleted]
  );

  const markIntuitionSolved = useCallback(
    (qId: string) => {
      setSolvedIntuitionIds((prev) => {
        const next = prev.includes(qId) ? prev : [...prev, qId];
        persist(solvedPracticeIds, next, lessonCompleted);
        return next;
      });
    },
    [persist, solvedPracticeIds, lessonCompleted]
  );

  const markLessonComplete = useCallback(() => {
    setLessonCompleted(true);
    persist(solvedPracticeIds, solvedIntuitionIds, true);
  }, [persist, solvedPracticeIds, solvedIntuitionIds]);

  return (
    <CourseLessonContext.Provider
      value={{
        lessonId,
        course,
        practice,
        intuition,
        activeStep,
        setActiveStep,
        activeNodes,
        setActiveNodeForFlowchart,
        solvedPracticeIds,
        markPracticeSolved,
        solvedIntuitionIds,
        markIntuitionSolved,
        lessonCompleted,
        markLessonComplete,
      }}
    >
      {children}
    </CourseLessonContext.Provider>
  );
}
