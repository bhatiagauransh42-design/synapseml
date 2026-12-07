"""Isolated Python subprocess sandbox for verifying code snippets before storage."""

import os
import subprocess
import sys
import tempfile


def run_snippet_in_sandbox(code: str, timeout_s: float = 5.0) -> tuple[bool, str]:
    """
    Execute a Python snippet in an isolated temporary directory with `-I` (isolated mode).
    Returns (passed, error_message). Any failure discards the snippet.
    """
    if not code or not code.strip():
        return False, "Empty snippet"

    env = {
        "PATH": os.environ.get("PATH", ""),
        "SYSTEMROOT": os.environ.get("SYSTEMROOT", ""),
        "MPLBACKEND": "Agg",
        "PYTHONIOENCODING": "utf-8",
    }

    with tempfile.TemporaryDirectory(prefix="synapse_sandbox_") as tmpdir:
        script_path = os.path.join(tmpdir, "check.py")
        with open(script_path, "w", encoding="utf-8") as f:
            f.write(code)
        try:
            proc = subprocess.run(
                [sys.executable, "-I", script_path],
                cwd=tmpdir,
                env=env,
                capture_output=True,
                text=True,
                timeout=timeout_s,
            )
        except subprocess.TimeoutExpired:
            return False, f"Timed out after {timeout_s}s"
        except OSError as exc:
            return False, str(exc)

        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "").strip()
            return False, err[:400]
        return True, ""
