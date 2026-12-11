"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PythonSandbox } from "@/components/playground/PythonSandbox";

const PRESETS: Record<string, { label: string; code: string }> = {
  gd: {
    label: "Gradient Descent + Plot",
    code: `import numpy as np
import matplotlib.pyplot as plt

# Minimize f(w) = (w - 3)^2 + 1
w = -4.0
lr = 0.18
history = [w]
for step in range(15):
    grad = 2 * (w - 3.0)
    w = w - lr * grad
    history.append(w)

print(f"Final w = {w:.6f}, f(w) = {(w - 3.0)**2 + 1.0:.6f}")

ws = np.linspace(-5, 7, 200)
plt.figure(figsize=(6, 3.2))
plt.plot(ws, (ws - 3)**2 + 1, color="#c9a24d", label="f(w) = (w-3)^2 + 1")
plt.plot(history, [(x - 3)**2 + 1 for x in history], "o-", color="#e07a5f", label="GD steps")
plt.legend()
plt.title("Gradient Descent Trajectory")
plt.grid(alpha=0.2)
plt.show()`,
  },
  numpy: {
    label: "NumPy Linear Regression",
    code: `import numpy as np

rng = np.random.default_rng(42)
X = np.linspace(0, 5, 50)
y = 2.5 * X + 1.2 + rng.normal(0, 0.4, size=X.shape)

# Closed-form normal equation
A = np.column_stack([X, np.ones_like(X)])
w, b = np.linalg.lstsq(A, y, rcond=None)[0]
print(f"Estimated slope w={w:.3f}, intercept b={b:.3f}")`,
  },
  quant: {
    label: "Quant: Log Returns & Sharpe",
    code: `import numpy as np

prices = np.array([100.0, 102.5, 101.2, 104.8, 106.1, 105.0, 108.4])
log_rets = np.diff(np.log(prices))
ann_ret = np.mean(log_rets) * 252
ann_vol = np.std(log_rets, ddof=1) * np.sqrt(252)
sharpe = ann_ret / ann_vol
print(f"Annualized Return: {ann_ret:.2%}, Vol: {ann_vol:.2%}, Sharpe: {sharpe:.2f}")`,
  },
};

export default function PlaygroundPage() {
  const [presetKey, setPresetKey] = useState<string>("gd");

  return (
    <div className="min-h-screen bg-[#0e0c0a] text-[#f2eadc] px-6 py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c9a24d]/25 pb-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.26em] text-[#c9a24d]">
              SynapseML · Pyodide Web Worker Sandbox
            </div>
            <h1 className="font-temple-serif text-2xl sm:text-3xl font-semibold mt-1">
              Python &amp; Scientific Computing Playground
            </h1>
            <p className="text-xs text-[#c8bca8] mt-1">
              Runs Python + NumPy + Matplotlib inside an isolated Web Worker with hard Stop/Timeout protection.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/concepts/gradient-descent" className="temple-plaque-btn text-xs">
              Gradient Descent Concept
            </Link>
            <Link href="/stations/overview" className="temple-seal-btn text-xs">
              Return to Temple
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(PRESETS).map(([k, p]) => (
            <button
              key={k}
              type="button"
              onClick={() => setPresetKey(k)}
              className={`temple-plaque-btn text-xs ${
                presetKey === k ? "border-[#c9a24d] bg-[#2a2117]" : ""
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <PythonSandbox
          title={`Playground · ${PRESETS[presetKey].label}`}
          initialCode={PRESETS[presetKey].code}
          minHeight="320px"
          colabUrl="https://colab.research.google.com/"
          colabNote="Use Google Colab for GPU/PyTorch workloads"
        />
      </div>
    </div>
  );
}
