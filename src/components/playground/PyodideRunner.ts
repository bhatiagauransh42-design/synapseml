"use client";

export interface PythonTestCase {
  id: string;
  label: string;
  code: string;
  hidden?: boolean;
}

export interface PythonTestResult {
  id: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  error: string | null;
}

export interface PythonRunResult {
  stdout: string;
  stderr: string;
  plots: string[];
  tests: PythonTestResult[];
  error: string | null;
  timedOut?: boolean;
}

export type WorkerStatus = "idle" | "booting" | "running" | "ready" | "error";

export class PyodideRunner {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<
    number,
    {
      resolve: (res: PythonRunResult) => void;
      timer: number | null;
    }
  >();
  private onStatus?: (status: WorkerStatus, message?: string) => void;

  constructor(onStatus?: (status: WorkerStatus, message?: string) => void) {
    this.onStatus = onStatus;
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const w = new Worker("/workers/pyodide-worker.js");
    w.onmessage = (event: MessageEvent) => {
      const data = event.data as {
        type: string;
        id?: number;
        status?: WorkerStatus;
        message?: string;
        stdout?: string;
        stderr?: string;
        plots?: string[];
        tests?: PythonTestResult[];
        error?: string | null;
      };
      if (data.type === "status" && data.status) {
        this.onStatus?.(data.status, data.message);
        return;
      }
      if (data.type === "result" && typeof data.id === "number") {
        const entry = this.pending.get(data.id);
        if (entry) {
          if (entry.timer !== null) window.clearTimeout(entry.timer);
          this.pending.delete(data.id);
          this.onStatus?.("ready");
          entry.resolve({
            stdout: data.stdout ?? "",
            stderr: data.stderr ?? "",
            plots: data.plots ?? [],
            tests: data.tests ?? [],
            error: data.error ?? null,
          });
        }
      }
    };
    w.onerror = (err) => {
      this.onStatus?.("error", err.message || "Worker error");
      for (const [id, entry] of this.pending.entries()) {
        if (entry.timer !== null) window.clearTimeout(entry.timer);
        entry.resolve({
          stdout: "",
          stderr: "",
          plots: [],
          tests: [],
          error: err.message || "Python worker crashed",
        });
        this.pending.delete(id);
      }
    };
    this.worker = w;
    return w;
  }

  run(
    code: string,
    opts: { timeoutMs?: number; tests?: PythonTestCase[] } = {}
  ): Promise<PythonRunResult> {
    const worker = this.ensureWorker();
    const id = this.nextId++;
    const timeoutMs = opts.timeoutMs ?? 12000;

    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          this.stop();
          resolve({
            stdout: "",
            stderr: "",
            plots: [],
            tests: [],
            timedOut: true,
            error: `Execution timed out after ${(timeoutMs / 1000).toFixed(1)}s (infinite loop or heavy computation). Worker was reset.`,
          });
        }
      }, timeoutMs);

      this.pending.set(id, { resolve, timer });
      worker.postMessage({
        id,
        type: "run",
        code,
        tests: opts.tests ?? [],
      });
    });
  }

  stop(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    for (const [, entry] of this.pending.entries()) {
      if (entry.timer !== null) window.clearTimeout(entry.timer);
      entry.resolve({
        stdout: "",
        stderr: "",
        plots: [],
        tests: [],
        error: "Execution stopped by user.",
      });
    }
    this.pending.clear();
    this.onStatus?.("idle", "Stopped");
  }

  dispose(): void {
    this.stop();
  }
}

let sharedRunner: PyodideRunner | null = null;

export function runPythonInWorker(
  code: string,
  tests: PythonTestCase[] = [],
  onStatus?: (msg: string) => void
): Promise<PythonRunResult> {
  if (!sharedRunner) sharedRunner = new PyodideRunner();
  if (onStatus) onStatus("Running in Pyodide Web Worker...");
  return sharedRunner.run(code, { tests });
}
