"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ReadingMode = "deep" | "crisp";
export type ThemeMode = "dark" | "light";

interface ReadingModeContextValue {
  readingMode: ReadingMode;
  setReadingMode: (mode: ReadingMode) => void;
  toggleReadingMode: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  completedSlugs: string[];
  toggleComplete: (slug: string) => void;
  markComplete: (slug: string) => void;
  isCompleted: (slug: string) => boolean;
  bookmarkedIds: string[];
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
}

const ReadingModeContext = createContext<ReadingModeContextValue | null>(null);
const STORAGE_KEY = "synapseml_guided_progress_v1";
const BOOKMARK_KEY = "synapseml_kb_bookmarks_v1";

export function ReadingModeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [readingMode, setReadingMode] = useState<ReadingMode>("deep");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompletedSlugs(parsed);
      }
      const savedBm = localStorage.getItem(BOOKMARK_KEY);
      if (savedBm) {
        const parsedBm = JSON.parse(savedBm);
        if (Array.isArray(parsedBm)) setBookmarkedIds(parsedBm);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
  }, [theme]);

  const persist = (next: string[]) => {
    setCompletedSlugs(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persistBookmarks = (next: string[]) => {
    setBookmarkedIds(next);
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleComplete = (slug: string) => {
    if (completedSlugs.includes(slug)) {
      persist(completedSlugs.filter((s) => s !== slug));
    } else {
      persist([...completedSlugs, slug]);
    }
  };

  const markComplete = (slug: string) => {
    if (!completedSlugs.includes(slug)) {
      persist([...completedSlugs, slug]);
    }
  };

  const isCompleted = (slug: string) => completedSlugs.includes(slug);

  const toggleBookmark = (id: string) => {
    if (bookmarkedIds.includes(id)) {
      persistBookmarks(bookmarkedIds.filter((x) => x !== id));
    } else {
      persistBookmarks([...bookmarkedIds, id]);
    }
  };

  const isBookmarked = (id: string) => bookmarkedIds.includes(id);

  const toggleReadingMode = () => {
    setReadingMode((prev) => (prev === "deep" ? "crisp" : "deep"));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ReadingModeContext.Provider
      value={{
        readingMode,
        setReadingMode,
        toggleReadingMode,
        theme,
        toggleTheme,
        completedSlugs,
        toggleComplete,
        markComplete,
        isCompleted,
        bookmarkedIds,
        toggleBookmark,
        isBookmarked,
      }}
    >
      {children}
    </ReadingModeContext.Provider>
  );
}

export function useReadingMode() {
  const ctx = useContext(ReadingModeContext);
  if (!ctx) {
    throw new Error("useReadingMode must be used within ReadingModeProvider");
  }
  return ctx;
}
