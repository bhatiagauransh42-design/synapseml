"use client";

import React, { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, highlightActiveLine } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { tags } from "@lezer/highlight";

interface CodeMirrorPythonEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRunShortcut?: () => void;
  minHeight?: string;
}

const templeHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: "#e07a5f", fontWeight: "600" },
  { tag: tags.comment, color: "#7f7566", fontStyle: "italic" },
  { tag: tags.string, color: "#81b29a" },
  { tag: tags.number, color: "#e9c46a" },
  { tag: tags.function(tags.variableName), color: "#f2cc8f" },
  { tag: tags.definition(tags.variableName), color: "#f2eadc" },
  { tag: tags.operator, color: "#c9a24d" },
]);

const templeTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#0c0a08",
      color: "#f2eadc",
      fontSize: "13px",
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    },
    ".cm-content": {
      padding: "12px 0",
      caretColor: "#c9a24d",
    },
    ".cm-gutters": {
      backgroundColor: "#110e0b",
      color: "#7a6f5d",
      borderRight: "1px solid rgba(201,162,77,0.18)",
      minWidth: "42px",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(201,162,77,0.06)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "rgba(201,162,77,0.12)",
      color: "#c9a24d",
    },
    "&.cm-focused": {
      outline: "none",
    },
  },
  { dark: true }
);

export function CodeMirrorPythonEditor({
  value,
  onChange,
  onRunShortcut,
  minHeight = "220px",
}: CodeMirrorPythonEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onRunRef = useRef(onRunShortcut);
  onRunRef.current = onRunShortcut;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const runCmd = () => {
      onRunRef.current?.();
      return true;
    };

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        history(),
        python(),
        syntaxHighlighting(templeHighlight),
        templeTheme,
        keymap.of([
          { key: "Mod-Enter", run: runCmd },
          indentWithTab,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.updateListener.of((upd) => {
          if (upd.docChanged) {
            onChangeRef.current(upd.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: host });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  // Sync external reset/tab switch without breaking cursor during typing
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={hostRef}
      style={{ minHeight }}
      className="w-full overflow-x-auto border border-[#c9a24d]/25 bg-[#0c0a08]"
    />
  );
}
