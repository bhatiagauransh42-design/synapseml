"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Viewer } from "@photo-sphere-viewer/core";
import { CubemapTilesAdapter } from "@photo-sphere-viewer/cubemap-tiles-adapter";
import {
  TEMPLE_STATIONS,
  getStationById,
  type InWorldMark,
  type TempleStation,
} from "@/data/templeStations";
import { getAllTopics, getTopicBySlug } from "@/data/curriculum";
import {
  getScrollsByStation,
  type KnowledgeScrollItem,
} from "@/data/scrolls";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import type { StationHubBundle } from "@/lib/kb-data";
import { AmbientLifeCanvas } from "./AmbientLifeCanvas";
import { TempleDirectoryMap } from "./TempleDirectoryMap";
import { PrecinctMiniMap } from "./PrecinctMiniMap";
import { KosatsuBoardMark } from "@/components/study-board/KosatsuBoardMark";
import { StudyBoardPlayer } from "@/components/study-board/StudyBoardPlayer";
import { getStudyBoardByTopicSlug } from "@/lib/study-board/registry";
import { cn } from "@/lib/utils";

interface TempleTourViewerProps {
  stationId: string;
  totalHubCount?: number;
  allModuleCounts?: Record<string, number>;
  hubBundle?: StationHubBundle;
  overviewBundles?: Record<string, StationHubBundle>;
}

interface ProjectedMark extends InWorldMark {
  x: number;
  y: number;
  visible: boolean;
}

const RENDERED_STATIONS = new Set([
  "overview",
  "chumon",
  "bridge",
  "pavilion",
  "pagoda",
  "hondo",
  "shoro",
]);

const KOSATSU_MARK_COORDS: Record<string, { yaw: number; pitch: number }> = {
  bridge: { yaw: -0.22, pitch: -0.02 },
  overview: { yaw: -0.78, pitch: -0.22 },
  pavilion: { yaw: -1.35, pitch: -0.02 },
};

const KOSATSU_DEFAULT_TOPIC: Record<string, string> = {
  bridge: "linear-algebra",
  overview: "linear-algebra",
  pavilion: "gradient-descent",
};

export function TempleTourViewer({
  stationId,
  totalHubCount = 0,
  allModuleCounts,
  hubBundle,
  overviewBundles,
}: TempleTourViewerProps) {
  const router = useRouter();
  const { isCompleted, toggleComplete, completedSlugs } = useReadingMode();

  const station: TempleStation = useMemo(
    () => getStationById(stationId) ?? TEMPLE_STATIONS[0],
    [stationId]
  );

  const stationScrolls = useMemo(
    () => getScrollsByStation(station.id),
    [station.id]
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [ext, setExt] = useState<"avif" | "webp">("avif");
  const [flightTarget, setFlightTarget] = useState<TempleStation | null>(null);
  const [inkWipe, setInkWipe] = useState(false);

  // HUD & overlays
  const [hudVisible, setHudVisible] = useState(true);
  const [showArrivalTitle, setShowArrivalTitle] = useState(true);
  const [windVisible, setWindVisible] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [scrollOpen, setScrollOpen] = useState(false);
  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string | null>(
    null
  );
  const [selectedScroll, setSelectedScroll] =
    useState<KnowledgeScrollItem | null>(null);
  const [previewStationId, setPreviewStationId] = useState<string | null>(null);
  const [hubTypeFilter, setHubTypeFilter] = useState<string>("all");
  const [hubQuery, setHubQuery] = useState<string>("");
  const [miniMapOpen, setMiniMapOpen] = useState<boolean>(true);
  const [studyBoardOpen, setStudyBoardOpen] = useState<boolean>(false);
  const [studyBoardTopicSlug, setStudyBoardTopicSlug] = useState<string | null>(null);
  const studyBoardOpenRef = useRef<boolean>(false);

  const allTopics = useMemo(() => getAllTopics(), []);
  const nextRecommendedTopic = useMemo(
    () => allTopics.find((t) => !completedSlugs.includes(t.slug)) ?? null,
    [allTopics, completedSlugs]
  );

  const getBestAfterTitle = useCallback(
    (slug?: string): string | null => {
      if (!slug) return null;
      const idx = allTopics.findIndex((t) => t.slug === slug);
      if (idx <= 0) return null;
      const prev = allTopics[idx - 1];
      return completedSlugs.includes(prev.slug) ? null : prev.shortTitle;
    },
    [allTopics, completedSlugs]
  );

  const stationIdx = useMemo(
    () => TEMPLE_STATIONS.findIndex((s) => s.id === station.id),
    [station.id]
  );
  const prevStation = stationIdx > 0 ? TEMPLE_STATIONS[stationIdx - 1] : null;
  const nextStation =
    stationIdx >= 0 && stationIdx < TEMPLE_STATIONS.length - 1
      ? TEMPLE_STATIONS[stationIdx + 1]
      : null;

  // Projected in-world marks + guiding wind screen position
  const [marks, setMarks] = useState<ProjectedMark[]>([]);
  const [kosatsuPos, setKosatsuPos] = useState<{
    x: number;
    y: number;
    visible: boolean;
  }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [windPos, setWindPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  // Custom cursor
  const [cursor, setCursor] = useState({ x: -100, y: -100, active: false });

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);

    // Detect AVIF support (fallback to WebP if unsupported)
    const img = new Image();
    img.onload = () => setExt(img.width === 1 ? "avif" : "webp");
    img.onerror = () => setExt("webp");
    img.src =
      "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAABAA0ABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfAAAA";

    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Open specific scroll if linked from `/` search
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const scrollId = params.get("scroll");
    if (scrollId) {
      const hit = stationScrolls.find((s) => s.id === scrollId);
      if (hit) {
        setSelectedScroll(hit);
        setScrollOpen(true);
      }
    }
  }, [stationScrolls]);

  // Station arrival brush-stroke title held ~3s, then fades away
  useEffect(() => {
    setShowArrivalTitle(true);
    const timer = setTimeout(() => setShowArrivalTitle(false), 3200);
    return () => clearTimeout(timer);
  }, [station.id]);

  // HUD auto-fade after ~4s idle + Guiding Wind reveal after ~3.5s idle
  useEffect(() => {
    let hudTimer: ReturnType<typeof setTimeout>;
    let windTimer: ReturnType<typeof setTimeout>;

    const resetTimers = () => {
      setHudVisible(true);
      clearTimeout(hudTimer);
      clearTimeout(windTimer);
      hudTimer = setTimeout(() => {
        if (!scrollOpen && !directoryOpen && station.id !== "overview") {
          setHudVisible(false);
        }
      }, 4000);
      windTimer = setTimeout(() => {
        if (station.nextLink) setWindVisible(true);
      }, 3500);
    };

    resetTimers();
    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = !!target?.closest("a, button, [data-interactive]");
      setCursor({ x: e.clientX, y: e.clientY, active: interactive });
      resetTimers();
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      clearTimeout(hudTimer);
      clearTimeout(windTimer);
      window.removeEventListener("mousemove", onMove);
    };
  }, [scrollOpen, directoryOpen, station.id, station.nextLink]);

  const runCameraWalkTransition = useCallback(
    (target: TempleStation) => {
      const dest = target.id === "overview" ? "/" : `/stations/${target.id}/`;
      const viewer = viewerRef.current;

      if (!prefersReducedMotion && viewer) {
        const markHit = station.inWorldMarks?.find(
          (m) => m.targetStationId === target.id
        );
        const isNext = station.nextLink?.targetStationId === target.id;
        const targetYaw = isNext
          ? station.nextLink!.yaw
          : markHit
          ? markHit.yaw
          : viewer.getPosition().yaw;
        const targetPitch = isNext
          ? station.nextLink!.pitch
          : markHit
          ? markHit.pitch
          : viewer.getPosition().pitch;

        try {
          viewer.animate({
            yaw: targetYaw,
            pitch: targetPitch,
            zoom: Math.min(82, (viewer.getZoomLevel?.() ?? 50) + 32),
            speed: "650ms",
          });
        } catch {
          // Ignore camera animate errors and proceed cleanly
        }

        setTimeout(() => {
          setInkWipe(true);
          setTimeout(() => {
            router.push(dest);
            setTimeout(() => setInkWipe(false), 260);
          }, 260);
        }, 420);
        return;
      }

      setInkWipe(true);
      setTimeout(() => {
        router.push(dest);
        setTimeout(() => setInkWipe(false), 260);
      }, 280);
    },
    [prefersReducedMotion, router, station]
  );

  const navigateToStation = useCallback(
    (targetId: string) => {
      const target = getStationById(targetId);
      if (!target) return;

      const isSequentialNext =
        station.nextLink?.targetStationId === targetId &&
        Boolean(station.nextLink?.flightVideoUrl);

      if (prefersReducedMotion || !isSequentialNext || !station.nextLink) {
        runCameraWalkTransition(target);
        return;
      }

      setFlightTarget(target);
    },
    [prefersReducedMotion, runCameraWalkTransition, station]
  );

  // Safety timeout & clean autoplay for pre-rendered flight clip
  useEffect(() => {
    if (!flightTarget) return;
    const targetId = flightTarget.id;
    const safety = window.setTimeout(() => {
      setInkWipe(true);
      setFlightTarget(null);
      router.push(`/stations/${targetId}/`);
      window.setTimeout(() => setInkWipe(false), 300);
    }, 9000);
    return () => window.clearTimeout(safety);
  }, [flightTarget, router]);

  const openStudyBoard = useCallback(
    (topicSlug?: string | null) => {
      const coords = KOSATSU_MARK_COORDS[station.id];
      if (coords && viewerRef.current && !prefersReducedMotion) {
        try {
          viewerRef.current.animate({
            yaw: coords.yaw,
            pitch: coords.pitch,
            speed: "550ms",
          });
        } catch {
          // Ignore camera animate errors
        }
      }
      setStudyBoardTopicSlug(topicSlug ?? "linear-algebra");
      if (coords && !prefersReducedMotion) {
        window.setTimeout(() => setStudyBoardOpen(true), 280);
      } else {
        setStudyBoardOpen(true);
      }
    },
    [prefersReducedMotion, station.id]
  );

  useEffect(() => {
    studyBoardOpenRef.current = studyBoardOpen;
    if (studyBoardOpen && viewerRef.current) {
      try {
        viewerRef.current.stopAnimation();
      } catch {
        // Ignore stopAnimation errors
      }
    }
  }, [studyBoardOpen]);

  // Keyboard shortcuts: Esc closes washi scroll / directory, M toggles directory, Space triggers Guiding Wind
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (studyBoardOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Escape") {
        setScrollOpen(false);
        setDirectoryOpen(false);
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        setDirectoryOpen((prev) => !prev);
      } else if (e.key === "ArrowLeft" && prevStation && !directoryOpen) {
        e.preventDefault();
        navigateToStation(prevStation.id);
      } else if (e.key === "ArrowRight" && nextStation && !directoryOpen) {
        e.preventDefault();
        navigateToStation(nextStation.id);
      } else if (e.code === "Space" && station.nextLink && !directoryOpen) {
        e.preventDefault();
        if (!windVisible) {
          setWindVisible(true);
        } else {
          navigateToStation(station.nextLink.targetStationId);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [directoryOpen, navigateToStation, nextStation, prevStation, station.nextLink, studyBoardOpen, windVisible]);

  // Project spherical coordinates (yaw, pitch) to 2D screen space
  const projectSpherical = useCallback(
    (
      viewer: Viewer,
      yaw: number,
      pitch: number
    ): { x: number; y: number; visible: boolean } => {
      try {
        const visible = viewer.dataHelper.isPointVisible({ yaw, pitch });
        if (!visible) return { x: 0, y: 0, visible: false };
        const pt = viewer.dataHelper.sphericalCoordsToViewerCoords({ yaw, pitch });
        return { x: pt.x, y: pt.y, visible: true };
      } catch {
        return { x: 0, y: 0, visible: false };
      }
    },
    []
  );

  // Initialize Photo Sphere Viewer (full-bleed, wide FOV, >=1 texel/pixel zoom floor)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let disposed = false;
    let viewer: Viewer | null = null;

    const assetId = RENDERED_STATIONS.has(station.id) ? station.id : "chumon";
    const tier = isMobile ? "mobile" : "desktop";
    const faceSize = 2048;
    const nbTiles = 4;

    // Guarantee >= 1 texel per device pixel at screen center
    const minFov = Math.min(
      85,
      Math.max(
        42,
        Math.ceil((2 * Math.atan(window.innerHeight / faceSize) * 180) / Math.PI)
      )
    );

    const updateProjections = (v: Viewer) => {
      if (disposed || studyBoardOpenRef.current) return;
      if (station.inWorldMarks) {
        setMarks(
          station.inWorldMarks.map((m) => ({
            ...m,
            ...projectSpherical(v, m.yaw, m.pitch),
          }))
        );
      } else {
        setMarks([]);
      }
      const kosatsuCoords = KOSATSU_MARK_COORDS[station.id];
      if (kosatsuCoords) {
        setKosatsuPos(projectSpherical(v, kosatsuCoords.yaw, kosatsuCoords.pitch));
      } else {
        setKosatsuPos({ x: 0, y: 0, visible: false });
      }
      if (station.nextLink) {
        setWindPos(
          projectSpherical(v, station.nextLink.yaw, station.nextLink.pitch)
        );
      }
    };

    const rafId = requestAnimationFrame(() => {
      if (disposed) return;

      viewer = new Viewer({
        container: el,
        adapter: CubemapTilesAdapter,
        panorama: {
          faceSize,
          nbTiles,
          flipTopBottom: true,
          baseUrl: {
            left: `/temple/panos/${assetId}/base/left.${ext}`,
            front: `/temple/panos/${assetId}/base/front.${ext}`,
            right: `/temple/panos/${assetId}/base/right.${ext}`,
            back: `/temple/panos/${assetId}/base/back.${ext}`,
            top: `/temple/panos/${assetId}/base/top.${ext}`,
            bottom: `/temple/panos/${assetId}/base/bottom.${ext}`,
          },
          tileUrl: (face: string, col: number, row: number) =>
            `/temple/panos/${assetId}/${tier}/${face}_${col}_${row}.${ext}`,
        },
        defaultYaw: station.initialYaw,
        defaultPitch: station.initialPitch,
        minFov,
        maxFov: 95,
        defaultZoomLvl: 12, // ~88 deg wide FOV so full scene is visible
        navbar: false,
        touchmoveTwoFingers: false,
        mousewheelCtrlKey: false,
      });

      viewer.addEventListener("ready", () => updateProjections(viewer!));
      viewer.addEventListener("position-updated", () =>
        updateProjections(viewer!)
      );
      viewer.addEventListener("zoom-updated", () => updateProjections(viewer!));

      viewerRef.current = viewer;
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (viewer) {
        try {
          viewer.destroy();
        } catch {
          // Ignore teardown errors
        }
      }
      viewerRef.current = null;
    };
  }, [ext, isMobile, projectSpherical, station]);

  const activeStation = useMemo(() => {
    if (station.id === "overview" && previewStationId) {
      return getStationById(previewStationId) ?? station;
    }
    return station;
  }, [previewStationId, station]);

  const activeStationScrolls = useMemo(
    () => getScrollsByStation(activeStation.id),
    [activeStation.id]
  );

  const activeHubBundle = useMemo(() => {
    if (hubBundle && activeStation.id === station.id) return hubBundle;
    return overviewBundles?.[activeStation.categorySlug] ?? hubBundle ?? null;
  }, [activeStation.categorySlug, activeStation.id, hubBundle, overviewBundles, station.id]);

  const filteredHubItems = useMemo(() => {
    if (!activeHubBundle) return [];
    const q = hubQuery.trim().toLowerCase();
    return activeHubBundle.items
      .filter((item) => {
        if (hubTypeFilter !== "all" && item.type !== hubTypeFilter) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
        );
      })
      .slice(0, 14);
  }, [activeHubBundle, hubQuery, hubTypeFilter]);

  const topicsForStation = useMemo(() => {
    return activeStation.topicSlugs
      .map((slug) => getTopicBySlug(activeStation.categorySlug, slug))
      .filter(Boolean);
  }, [activeStation]);

  const selectedTopic = useMemo(() => {
    if (!selectedTopicSlug) return topicsForStation[0] ?? null;
    return (
      topicsForStation.find((t) => t?.topic.slug === selectedTopicSlug) ??
      topicsForStation[0] ??
      null
    );
  }, [selectedTopicSlug, topicsForStation]);

  const activeLessonGroup = useMemo(() => {
    if (!activeHubBundle?.lessonGroups || !selectedTopic) return null;
    return activeHubBundle.lessonGroups[selectedTopic.topic.slug] ?? null;
  }, [activeHubBundle, selectedTopic]);

  return (
    <div
      className="relative h-[100dvh] w-[100vw] overflow-hidden bg-[#0e0c0a] text-[#f2eadc] select-none"
      style={{ cursor: isMobile || studyBoardOpen ? "auto" : "none" }}
    >
      {/* Full-Bleed 360° Panorama */}
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label={`360-degree panorama of ${station.name}`}
      />

      {/* Ambient Petals, Dust Motes & Faint Mist */}
      <AmbientLifeCanvas
        reducedMotion={prefersReducedMotion}
        paused={studyBoardOpen}
      />

      {/* Page-Level Vignette & Film Grain matching flight clips */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 temple-vignette"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 temple-grain"
      />

      {/* Preload Neighboring Flight Clip */}
      {station.nextLink?.flightVideoUrl && !prefersReducedMotion && (
        <video
          preload="auto"
          muted
          playsInline
          className="hidden"
          src={station.nextLink.flightVideoUrl}
        />
      )}

      {/* Minimal Persistent Corner HUD: Archive/Paths/Scrolls + Hanko Seal (M) + Progress */}
      {!scrollOpen && (
        <div
          className={cn(
            "fixed top-5 right-6 z-30 flex items-center gap-4 transition-opacity duration-700 temple-ease",
            hudVisible || directoryOpen ? "opacity-100" : "opacity-25 hover:opacity-100"
          )}
        >
        <div className="hidden md:flex items-center gap-4 text-[11px] uppercase tracking-[0.18em] text-[#f2eadc]/80">
          <Link href="/schools" className="text-[#c9a24d] hover:text-[#f2eadc] transition-colors">
            12 Schools
          </Link>
          <Link href="/schools/ml" className="hover:text-[#c9a24d] transition-colors">
            ML
          </Link>
          <Link href="/schools/quant" className="hover:text-[#c9a24d] transition-colors">
            Quant
          </Link>
          <Link href="/schools/cp" className="hover:text-[#c9a24d] transition-colors">
            CP
          </Link>
        </div>

        {/* Thin progress mark */}
        <div
          className="hidden sm:flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#f2eadc]/80"
          title="Sanctuary Progress"
        >
          <span>{completedSlugs.length}/17</span>
          <span className="h-[1px] w-12 bg-[#f2eadc]/25 relative overflow-hidden">
            <span
              className="absolute inset-y-0 left-0 bg-[#c9a24d]"
              style={{ width: `${(completedSlugs.length / 17) * 100}%` }}
            />
          </span>
        </div>

        {/* Small Hanko Seal / Temple Directory Trigger */}
        <button
          type="button"
          onClick={() => setDirectoryOpen(true)}
          aria-label="Open Temple Directory (M)"
          title="Temple Directory (M) · Search (/)"
          className="hanko-seal h-9 w-9 text-sm font-semibold transition-transform duration-300 hover:scale-105"
        >
          {station.kanji}
        </button>
      </div>
      )}

      {/* Overview Opening Title + Single "Enter" Action (hidden while scroll or directory is open) */}
      {station.id === "overview" && !scrollOpen && !directoryOpen && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-start justify-end p-8 sm:p-14 bg-gradient-to-tr from-[#0e0c0a]/75 via-[#0e0c0a]/20 to-transparent">
          <div className="pointer-events-auto max-w-xl animate-brush-reveal">
            <div className="text-[11px] uppercase tracking-[0.34em] text-[#c9a24d]">
              Golden Temple Sanctuary · Machine Learning
            </div>
            <h1 className="font-temple-serif text-4xl sm:text-6xl font-medium tracking-tight text-[#f2eadc] mt-2 drop-shadow-[0_2px_14px_rgba(14,12,10,0.9)]">
              SynapseML
            </h1>
            <p className="mt-3 text-sm text-[#f2eadc]/90 max-w-md leading-relaxed drop-shadow-[0_1px_10px_rgba(14,12,10,0.95)]">
              Walk the sunlit precinct from the South Gate to the Bell Tower.
              Follow the wind to begin.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => navigateToStation("chumon")}
                className="brush-link text-sm text-[#f2eadc] hover:text-[#c9a24d]"
              >
                Enter Sanctuary →
              </button>
              <Link
                href="/schools"
                className="brush-link text-xs text-[#c9a24d] hover:text-[#f2eadc]"
              >
                Open 12 Schools →
              </Link>
              <Link
                href="/schools/ml"
                className="brush-link text-xs text-[#b5aa97] hover:text-[#f2eadc]"
              >
                AI / ML Track →
              </Link>
              <Link
                href="/schools/quant"
                className="brush-link text-xs text-[#c9a24d] hover:text-[#f2eadc]"
              >
                Quant Track →
              </Link>
              <Link
                href="/schools/cp"
                className="brush-link text-xs text-[#b5aa97] hover:text-[#f2eadc]"
              >
                CP Track →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Key-Hint Whisper (auto-fades with HUD) */}
      <div
        className={cn(
          "pointer-events-none fixed bottom-20 right-8 z-20 hidden sm:flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#f2eadc]/60 transition-opacity duration-700 temple-ease",
          hudVisible && !scrollOpen && !directoryOpen && !miniMapOpen ? "opacity-100" : "opacity-0"
        )}
      >
        <span>Drag to Look</span>
        <span>·</span>
        <span>← / → Walk</span>
        <span>·</span>
        <span>M Directory</span>
        <span>·</span>
        <span>/ Search</span>
      </div>

      {/* Guided Walk Bottom Dock & Live Precinct Mini-Map */}
      {!scrollOpen && !directoryOpen && (
        <>
          {station.id !== "overview" && (
            <div
              className={cn(
                "fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 sm:gap-3 px-3 py-2 bg-[#100d0a]/90 border border-[#c9a24d]/30 shadow-xl transition-opacity duration-500",
                hudVisible ? "opacity-100" : "opacity-45 hover:opacity-100"
              )}
              aria-label="Guided Walk Navigation"
            >
              <button
                type="button"
                data-interactive="true"
                disabled={!prevStation}
                onClick={() => prevStation && navigateToStation(prevStation.id)}
                className="temple-plaque-btn text-[11px] disabled:opacity-35 disabled:pointer-events-none"
                title={prevStation ? `Previous: ${prevStation.name} (←)` : undefined}
              >
                <span>←</span>
                <span className="hidden sm:inline">Prev</span>
              </button>

              <div className="flex items-center gap-1.5 px-1">
                {TEMPLE_STATIONS.filter((s) => s.order > 0).map((st) => {
                  const isCurr = st.id === station.id;
                  const allLit =
                    st.topicSlugs.length > 0 &&
                    st.topicSlugs.every((slug) => completedSlugs.includes(slug));
                  return (
                    <button
                      key={st.id}
                      type="button"
                      data-interactive="true"
                      onClick={() => navigateToStation(st.id)}
                      title={`${st.order}. ${st.name}`}
                      className={cn(
                        "h-6 w-6 text-[10px] font-temple-serif border transition-colors",
                        isCurr
                          ? "border-[#f2eadc] bg-[#a62c2b] text-[#f2eadc]"
                          : allLit
                          ? "border-[#c9a24d] bg-[#c9a24d]/20 text-[#c9a24d]"
                          : "border-[#c9a24d]/25 text-[#c8bca8] hover:border-[#c9a24d] hover:text-[#f2eadc]"
                      )}
                    >
                      {st.order}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-interactive="true"
                disabled={!nextStation}
                onClick={() => nextStation && navigateToStation(nextStation.id)}
                className="temple-plaque-btn text-[11px] disabled:opacity-35 disabled:pointer-events-none"
                title={nextStation ? `Next: ${nextStation.name} (→)` : undefined}
              >
                <span className="hidden sm:inline">Next</span>
                <span>→</span>
              </button>

              <button
                type="button"
                data-interactive="true"
                onClick={() => setMiniMapOpen((p) => !p)}
                className="hidden sm:inline-flex text-[10px] uppercase tracking-wider text-[#c9a24d] hover:text-[#f2eadc] px-1.5"
                title="Toggle Precinct Mini-Map"
              >
                {miniMapOpen ? "Hide Map" : "Map"}
              </button>
            </div>
          )}

          {miniMapOpen && (
            <div className="hidden md:block fixed bottom-5 right-6 z-30">
              <PrecinctMiniMap
                currentStationId={station.id}
                completedSlugs={completedSlugs}
                onSelectStation={(st) => {
                  if (st.id !== station.id) navigateToStation(st.id);
                }}
              />
            </div>
          )}
        </>
      )}

      {/* Station Arrival Title Card: Brush-Stroke Reveal (~3s then fades, hidden while scroll open) */}
      {station.id !== "overview" && showArrivalTitle && !scrollOpen && !directoryOpen && (
        <div className="pointer-events-none fixed top-12 left-8 sm:left-14 z-20 animate-brush-reveal">
          <div className="text-[11px] uppercase tracking-[0.28em] text-[#c9a24d]">
            Station {station.order} of 6 · {station.japaneseName}
          </div>
          <h1 className="font-temple-serif text-3xl sm:text-5xl font-medium text-[#f2eadc] mt-1 drop-shadow-[0_2px_14px_rgba(14,12,10,0.9)]">
            {station.name}
          </h1>
          <div className="mt-2 h-[1px] w-48 bg-gradient-to-r from-[#a62c2b] via-[#c9a24d] to-transparent" />
        </div>
      )}

      {/* Kosatsu Study Board In-World Mark (bridge, overview & pavilion) */}
      {kosatsuPos.visible && !studyBoardOpen && (
        <KosatsuBoardMark
          x={kosatsuPos.x}
          y={kosatsuPos.y}
          subtitle={
            station.id === "pavilion"
              ? "Interactive Chalk Board · Gradient Descent"
              : "Interactive Chalk Board · Linear Algebra"
          }
          onClick={() =>
            openStudyBoard(KOSATSU_DEFAULT_TOPIC[station.id] ?? "linear-algebra")
          }
        />
      )}

      {/* In-World Lesson & Scroll Marks (Lantern / Bell / Ema Plaque) */}
      {marks.map((m) => {
        if (!m.visible) return null;
        const lit = m.topicSlug ? isCompleted(m.topicSlug) : false;
        const isNextRecommended =
          !!m.topicSlug && nextRecommendedTopic?.slug === m.topicSlug;
        const bestAfter = getBestAfterTitle(m.topicSlug);

        return (
          <button
            key={m.id}
            type="button"
            data-interactive="true"
            onClick={() => {
              if (viewerRef.current && !prefersReducedMotion) {
                try {
                  viewerRef.current.animate({
                    yaw: m.yaw,
                    pitch: m.pitch,
                    speed: "650ms",
                  });
                } catch {
                  // Ignore camera animate errors
                }
              }
              if (m.targetStationId) {
                setPreviewStationId(m.targetStationId);
                setSelectedTopicSlug(null);
                setHubTypeFilter("all");
                setHubQuery("");
              } else if (m.topicSlug) {
                setSelectedTopicSlug(m.topicSlug);
              }
              setSelectedScroll(null);
              setScrollOpen(true);
            }}
            style={{
              left: `${m.x}px`,
              top: `${m.y}px`,
              transform: "translate(-50%, -50%)",
            }}
            className="group fixed z-20 flex flex-col items-center focus:outline-none"
          >
            {/* Bespoke In-World Silhouette Mark with faint lantern glow */}
            <span
              className={cn(
                "relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-500 temple-ease",
                lit
                  ? "bg-[#c9a24d]/25 border border-[#c9a24d]/75 shadow-[0_0_24px_rgba(201,162,77,0.8)]"
                  : isNextRecommended
                  ? "bg-[#a62c2b]/25 border border-[#c9a24d]/80 shadow-[0_0_22px_rgba(201,162,77,0.55)]"
                  : "bg-[#0e0c0a]/55 border border-[#f2eadc]/25 shadow-[0_0_16px_rgba(242,234,220,0.22)] group-hover:scale-110 group-hover:border-[#c9a24d]"
              )}
            >
              {m.kind === "lantern" && (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={lit ? "#c9a24d" : "#f2eadc"} strokeWidth="1.4">
                  <path d="M12 2v3M8 6h8l1.5 4v6L16 19H8l-1.5-3v-6L8 6Z" />
                  <circle cx="12" cy="12.5" r="2.2" fill={lit ? "#c9a24d" : "rgba(242,234,220,0.6)"} stroke="none" />
                </svg>
              )}
              {m.kind === "ema" && (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={lit ? "#c9a24d" : "#f2eadc"} strokeWidth="1.4">
                  <path d="M12 3L4 8.5V19h16V8.5L12 3Z" />
                  <path d="M9 12h6M9 15h4" strokeOpacity="0.7" />
                </svg>
              )}
              {m.kind === "bell" && (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={lit ? "#c9a24d" : "#f2eadc"} strokeWidth="1.4">
                  <path d="M12 3v2M7 16c0-4.5 2-8 5-8s5 3.5 5 8l1.5 2.5h-13L7 16Z" />
                  <circle cx="12" cy="20" r="1.2" fill={lit ? "#c9a24d" : "#f2eadc"} stroke="none" />
                </svg>
              )}
            </span>

            {/* Always-visible step number & name; extra details appear on hover */}
            <span className="mt-1.5 pointer-events-none whitespace-nowrap bg-[#0e0c0a]/85 border border-[#c9a24d]/25 px-2.5 py-1 text-center shadow-lg">
              <span className="flex items-center justify-center gap-1.5 font-temple-serif text-[11px] tracking-wide text-[#f2eadc]">
                <span>{m.title}</span>
                {isNextRecommended && (
                  <span className="text-[9px] uppercase tracking-wider text-[#c9a24d] border border-[#c9a24d]/40 px-1">
                    Next
                  </span>
                )}
              </span>
              <span className="hidden group-hover:block text-[10px] text-[#c9a24d] mt-0.5">
                {m.subtitle}
                {bestAfter && !lit ? ` · best after: ${bestAfter}` : ""}
              </span>
            </span>
          </button>
        );
      })}

      {/* Guiding Wind: Animated Golden Leaf & Wind-Streak Ribbons (no box) */}
      {station.nextLink && windVisible && windPos.visible && station.id !== "overview" && (
        <button
          type="button"
          data-interactive="true"
          onClick={() => navigateToStation(station.nextLink!.targetStationId)}
          style={{
            left: `${windPos.x}px`,
            top: `${windPos.y}px`,
            transform: "translate(-50%, -50%)",
          }}
          className="group fixed z-20 flex flex-col items-center gap-1 focus:outline-none"
          aria-label={`Follow guiding wind: ${station.nextLink.label}`}
        >
          <svg
            width="130"
            height="42"
            viewBox="0 0 130 42"
            className="overflow-visible opacity-90 group-hover:opacity-100 transition-opacity"
          >
            <path
              d="M4 28 Q 36 8, 72 20 T 124 10"
              fill="none"
              stroke="url(#windGrad)"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="animate-wind-flow"
            />
            <path
              d="M16 35 Q 48 16, 82 25 T 122 20"
              fill="none"
              stroke="rgba(201,162,77,0.5)"
              strokeWidth="1"
              strokeLinecap="round"
              className="animate-wind-flow"
            />
            <ellipse
              cx="94"
              cy="14"
              rx="4.2"
              ry="1.7"
              transform="rotate(-16 94 14)"
              fill="#c9a24d"
            />
            <ellipse
              cx="56"
              cy="22"
              rx="3"
              ry="1.2"
              transform="rotate(-10 56 22)"
              fill="#f2eadc"
              opacity="0.75"
            />
            <defs>
              <linearGradient id="windGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(242,234,220,0)" />
                <stop offset="50%" stopColor="rgba(201,162,77,0.92)" />
                <stop offset="100%" stopColor="rgba(242,234,220,0.95)" />
              </linearGradient>
            </defs>
          </svg>
          <span className="brush-link text-[11px] text-[#f2eadc] drop-shadow-[0_2px_10px_rgba(14,12,10,0.95)]">
            {station.nextLink.label} · Space
          </span>
        </button>
      )}

      {/* Hanging Scroll Panel: Dark Ink & Lacquered Timber with Soft Brush Edge */}
      {scrollOpen && (
        <aside
          aria-label="Lesson and Station Scrolls"
          className={cn(
            "fixed z-40 temple-scroll-panel overflow-y-auto shadow-2xl",
            "bottom-0 left-0 right-0 max-h-[78dvh] p-6 sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[30vw] sm:min-w-[360px] sm:max-w-[440px] sm:max-h-none sm:pl-10 sm:pr-7 sm:py-7"
          )}
        >
          {/* Delicate Muted-Gold Hanging Scroll Trim */}
          <div className="mb-4 flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#c9a24d]/80" />
            <span className="h-[1px] flex-1 bg-gradient-to-r from-[#c9a24d]/20 via-[#c9a24d]/60 to-[#c9a24d]/20" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#c9a24d]/80" />
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#c9a24d] font-medium">
                {activeStation.sectionTitle}
              </div>
              <h2 className="font-temple-serif text-xl font-semibold text-[#f2eadc] mt-1 leading-snug">
                {selectedScroll
                  ? selectedScroll.title
                  : selectedTopic?.topic.title ?? activeStation.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setScrollOpen(false)}
              aria-label="Close hanging scroll"
              className="temple-seal-btn shrink-0"
            >
              <span>Close</span>
              <span className="text-[#c9a24d]">Esc</span>
            </button>
          </div>

          {station.id === "overview" && previewStationId && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#c9a24d]/20 pb-3.5">
              <button
                type="button"
                onClick={() => {
                  setScrollOpen(false);
                  navigateToStation(activeStation.id);
                }}
                className="temple-plaque-btn text-xs flex-1 min-w-[180px] justify-between"
              >
                <span className="truncate">Walk to {activeStation.name}</span>
                <span className="text-[#c9a24d]">→</span>
              </button>
              <Link
                href={`/explore?module=${activeStation.categorySlug}`}
                className="text-[11px] uppercase tracking-[0.14em] text-[#c9a24d] hover:text-[#f2eadc] shrink-0 px-2 py-1 border border-[#c9a24d]/25 hover:border-[#c9a24d]/60 transition-colors"
              >
                Full Module
              </Link>
            </div>
          )}

          <div className="ink-divider-gold my-4" />

          {/* Selected Scroll Detail OR Selected Lesson Detail */}
          {selectedScroll ? (
            <div className="space-y-3 text-sm text-[#f2eadc]">
              <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-wider">
                <span className="text-[#c9a24d] font-medium">
                  {selectedScroll.type.replace("_", " ")} · {selectedScroll.difficulty}
                </span>
                {selectedScroll.reviewStatus !== "approved" && (
                  <span className="border border-[#c9a24d]/20 px-1.5 py-0.5 text-[#c8bca8]/75 lowercase italic">
                    unreviewed
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[#f2eadc]/90">
                {selectedScroll.summary}
              </p>
              {selectedScroll.bodyMdx && (
                <div className="border-l-2 border-[#c9a24d]/40 pl-3 text-xs leading-relaxed text-[#d6cab5] whitespace-pre-line">
                  {selectedScroll.bodyMdx}
                </div>
              )}
              {selectedScroll.codeSnippet && (
                <pre className="bg-[#0e0c0a] border border-[#c9a24d]/20 text-[#f2eadc] p-3 text-[11px] font-mono overflow-x-auto">
                  <code>{selectedScroll.codeSnippet}</code>
                </pre>
              )}
              <div className="pt-2 border-t border-[#c9a24d]/20 text-[11px] text-[#c8bca8] space-y-1">
                <div>
                  <strong className="text-[#f2eadc]">Sources:</strong>{" "}
                  {selectedScroll.sources.map((src, i) => (
                    <React.Fragment key={src.url + i}>
                      {i > 0 && " · "}
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[#c9a24d]"
                      >
                        {src.source_name} ({src.license})
                      </a>
                    </React.Fragment>
                  ))}
                </div>
                <div className="flex justify-between pt-1">
                  <a
                    href={selectedScroll.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brush-link text-[11px] text-[#c9a24d] hover:text-[#f2eadc]"
                  >
                    Open Source
                  </a>
                  <a
                    href={`mailto:curriculum@synapseml.local?subject=${encodeURIComponent(
                      `Report scroll issue: ${selectedScroll.id}`
                    )}`}
                    className="underline text-[#c8bca8]/75 hover:text-[#c9a24d]"
                  >
                    Report a problem
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScroll(null)}
                className="text-xs underline text-[#c8bca8] hover:text-[#c9a24d]"
              >
                ← Back to station lessons
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {selectedTopic && (
                <div className="space-y-2.5">
                  <p className="text-xs leading-relaxed text-[#f2eadc]/90">
                    {selectedTopic.topic.description}
                  </p>
                  {(() => {
                    const bestAfter = getBestAfterTitle(selectedTopic.topic.slug);
                    const lit = isCompleted(selectedTopic.topic.slug);
                    const matchingBoard = getStudyBoardByTopicSlug(
                      selectedTopic.topic.slug
                    );
                    return (
                      <>
                        {bestAfter && !lit && (
                          <div className="text-[10px] text-[#c8bca8]/80 italic">
                            Suggested path · best after: <span className="text-[#c9a24d] not-italic">{bestAfter}</span>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#c8bca8]">
                          <span>{selectedTopic.topic.readingTime}</span>
                          <div className="flex flex-wrap items-center gap-2">
                            {matchingBoard && (
                              <button
                                type="button"
                                onClick={() =>
                                  openStudyBoard(selectedTopic.topic.slug)
                                }
                                className="temple-plaque-btn text-xs border-[#c9a24d]/60 text-[#c9a24d]"
                              >
                                Watch on the board
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleComplete(selectedTopic.topic.slug)}
                              className={cn(
                                "px-2.5 py-1 text-[11px] border transition-colors",
                                lit
                                  ? "border-[#c9a24d] bg-[#c9a24d]/20 text-[#c9a24d]"
                                  : "border-[#c9a24d]/25 text-[#c8bca8] hover:border-[#c9a24d] hover:text-[#f2eadc]"
                              )}
                            >
                              {lit ? "Lantern Lit ✓" : "Light Lantern"}
                            </button>
                            <Link
                              href={`/topics/${selectedTopic.topic.category}/${selectedTopic.topic.slug}`}
                              className="temple-plaque-btn text-xs"
                            >
                              Open Lesson <span className="text-[#c9a24d]">→</span>
                            </Link>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {/* Station Lessons */}
              {topicsForStation.length > 0 && (
                <div className="pt-3 border-t border-[#c9a24d]/20 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#c9a24d]">
                    Lessons at this Station
                  </div>
                  {topicsForStation.map((entry) => {
                    if (!entry) return null;
                    const { topic } = entry;
                    const lit = isCompleted(topic.slug);
                    const active = selectedTopic?.topic.slug === topic.slug;
                    const isNext = nextRecommendedTopic?.slug === topic.slug;
                    const bestAfter = getBestAfterTitle(topic.slug);
                    return (
                      <button
                        key={topic.slug}
                        type="button"
                        onClick={() => setSelectedTopicSlug(topic.slug)}
                        className={cn(
                          "w-full text-left px-3 py-2 border-l-2 transition-colors",
                          active
                            ? "border-[#a62c2b] bg-[#241c15]/80 text-[#f2eadc]"
                            : "border-transparent text-[#d6cab5] hover:border-[#c9a24d]/50 hover:bg-[#1f1914]/60"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-medium">
                          <span className="truncate">{topic.shortTitle} · {topic.title}</span>
                          <span className="shrink-0 flex items-center gap-1.5">
                            {isNext && !lit && (
                              <span className="text-[9px] uppercase tracking-wider text-[#c9a24d] border border-[#c9a24d]/35 px-1">
                                Next
                              </span>
                            )}
                            {lit && <span className="text-[#c9a24d] text-[10px]">Lit</span>}
                          </span>
                        </div>
                        {bestAfter && !lit && (
                          <div className="text-[10px] text-[#c8bca8]/65 mt-0.5 italic">
                            best after: {bestAfter}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Content-Scored Per-Lesson Curated Groups (5 Categories, max 5 items each) */}
              {activeLessonGroup && activeHubBundle && (
                <div className="pt-3 border-t border-[#c9a24d]/20 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#c9a24d] font-medium">
                      Curated for {activeLessonGroup.shortTitle}
                    </span>
                    <Link
                      href={`/explore?module=${activeHubBundle.moduleId}&q=${encodeURIComponent(activeLessonGroup.archiveQuery)}`}
                      className="text-[10px] underline text-[#c8bca8] hover:text-[#c9a24d] shrink-0"
                    >
                      See all in Archive →
                    </Link>
                  </div>

                  <div className="space-y-2.5">
                    {activeLessonGroup.categories.map((bucket) => (
                      <div
                        key={bucket.category}
                        className="border border-[#c9a24d]/20 bg-[#0e0c0a]/60 p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] uppercase tracking-[0.18em] text-[#c9a24d] font-medium">
                            {bucket.category}
                            <span className="ml-1.5 text-[#c8bca8]/70">
                              ({bucket.totalCount})
                            </span>
                          </span>
                          <Link
                            href={`/explore?module=${activeHubBundle.moduleId}&q=${encodeURIComponent(activeLessonGroup.archiveQuery)}`}
                            className="text-[10px] text-[#c8bca8]/80 hover:text-[#c9a24d] underline"
                          >
                            See all in Archive →
                          </Link>
                        </div>

                        {bucket.items.length > 0 ? (
                          <div className="space-y-1">
                            {bucket.items.slice(0, 5).map((item) => (
                              <Link
                                key={item.id}
                                href={`/resources/${item.id}`}
                                className="block px-2.5 py-1.5 border-l-2 border-[#c9a24d]/30 hover:border-[#a62c2b] hover:bg-[#1f1914]/80 transition-colors"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-medium text-[#f2eadc] line-clamp-1">
                                    {item.title}
                                  </span>
                                  <span className="shrink-0 text-[9px] uppercase tracking-wider text-[#c9a24d]">
                                    {item.type.replace("_", " ")}
                                  </span>
                                </div>
                                <div className="text-[10px] text-[#c8bca8]/75 truncate mt-0.5">
                                  {item.source} · {item.difficulty}
                                </div>
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[10px] italic text-[#c8bca8]/60 px-1 py-0.5">
                            No {bucket.category.toLowerCase()} items matched this lesson yet.
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ingested Station Scrolls */}
              {activeStationScrolls.length > 0 && (
                <div className="pt-3 border-t border-[#c9a24d]/20 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#c9a24d]">
                    Station Scrolls ({activeStationScrolls.length})
                  </div>
                  {activeStationScrolls.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setSelectedScroll(sc)}
                      className="w-full text-left px-3 py-2 border-l border-[#c9a24d]/25 hover:border-[#a62c2b] hover:bg-[#1f1914]/70 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#f2eadc] truncate">
                          {sc.title}
                        </span>
                        {sc.reviewStatus === "needs_review" && (
                          <span className="shrink-0 text-[9px] lowercase italic text-[#c8bca8]/75 border border-[#c9a24d]/20 px-1.5 py-0.5">
                            unreviewed
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#c8bca8]/80 truncate mt-0.5">
                        Sources: {sc.sourceName} · {sc.license}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Knowledge Hub Module Archive (Notes, Courses, Repos, Papers, Kaggle, Cheatsheets) */}
              {activeHubBundle && activeHubBundle.items.length > 0 && (
                <div className="pt-3 border-t border-[#c9a24d]/20 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#c9a24d] font-medium">
                      Knowledge Hub ({activeHubBundle.totalCount.toLocaleString()})
                    </span>
                    <Link
                      href={`/explore?module=${activeStation.categorySlug}`}
                      className="text-[10px] underline text-[#c8bca8] hover:text-[#c9a24d]"
                    >
                      View all →
                    </Link>
                  </div>

                  <input
                    type="search"
                    value={hubQuery}
                    onChange={(e) => setHubQuery(e.target.value)}
                    placeholder={`Filter ${activeStation.categorySlug} resources...`}
                    className="w-full bg-[#0e0c0a]/80 border border-[#c9a24d]/25 px-2.5 py-1.5 text-xs text-[#f2eadc] placeholder:text-[#c8bca8]/50 focus:outline-none focus:border-[#c9a24d]"
                  />

                  <div className="flex flex-wrap gap-1">
                    {[
                      { id: "all", label: "All" },
                      { id: "note", label: "Notes" },
                      { id: "course", label: "Lessons" },
                      { id: "repo", label: "Repos" },
                      { id: "paper", label: "Papers" },
                      { id: "kaggle", label: "Kaggle" },
                      { id: "cheatsheet", label: "Sheets" },
                      { id: "project", label: "Projects" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setHubTypeFilter(tab.id)}
                        className={cn(
                          "px-2 py-0.5 text-[10px] uppercase tracking-wider border transition-colors",
                          hubTypeFilter === tab.id
                            ? "border-[#a62c2b] bg-[#a62c2b] text-[#f2eadc]"
                            : "border-[#c9a24d]/20 text-[#c8bca8] hover:border-[#c9a24d]/60 hover:text-[#f2eadc]"
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    {filteredHubItems.map((item) => (
                      <Link
                        key={item.id}
                        href={`/resources/${item.id}`}
                        className="block px-3 py-2 border-l-2 border-[#c9a24d]/25 hover:border-[#a62c2b] hover:bg-[#1f1914]/70 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#f2eadc] line-clamp-1">
                            {item.title}
                          </span>
                          <span className="shrink-0 text-[9px] uppercase tracking-wider text-[#c9a24d]">
                            {item.type.replace("_", " ")}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#c8bca8]/80 truncate mt-0.5">
                          {item.source} · {item.difficulty}
                        </div>
                      </Link>
                    ))}
                    {filteredHubItems.length === 0 && (
                      <div className="text-xs text-[#c8bca8]/75 py-2">
                        No matching items in preview.{" "}
                        <Link
                          href={`/explore?module=${activeStation.categorySlug}&q=${encodeURIComponent(hubQuery)}`}
                          className="underline text-[#c9a24d]"
                        >
                          Search full {activeHubBundle.totalCount} items →
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      )}

      {/* Full-Screen Ink-Wash Temple Directory (M) */}
      <TempleDirectoryMap
        open={directoryOpen}
        currentStationId={station.id}
        completedSlugs={completedSlugs}
        moduleCounts={allModuleCounts}
        totalHubCount={totalHubCount}
        onClose={() => setDirectoryOpen(false)}
        onSelectStation={(st) => {
          setDirectoryOpen(false);
          if (st.id !== station.id) navigateToStation(st.id);
        }}
      />

      {/* Full-Screen Kosatsu Study Board Player */}
      <StudyBoardPlayer
        open={studyBoardOpen}
        initialTopicSlug={studyBoardTopicSlug}
        onClose={() => setStudyBoardOpen(false)}
      />

      {/* Pre-Rendered Camera Flight Clip with Ink-Wipe Mask */}
      {flightTarget && station.nextLink && (
        <div
          className="fixed inset-0 z-50 bg-[#0e0c0a] bg-cover bg-center"
          style={
            station.nextLink.flightPosterUrl
              ? { backgroundImage: `url(${station.nextLink.flightPosterUrl})` }
              : undefined
          }
        >
          <video
            key={station.nextLink.flightVideoUrl}
            ref={videoRef}
            src={station.nextLink.flightVideoUrl}
            poster={station.nextLink.flightPosterUrl}
            preload="auto"
            autoPlay
            muted
            playsInline
            onCanPlay={(e) => {
              const p = e.currentTarget.play();
              if (p && typeof p.catch === "function") {
                p.catch((err) => {
                  if (err?.name !== "AbortError") {
                    const target = flightTarget;
                    setFlightTarget(null);
                    runCameraWalkTransition(target);
                  }
                });
              }
            }}
            onEnded={() => {
              setInkWipe(true);
              setFlightTarget(null);
              router.push(`/stations/${flightTarget.id}/`);
              setTimeout(() => setInkWipe(false), 320);
            }}
            onError={() => {
              const target = flightTarget;
              setFlightTarget(null);
              runCameraWalkTransition(target);
            }}
            className="h-full w-full object-cover"
          />
          <div className="fixed inset-0 pointer-events-none temple-vignette" />
          <div className="fixed inset-0 pointer-events-none temple-grain" />
          <div className="fixed bottom-8 right-8">
            <button
              type="button"
              onClick={() => {
                setFlightTarget(null);
                router.push(`/stations/${flightTarget.id}/`);
              }}
              className="brush-link text-xs text-[#f2eadc]"
            >
              Skip Walk
            </button>
          </div>
        </div>
      )}

      {/* Ink-Wipe Transition Curtain */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-0 z-[60] bg-[#0e0c0a] transition-opacity duration-500 temple-ease",
          inkWipe ? "opacity-100" : "opacity-0"
        )}
      />

      {/* Custom Ring Cursor (desktop) */}
      {!isMobile && !studyBoardOpen && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none fixed z-[80] rounded-full border border-[#f2eadc]/80 transition-transform duration-150 temple-ease",
            cursor.active
              ? "h-8 w-8 border-[#c9a24d] bg-[#c9a24d]/10"
              : "h-4 w-4"
          )}
          style={{
            left: `${cursor.x}px`,
            top: `${cursor.y}px`,
            transform: "translate(-50%, -50%)",
          }}
        />
      )}
    </div>
  );
}
