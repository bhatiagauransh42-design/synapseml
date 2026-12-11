/* eslint-disable no-restricted-globals */
/**
 * Pyodide Web Worker for SynapseML.
 * Runs Python off the main thread, captures stdout/stderr, renders matplotlib PNG plots,
 * and evaluates visible/hidden unit tests safely.
 */

const PYODIDE_LOCAL = "/pyodide/";
const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/";
let pyodideReadyPromise = null;

async function ensurePyodide() {
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = (async () => {
      self.postMessage({ type: "status", status: "booting", message: "Loading self-hosted Python runtime (Pyodide)..." });
      let base = PYODIDE_LOCAL;
      try {
        importScripts(PYODIDE_LOCAL + "pyodide.js");
      } catch {
        base = PYODIDE_CDN;
        importScripts(PYODIDE_CDN + "pyodide.js");
      }
      const pyodide = await self.loadPyodide({ indexURL: base });
      await pyodide.runPythonAsync(`
import sys, io, base64, traceback
`);
      self.postMessage({ type: "status", status: "ready", message: "Python 3.12 (Pyodide) ready" });
      return pyodide;
    })();
  }
  return pyodideReadyPromise;
}

self.onmessage = async (event) => {
  const { id, type, code, tests } = event.data || {};
  if (type !== "run") return;

  try {
    const pyodide = await ensurePyodide();
    self.postMessage({ type: "status", id, status: "running", message: "Executing Python..." });

    await pyodide.loadPackagesFromImports(code || "");

    const hasMatplotlib = /\bmatplotlib\b|\bplt\b/.test(code || "");
    if (hasMatplotlib) {
      await pyodide.loadPackage(["matplotlib"]);
    }

    pyodide.globals.set("__user_code__", code || "");
    pyodide.globals.set("__user_tests__", JSON.stringify(tests || []));

    const rawResult = await pyodide.runPythonAsync(`
import sys, io, json, base64, traceback

_stdout_buf = io.StringIO()
_stderr_buf = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _stdout_buf, _stderr_buf
_plots = []
_test_results = []
_error_msg = None

try:
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        plt.close("all")
        def _synapse_show(*args, **kwargs):
            for fignum in plt.get_fignums():
                fig = plt.figure(fignum)
                buf = io.BytesIO()
                fig.savefig(buf, format="png", dpi=130, bbox_inches="tight", facecolor="#0e0c0a", edgecolor="none")
                buf.seek(0)
                _plots.append("data:image/png;base64," + base64.b64encode(buf.read()).decode("ascii"))
            plt.close("all")
        plt.show = _synapse_show
    except Exception:
        pass

    _ns = {"__name__": "__main__"}
    exec(compile(__user_code__, "<synapseml>", "exec"), _ns)

    try:
        import matplotlib.pyplot as plt
        if plt.get_fignums():
            plt.show()
    except Exception:
        pass

    _tests = json.loads(__user_tests__)
    for _t in _tests:
        _t_id = _t.get("id", "test")
        _t_label = _t.get("label", _t_id)
        _t_hidden = bool(_t.get("hidden", False))
        _t_code = _t.get("code", "")
        try:
            exec(compile(_t_code, f"<test:{_t_id}>", "exec"), _ns)
            _test_results.append({"id": _t_id, "label": _t_label, "hidden": _t_hidden, "passed": True, "error": None})
        except Exception as _te:
            _test_results.append({"id": _t_id, "label": _t_label, "hidden": _t_hidden, "passed": False, "error": f"{type(_te).__name__}: {_te}"})
except Exception:
    _error_msg = traceback.format_exc()
finally:
    sys.stdout, sys.stderr = _old_out, _old_err

json.dumps({
    "stdout": _stdout_buf.getvalue(),
    "stderr": _stderr_buf.getvalue(),
    "plots": _plots,
    "tests": _test_results,
    "error": _error_msg,
})
`);

    const parsed = JSON.parse(rawResult);
    self.postMessage({ type: "result", id, ...parsed });
  } catch (err) {
    self.postMessage({
      type: "result",
      id,
      stdout: "",
      stderr: "",
      plots: [],
      tests: [],
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
