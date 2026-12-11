import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const MAX_OUTPUT_BYTES = 64 * 1024;
const TIMEOUT_MS = 5000;

export async function runLocalCode(params: {
  language: "python" | "cpp" | "javascript";
  code: string;
  stdin?: string;
}): Promise<{
  verdict: "OK" | "TLE" | "RE" | "CE";
  stdout: string;
  stderr: string;
  runtimeMs: number;
}> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "synapse-run-"));
  const start = Date.now();
  try {
    if (params.language === "cpp") {
      const srcPath = path.join(tmpDir, "main.cpp");
      const exePath = path.join(tmpDir, process.platform === "win32" ? "main.exe" : "main");
      fs.writeFileSync(srcPath, params.code, "utf8");

      const comp = spawnSync("g++", ["-std=c++17", "-O2", srcPath, "-o", exePath], {
        timeout: TIMEOUT_MS,
        maxBuffer: MAX_OUTPUT_BYTES,
        encoding: "utf8",
      });
      if (comp.error && (comp.error as NodeJS.ErrnoException).code === "ENOENT") {
        return {
          verdict: "CE",
          stdout: "",
          stderr: "g++ compiler not found in PATH. Install MinGW-w64 / MSYS2 (Windows) or GCC and add g++ to PATH to run C++ locally.",
          runtimeMs: Date.now() - start,
        };
      }
      if (comp.status !== 0) {
        return {
          verdict: "CE",
          stdout: (comp.stdout || "").slice(0, MAX_OUTPUT_BYTES),
          stderr: (comp.stderr || "Compilation failed").slice(0, MAX_OUTPUT_BYTES),
          runtimeMs: Date.now() - start,
        };
      }

      const run = spawnSync(exePath, [], {
        input: params.stdin ?? "",
        timeout: TIMEOUT_MS,
        maxBuffer: MAX_OUTPUT_BYTES,
        encoding: "utf8",
      });
      if (run.signal === "SIGTERM" || (run.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT") {
        return { verdict: "TLE", stdout: "", stderr: "Time Limit Exceeded (5s)", runtimeMs: Date.now() - start };
      }
      if (run.status !== 0) {
        return {
          verdict: "RE",
          stdout: (run.stdout || "").slice(0, MAX_OUTPUT_BYTES),
          stderr: (run.stderr || `Exited with code ${run.status}`).slice(0, MAX_OUTPUT_BYTES),
          runtimeMs: Date.now() - start,
        };
      }
      return {
        verdict: "OK",
        stdout: (run.stdout || "").slice(0, MAX_OUTPUT_BYTES),
        stderr: (run.stderr || "").slice(0, MAX_OUTPUT_BYTES),
        runtimeMs: Date.now() - start,
      };
    }

    if (params.language === "javascript") {
      const jsPath = path.join(tmpDir, "main.js");
      fs.writeFileSync(jsPath, params.code, "utf8");
      const run = spawnSync(process.execPath, [jsPath], {
        input: params.stdin ?? "",
        timeout: TIMEOUT_MS,
        maxBuffer: MAX_OUTPUT_BYTES,
        encoding: "utf8",
      });
      if ((run.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT") {
        return { verdict: "TLE", stdout: "", stderr: "Time Limit Exceeded (5s)", runtimeMs: Date.now() - start };
      }
      return {
        verdict: run.status === 0 ? "OK" : "RE",
        stdout: (run.stdout || "").slice(0, MAX_OUTPUT_BYTES),
        stderr: (run.stderr || "").slice(0, MAX_OUTPUT_BYTES),
        runtimeMs: Date.now() - start,
      };
    }

    const pyPath = path.join(tmpDir, "main.py");
    fs.writeFileSync(pyPath, params.code, "utf8");
    const run = spawnSync("python", [pyPath], {
      input: params.stdin ?? "",
      timeout: TIMEOUT_MS,
      maxBuffer: MAX_OUTPUT_BYTES,
      encoding: "utf8",
    });
    if ((run.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT") {
      return { verdict: "TLE", stdout: "", stderr: "Time Limit Exceeded (5s)", runtimeMs: Date.now() - start };
    }
    return {
      verdict: run.status === 0 ? "OK" : "RE",
      stdout: (run.stdout || "").slice(0, MAX_OUTPUT_BYTES),
      stderr: (run.stderr || "").slice(0, MAX_OUTPUT_BYTES),
      runtimeMs: Date.now() - start,
    };
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup error
    }
  }
}
