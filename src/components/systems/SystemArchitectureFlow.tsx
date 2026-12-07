"use client";

import React, { useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
} from "@xyflow/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  Cpu,
  Layers,
  Scale,
  X,
} from "lucide-react";
import {
  SYSTEM_ARCHITECTURES,
  type SystemNodeDetail,
} from "@/data/systemArchitectures";

interface SystemArchitectureFlowProps {
  architectureId: keyof typeof SYSTEM_ARCHITECTURES;
}

export function SystemArchitectureFlow({
  architectureId,
}: SystemArchitectureFlowProps) {
  const spec =
    SYSTEM_ARCHITECTURES[architectureId] ??
    SYSTEM_ARCHITECTURES["netflix-recsys"];

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    Object.keys(spec.details)[0] ?? null
  );

  const selectedDetail: SystemNodeDetail | null = useMemo(() => {
    if (!selectedNodeId) return null;
    return spec.details[selectedNodeId] ?? null;
  }, [spec, selectedNodeId]);

  const handleNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  };

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--muted)]/40 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">{spec.title}</h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              {spec.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-mono text-emerald-400">
          SLA: {spec.globalSla}
        </span>
      </div>

      {/* Interactive Flow + Sliding Side Panel */}
      <div className="relative h-[460px] w-full bg-[#09090d]">
        <ReactFlow
          nodes={spec.nodes}
          edges={spec.edges}
          onNodeClick={handleNodeClick}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#27272a" gap={18} />
          <Controls />
          <MiniMap
            nodeColor="#6366f1"
            maskColor="rgba(9, 9, 11, 0.75)"
            style={{ backgroundColor: "#18181b" }}
          />
        </ReactFlow>

        {/* Sliding Detail Side-Panel */}
        <AnimatePresence>
          {selectedDetail && (
            <motion.div
              key={selectedDetail.id}
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="absolute top-0 right-0 z-20 h-full w-full sm:w-[360px] border-l border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-md p-5 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
                    {selectedDetail.layer}
                  </span>
                  <h4 className="text-base font-bold text-[var(--foreground)] mt-0.5">
                    {selectedDetail.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  aria-label="Close node details"
                  className="rounded-md p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 text-xs font-mono text-emerald-400">
                <Activity className="h-3.5 w-3.5" />
                <span>{selectedDetail.sla}</span>
              </div>

              <div className="mt-4 space-y-4 text-xs leading-relaxed">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--foreground)] mb-1">
                    <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Crisp Theory & Role</span>
                  </div>
                  <p className="text-[var(--foreground)]/85">
                    {selectedDetail.crispTheory}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-rose-400 mb-1.5">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>Scaling Bottlenecks</span>
                  </div>
                  <ul className="space-y-1.5 list-disc pl-4 text-[var(--foreground)]/85">
                    {selectedDetail.bottlenecks.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-amber-400 mb-1.5">
                    <Scale className="h-3.5 w-3.5" />
                    <span>Mathematical Trade-offs</span>
                  </div>
                  <ul className="space-y-1.5 list-disc pl-4 text-[var(--foreground)]/85">
                    {selectedDetail.mathTradeoffs.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
