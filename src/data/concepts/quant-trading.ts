import type { ConceptDefinition } from "../../lib/concepts/types.ts";
import { buildConcept, makePractice, drawChalkStateBoxes } from "./concept-factory.ts";

export const QUANT_TRADING_CONCEPTS: readonly ConceptDefinition[] = [
  buildConcept({
    slug: "quant-returns-sharpe",
    title: "Returns, Volatility, Sharpe & Drawdown",
    subtitle: "Measuring risk-adjusted strategy performance and avoiding compounding traps.",
    trackId: "quant-trading",
    moduleNumber: 8,
    order: 1,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["statistics-mle-hypothesis"],
    nextConceptSlug: "quant-time-series-stationarity",
    intuition: "Raw profit means nothing without knowing how much risk you took. Log returns add cleanly over time, Sharpe ratio divides excess return by volatility, and Maximum Drawdown measures the worst peak-to-trough pain an investor had to endure.",
    realWorldExample: "Evaluating a systematic equity strategy with 252 trading days per year: annualized Sharpe >= 1.5.",
    formalMath: "r_t = \\ln\\left(\\frac{P_t}{P_{t-1}}\\right), \\quad \\text{Sharpe} = \\sqrt{252}\\frac{\\mathbb{E}[R_t - R_f]}{\\sigma(R_t)}, \\quad \\text{MDD} = \\max_t \\frac{\\max_{s\\le t} E_s - E_t}{\\max_{s\\le t} E_s}",
    mathDefinitions: [
      { symbol: "r_t", meaning: "Log return (time-additive)" },
      { symbol: "\\sqrt{252}", meaning: "Annualization factor for daily trading returns" },
      { symbol: "\\text{MDD}", meaning: "Maximum peak-to-trough drawdown" },
    ],
    diagramMermaid: `flowchart LR
  P["Prices P_t"] --> R["Returns r_t"]
  R --> SH["Sharpe = sqrt(252) * mean / std"]
  R --> EQ["Equity Curve"] --> MDD["Max Drawdown"]`,
    flowchartSteps: [
      { id: "n1", label: "Compute returns", detail: "Simple (P_t/P_{t-1}-1) or log ln(P_t/P_{t-1})" },
      { id: "n2", label: "Annualize Sharpe", detail: "sqrt(252) * mean(excess) / std" },
      { id: "n3", label: "Track Max Drawdown", detail: "Worst drop from running equity peak" },
    ],
    pseudocode: [
      "r = diff(prices) / prices[:-1]",
      "sharpe = sqrt(252) * mean(r) / std(r)",
      "peak = running_max(equity)",
      "mdd = max((peak - equity) / peak)",
    ],
    params: [
      { key: "mu_bps", label: "Daily Mean (bps)", min: 0, max: 20, step: 2, defaultValue: 6 },
      { key: "vol_bps", label: "Daily Vol (bps)", min: 20, max: 200, step: 20, defaultValue: 100 },
    ],
    buildTrace: (p) => {
      const mu = (p.mu_bps ?? 6) / 10000, vol = (p.vol_bps ?? 100) / 10000;
      const sharpe = Math.sqrt(252) * (mu / vol);
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: `Daily mean=${(mu*1e4).toFixed(0)}bps, vol=${(vol*1e4).toFixed(0)}bps -> Annualized Sharpe=${sharpe.toFixed(2)}.`, variables: { ann_ret_pct: Number((mu * 252 * 100).toFixed(1)), sharpe: Number(sharpe.toFixed(2)) } },
      ];
    },
    scratchCode: `import numpy as np

prices = np.array([100.0, 102.0, 101.0, 105.0, 103.0, 108.0])
rets = np.diff(prices) / prices[:-1]
sharpe = np.sqrt(252) * rets.mean() / rets.std(ddof=1)
peak = np.maximum.accumulate(prices)
mdd = np.max((peak - prices) / peak)
print("Sharpe:", round(float(sharpe), 2), "MDD:", round(float(mdd), 4))`,
    libraryCode: `import numpy as np

# Sortino ratio penalizes only downside volatility
rets = np.array([0.02, -0.01, 0.03, -0.02, 0.01])
downside = np.sqrt(np.mean(np.minimum(0.0, rets) ** 2))
print("Daily Sortino:", round(float(rets.mean() / downside), 3))`,
    appliedQuestions: [
      { title: "Why +50% then -50% != 0%", situation: "Start $100 -> +50% -> -50%.", mathOrLogic: "100 * 1.5 * 0.5 = $75 (-25%!)", solutionSteps: ["Volatility drag reduces geometric mean by ~0.5 * sigma^2."], finalResult: "Use log returns for multi-period math." },
      { title: "Sharpe vs Sortino", situation: "Strategy has huge upside spikes.", mathOrLogic: "Sharpe penalizes upside vol; Sortino only downside", solutionSteps: ["Sortino replaces std with downside deviation."], finalResult: "Better for asymmetric payoffs." },
      { title: "Square-Root-of-Time Scaling", situation: "Convert daily vol to annual.", mathOrLogic: "Valid only for i.i.d. returns", solutionSteps: ["Autocorrelation changes scaling."], finalResult: "Check serial correlation first." },
    ],
    practice: [
      makePractice("qrs-1", "Log & Simple Returns", "easy", "Given `prices`, return `(simple_rets, log_rets)`.", "simple = diff/prices[:-1], log = diff(log(prices)).", "import numpy as np\ndef compute_returns(prices):\n    pass\n", "import numpy as np\ndef compute_returns(prices):\n    p = np.asarray(prices, float)\n    return (np.diff(p) / p[:-1], np.diff(np.log(p)))\n", "10% jump", "s, l = compute_returns([100.0, 110.0])\nassert abs(s[0] - 0.1) < 1e-9 and abs(l[0] - np.log(1.1)) < 1e-9", "Log sum equals total", "_, l = compute_returns([100, 120, 90, 150])\nassert abs(l.sum() - np.log(1.5)) < 1e-9"),
      makePractice("qrs-2", "Annualized Sharpe Ratio", "easy", "Compute `sqrt(periods) * mean(rets - rf) / std(rets - rf, ddof=1)`.", "Return 0.0 if std == 0.", "import numpy as np\ndef sharpe_ratio(rets, rf=0.0, periods=252):\n    pass\n", "import numpy as np\ndef sharpe_ratio(rets, rf=0.0, periods=252):\n    ex = np.asarray(rets, float) - rf\n    sd = ex.std(ddof=1)\n    return float(np.sqrt(periods) * ex.mean() / sd) if sd > 0 else 0.0\n", "Positive", "assert sharpe_ratio([0.01, 0.02, 0.01, 0.02]) > 0", "Zero vol", "assert sharpe_ratio([0.01, 0.01, 0.01]) == 0.0"),
      makePractice("qrs-3", "Max Drawdown", "medium", "Return maximum drawdown `max((peak - equity)/peak)` from equity curve.", "Use `np.maximum.accumulate`.", "import numpy as np\ndef max_drawdown(equity):\n    pass\n", "import numpy as np\ndef max_drawdown(equity):\n    eq = np.asarray(equity, float)\n    peak = np.maximum.accumulate(eq)\n    return float(np.max((peak - eq) / peak))\n", "20% drop", "assert abs(max_drawdown([100, 120, 96, 110]) - 0.2) < 1e-9", "Monotonic up", "assert max_drawdown([100, 110, 120]) == 0.0"),
      makePractice("qrs-4", "Sortino Ratio", "medium", "Compute `sqrt(periods) * mean(rets) / sqrt(mean(min(0, rets)^2))`.", "Only negative returns contribute to denominator.", "import numpy as np\ndef sortino_ratio(rets, periods=252):\n    pass\n", "import numpy as np\ndef sortino_ratio(rets, periods=252):\n    r = np.asarray(rets, float)\n    dd = float(np.sqrt(np.mean(np.minimum(0.0, r) ** 2)))\n    return float(np.sqrt(periods) * r.mean() / dd) if dd > 0 else 0.0\n", "Ignores upside vol", "assert sortino_ratio([0.01, 0.05, -0.01, 0.02]) > sharpe_ratio([0.01, 0.05, -0.01, 0.02]) if 'sharpe_ratio' in globals() else sortino_ratio([0.01, 0.05, -0.01, 0.02]) > 0", "No losses", "assert sortino_ratio([0.01, 0.02]) == 0.0"),
      makePractice("qrs-5", "Calmar Ratio", "hard", "Compute `annualized_return / max_drawdown` given daily returns (`(1+r).prod()**(252/n) - 1`).", "Build equity from `np.cumprod(1 + r)`.", "import numpy as np\ndef calmar_ratio(rets, periods=252):\n    pass\n", "import numpy as np\ndef calmar_ratio(rets, periods=252):\n    r = np.asarray(rets, float)\n    eq = np.cumprod(1.0 + r)\n    ann = float(eq[-1] ** (periods / len(r)) - 1.0)\n    peak = np.maximum.accumulate(np.concatenate([[1.0], eq]))\n    mdd = float(np.max((peak - np.concatenate([[1.0], eq])) / peak))\n    return ann / mdd if mdd > 0 else 0.0\n", "Positive Calmar", "assert calmar_ratio([0.01, -0.005, 0.02, 0.01]) > 0", "Zero MDD", "assert calmar_ratio([0.01, 0.01]) == 0.0"),
    ],
    commonMistakes: ["Annualizing Sharpe by multiplying by 252 instead of sqrt(252).", "Averaging simple returns instead of log returns for compounding."],
    quiz: [{ question: "To annualize a daily Sharpe ratio (252 trading days), you multiply by:", options: ["252", "sqrt(252)", "1/252", "252^2"], correctIndex: 1, explanation: "Mean scales with T (252) and std scales with sqrt(T), so Sharpe scales with sqrt(252)." }],
    cheatSheet: ["Sharpe = sqrt(252) * mean / std", "MDD = max((peak - eq)/peak)", "Log returns add across time"],
    interviewQuestions: ["Why does +50% followed by -50% lose money?", "What are the limitations of Sharpe ratio for tail-risk strategies?"],
  }),

  buildConcept({
    slug: "quant-time-series-stationarity",
    title: "Time Series, Stationarity & Cointegration",
    subtitle: "Avoiding spurious correlations in financial prices via differencing, autocorrelation, and pairs trading.",
    trackId: "quant-trading",
    moduleNumber: 8,
    order: 2,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["quant-returns-sharpe"],
    nextConceptSlug: "quant-portfolio-markowitz",
    intuition: "Stock prices are non-stationary random walks—regressing one random walk on another creates fake R^2 > 0.9! Differencing prices into returns makes them stationary, while cointegration finds two non-stationary assets whose spread IS stationary (the basis of pairs trading).",
    realWorldExample: "Statistical arbitrage trading the mean-reverting spread between Coca-Cola (KO) and Pepsi (PEP).",
    formalMath: "S_t = Y_t - \\beta X_t, \\qquad z_t = \\frac{S_t - \\mu_S}{\\sigma_S}, \\qquad \\rho_k = \\text{Corr}(r_t, r_{t-k})",
    mathDefinitions: [
      { symbol: "S_t", meaning: "Hedged spread between cointegrated assets Y and X" },
      { symbol: "z_t", meaning: "Mean-reversion z-score triggering long/short spread trades" },
    ],
    diagramMermaid: `flowchart LR
  XY["Prices X_t, Y_t"] --> OLS["Estimate Hedge β"] --> SP["Spread S_t = Y_t - β X_t"] --> Z["Z-score |z| > 2 -> Trade Mean Reversion"]`,
    flowchartSteps: [
      { id: "n1", label: "Difference or regress", detail: "Convert prices to returns or spread S_t" },
      { id: "n2", label: "Check autocorrelation", detail: "Corr(x_t, x_{t-k}) tests predictability" },
      { id: "n3", label: "Rolling Z-score", detail: "Short spread when z > +2, long when z < -2" },
    ],
    pseudocode: [
      "beta = cov(X, Y) / var(X)",
      "spread = Y - beta * X",
      "z = (spread - mean(spread)) / std(spread)",
    ],
    params: [
      { key: "z_entry", label: "Entry |z|", min: 1.0, max: 3.0, step: 0.25, defaultValue: 2.0 },
    ],
    buildTrace: (p) => {
      const ze = p.z_entry ?? 2.0;
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: "Compute stationary spread S_t = Y_t - beta * X_t.", variables: { z_entry: ze, beta: 1.25 } },
        { step: 1, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Enter mean-reversion trade whenever |z| >= ${ze}.`, variables: { z_entry: ze, signal: "MEAN_REVERT" } },
      ];
    },
    scratchCode: `import numpy as np

X = np.array([100.0, 102.0, 104.0, 103.0, 105.0])
Y = np.array([200.0, 206.0, 208.0, 205.0, 210.0])
beta = np.cov(X, Y, ddof=1)[0, 1] / np.var(X, ddof=1)
spread = Y - beta * X
z = (spread - spread.mean()) / spread.std()
print("Hedge beta:", round(float(beta), 3), "Latest z:", round(float(z[-1]), 3))`,
    libraryCode: `import numpy as np

# Lag-1 autocorrelation
x = np.array([1.0, -0.5, 0.25, -0.125, 0.06])
acf1 = np.corrcoef(x[1:], x[:-1])[0, 1]
print("Lag-1 ACF:", round(float(acf1), 4))`,
    appliedQuestions: [
      { title: "Correlation != Cointegration", situation: "Two stocks move up together during a bull market.", mathOrLogic: "Returns may correlate, but spread can drift apart forever", solutionSteps: ["Test spread stationarity (ADF test) before pairs trading."], finalResult: "Cointegration requires stationary spread." },
      { title: "Look-Ahead in Z-Score", situation: "Normalizing spread with full-sample mean/std.", mathOrLogic: "Uses future prices!", solutionSteps: ["Always compute rolling mean/std up to time t."], finalResult: "Eliminates look-ahead bias." },
      { title: "AR(1) Half-Life", situation: "Mean reversion speed theta in S_{t+1} - S_t = -theta*S_t.", mathOrLogic: "Half-life ≈ ln(2) / theta", solutionSteps: ["Shorter half-life means faster capital turnover."], finalResult: "Guides holding period." },
    ],
    practice: [
      makePractice("qts-1", "Lag-k Autocorrelation", "easy", "Compute Pearson correlation between `x[k:]` and `x[:-k]`.", "Use `np.corrcoef`.", "import numpy as np\ndef autocorr(x, k=1):\n    pass\n", "import numpy as np\ndef autocorr(x, k=1):\n    arr = np.asarray(x, float)\n    return float(np.corrcoef(arr[k:], arr[:-k])[0, 1])\n", "Alternating", "assert autocorr([1, -1, 1, -1, 1, -1], 1) < -0.9", "Lag 2 positive", "assert autocorr([1, -1, 1, -1, 1, -1], 2) > 0.9"),
      makePractice("qts-2", "Rolling Z-Score", "easy", "Return z-score `(x[-1] - mean(x[-w:])) / std(x[-w:])` for window `w`.", "Use last `w` elements.", "import numpy as np\ndef rolling_z_last(x, w):\n    pass\n", "import numpy as np\ndef rolling_z_last(x, w):\n    win = np.asarray(x[-w:], float)\n    s = win.std()\n    return float((win[-1] - win.mean()) / s) if s > 0 else 0.0\n", "Positive spike", "assert rolling_z_last([0, 0, 0, 10], 4) > 1.5", "Flat", "assert rolling_z_last([5, 5, 5], 3) == 0.0"),
      makePractice("qts-3", "OLS Hedge Ratio & Spread", "medium", "Fit `Y ≈ beta * X + alpha` and return `(beta, Y - beta * X)`.", "Use `cov(X,Y)/var(X)`.", "import numpy as np\ndef hedge_spread(X, Y):\n    pass\n", "import numpy as np\ndef hedge_spread(X, Y):\n    X, Y = np.asarray(X, float), np.asarray(Y, float)\n    beta = float(np.sum((X - X.mean()) * (Y - Y.mean())) / np.sum((X - X.mean()) ** 2))\n    return (beta, Y - beta * X)\n", "Exact multiple", "b, s = hedge_spread([1, 2, 3], [2, 4, 6])\nassert abs(b - 2.0) < 1e-9 and np.allclose(s, 0.0)", "With offset", "b, s = hedge_spread([1, 2, 3], [12, 14, 16])\nassert abs(b - 2.0) < 1e-9 and np.allclose(s, 10.0)"),
      makePractice("qts-4", "Pairs Signal Generator", "medium", "Return `+1` if `z < -entry` (long spread), `-1` if `z > entry` (short spread), else `0`.", "Vectorize with `np.where`.", "import numpy as np\ndef pairs_signal(z, entry=2.0):\n    pass\n", "import numpy as np\ndef pairs_signal(z, entry=2.0):\n    z = np.asarray(z, float)\n    return np.where(z < -entry, 1, np.where(z > entry, -1, 0))\n", "Signals", "assert np.array_equal(pairs_signal([-2.5, 0.0, 2.5], 2.0), [1, 0, -1])", "Boundary", "assert np.array_equal(pairs_signal([-2.0, 2.0], 2.0), [0, 0])"),
      makePractice("qts-5", "Ornstein-Uhlenbeck Half-Life", "hard", "Estimate AR(1) mean-reversion half-life `-ln(2) / lam` where `delta_s = lam * s_lag + c`.", "Fit OLS slope `lam` of `diff(s)` on `s[:-1]`.", "import numpy as np\ndef ou_half_life(spread):\n    pass\n", "import numpy as np\ndef ou_half_life(spread):\n    s = np.asarray(spread, float)\n    ds = np.diff(s); sl = s[:-1]\n    lam = float(np.sum((sl - sl.mean()) * (ds - ds.mean())) / np.sum((sl - sl.mean()) ** 2))\n    return float(-np.log(2.0) / lam)\n", "Decaying series", "s = np.array([10.0 * (0.5 ** t) for t in range(10)])\nassert 0.5 < ou_half_life(s) < 2.0", "Positive", "assert ou_half_life(s) > 0"),
    ],
    commonMistakes: ["Regressing raw prices without checking stationarity of residuals.", "Using full-sample mean/std instead of rolling windows."],
    quiz: [{ question: "Two non-stationary price series are cointegrated when:", options: ["Both have positive mean", "A linear combination of them is stationary", "Their returns are uncorrelated", "Both double every year"], correctIndex: 1, explanation: "Cointegration means a hedged spread Y - beta*X stays stationary around an equilibrium." }],
    cheatSheet: ["Stationary: constant mean & var", "Spread = Y - beta X", "Always use rolling windows for z-scores"],
    interviewQuestions: ["Difference between correlation and cointegration?", "What is the Augmented Dickey-Fuller (ADF) test?"],
  }),

  buildConcept({
    slug: "quant-portfolio-markowitz",
    title: "Markowitz Mean-Variance Portfolio & Risk Parity",
    subtitle: "Diversifying correlated assets on the efficient frontier and sizing bets via Kelly.",
    trackId: "quant-trading",
    moduleNumber: 8,
    order: 3,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["matrices-linear-transforms", "quant-returns-sharpe"],
    nextConceptSlug: "quant-options-black-scholes",
    intuition: "Combining two uncorrelated risky assets reduces total portfolio variance without sacrificing expected return. Markowitz solves for the weights maximizing return per unit risk, while Kelly criterion sizes bets to maximize long-term log wealth.",
    realWorldExample: "Multi-strategy hedge funds allocating capital across equities, bonds, and trend-following CTAs.",
    formalMath: "\\sigma_p^2 = w^T \\Sigma w, \\qquad w_{\\text{GMV}} = \\frac{\\Sigma^{-1} \\mathbf{1}}{\\mathbf{1}^T \\Sigma^{-1} \\mathbf{1}}, \\qquad f^*_{\\text{Kelly}} = \\frac{\\mu}{\\sigma^2}",
    mathDefinitions: [
      { symbol: "\\Sigma", meaning: "Asset return covariance matrix" },
      { symbol: "w_{\\text{GMV}}", meaning: "Global Minimum Variance portfolio weights summing to 1" },
      { symbol: "f^*_{\\text{Kelly}}", meaning: "Optimal leverage maximizing expected log growth" },
    ],
    diagramMermaid: `flowchart LR
  COV["Covariance Σ & Mean μ"] --> GMV["w = Σ^-1 1 / (1^T Σ^-1 1)"]
  GMV --> RISK["Portfolio Vol sqrt(w^T Σ w)"]`,
    flowchartSteps: [
      { id: "n1", label: "Estimate covariance Sigma", detail: "Shrink noisy sample covariance if N is small" },
      { id: "n2", label: "Solve optimal weights", detail: "w = solve(Sigma, 1); normalize to sum to 1" },
      { id: "n3", label: "Evaluate portfolio risk", detail: "sqrt(w.T @ Sigma @ w)" },
    ],
    pseudocode: [
      "inv_1 = solve(Sigma, ones(d))",
      "w_gmv = inv_1 / sum(inv_1)",
      "vol = sqrt(w_gmv.T @ Sigma @ w_gmv)",
    ],
    params: [
      { key: "rho", label: "Correlation rho", min: -0.8, max: 0.9, step: 0.1, defaultValue: 0.0 },
    ],
    buildTrace: (p) => {
      const rho = p.rho ?? 0.0;
      const portVar = 0.25 * 0.04 + 0.25 * 0.04 + 2 * 0.25 * rho * 0.04;
      return [
        { step: 0, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `50/50 split of two 20%-vol assets with corr=${rho}: portfolio vol=${(Math.sqrt(portVar) * 100).toFixed(2)}%.`, variables: { rho, port_vol_pct: Number((Math.sqrt(portVar) * 100).toFixed(2)) } },
      ];
    },
    scratchCode: `import numpy as np

Sigma = np.array([[0.04, 0.0], [0.0, 0.09]])
ones = np.ones(2)
x = np.linalg.solve(Sigma, ones)
w_gmv = x / x.sum()
vol = np.sqrt(w_gmv @ Sigma @ w_gmv)
print("GMV weights:", np.round(w_gmv, 4).tolist(), "vol:", round(float(vol), 4))`,
    libraryCode: `import numpy as np

# Kelly fraction for binary bet: p*b - (1-p) / b
p, b = 0.55, 1.0
kelly = (p * b - (1 - p)) / b
print("Even-money 55% edge Kelly:", round(kelly, 4))`,
    appliedQuestions: [
      { title: "Why Unconstrained Markowitz Overfits", situation: "Small errors in mean return mu explode weights.", mathOrLogic: "Sigma^-1 amplifies estimation noise", solutionSteps: ["Use half-Kelly, Ledoit-Wolf shrinkage, or Risk Parity."], finalResult: "More robust out-of-sample." },
      { title: "Half-Kelly in Practice", situation: "Full Kelly has huge drawdowns.", mathOrLogic: "Half-Kelly gives 75% of growth with 50% of volatility", solutionSteps: ["Scale f* by 0.5."], finalResult: "Standard institutional sizing." },
      { title: "Diversification Limit", situation: "Equal-weight N assets with avg cov c.", mathOrLogic: "Portfolio var -> c as N -> inf", solutionSteps: ["Idiosyncratic risk vanishes; systematic market risk remains."], finalResult: "Systematic beta cannot be diversified away." },
    ],
    practice: [
      makePractice("qpm-1", "Portfolio Return & Volatility", "easy", "Given weights `w`, mean returns `mu`, and `Sigma`, return `(w @ mu, sqrt(w @ Sigma @ w))`.", "Use matrix products.", "import numpy as np\ndef portfolio_stats(w, mu, Sigma):\n    pass\n", "import numpy as np\ndef portfolio_stats(w, mu, Sigma):\n    w, mu, S = np.asarray(w, float), np.asarray(mu, float), np.asarray(Sigma, float)\n    return (float(w @ mu), float(np.sqrt(w @ S @ w)))\n", "Uncorrelated", "r, v = portfolio_stats([0.5, 0.5], [0.1, 0.2], [[0.04, 0], [0, 0.04]])\nassert abs(r - 0.15) < 1e-9 and abs(v - np.sqrt(0.02)) < 1e-9", "Single asset", "assert portfolio_stats([1, 0], [0.1, 0.2], [[0.04, 0], [0, 0.09]]) == (0.1, 0.2)"),
      makePractice("qpm-2", "Global Minimum Variance (GMV)", "easy", "Solve `w = solve(Sigma, 1) / sum(solve(Sigma, 1))`.", "Exact closed form.", "import numpy as np\ndef gmv_weights(Sigma):\n    pass\n", "import numpy as np\ndef gmv_weights(Sigma):\n    S = np.asarray(Sigma, float)\n    x = np.linalg.solve(S, np.ones(len(S)))\n    return x / x.sum()\n", "Equal vol -> equal weight", "assert np.allclose(gmv_weights(np.eye(3)), [1/3, 1/3, 1/3])", "Lower vol gets more", "w = gmv_weights(np.diag([1.0, 4.0]))\nassert np.allclose(w, [0.8, 0.2])"),
      makePractice("qpm-3", "Max Sharpe Tangency Weights", "medium", "Solve unconstrained tangency portfolio `solve(Sigma, mu - rf)` normalized to sum to 1.", "Exact tangency formula.", "import numpy as np\ndef tangency_weights(mu, Sigma, rf=0.0):\n    pass\n", "import numpy as np\ndef tangency_weights(mu, Sigma, rf=0.0):\n    ex = np.asarray(mu, float) - rf\n    x = np.linalg.solve(np.asarray(Sigma, float), ex)\n    return x / x.sum()\n", "Diagonal Sigma", "w = tangency_weights([0.1, 0.2], np.eye(2))\nassert np.allclose(w, [1/3, 2/3])", "Sums to 1", "assert abs(tangency_weights([0.1, 0.3], [[0.04, 0.01],[0.01, 0.09]]).sum() - 1.0) < 1e-9"),
      makePractice("qpm-4", "Kelly Criterion", "medium", "Compute binary Kelly `(p*b - (1-p))/b` and continuous Kelly `mu / var`.", "Return `(kelly_binary, kelly_cont)`.", "def kelly(p, b, mu, var):\n    pass\n", "def kelly(p, b, mu, var):\n    return ((p * b - (1.0 - p)) / b, mu / var)\n", "60% even bet", "kb, kc = kelly(0.6, 1.0, 0.08, 0.04)\nassert abs(kb - 0.2) < 1e-9 and abs(kc - 2.0) < 1e-9", "Fair coin -> 0", "assert kelly(0.5, 1.0, 0.0, 0.04) == (0.0, 0.0)"),
      makePractice("qpm-5", "Inverse-Volatility Risk Parity", "hard", "Compute `w_i = (1/sigma_i) / sum(1/sigma_j)` from covariance diagonal.", "Use `np.sqrt(np.diag(Sigma))`.", "import numpy as np\ndef inv_vol_weights(Sigma):\n    pass\n", "import numpy as np\ndef inv_vol_weights(Sigma):\n    inv_v = 1.0 / np.sqrt(np.diag(np.asarray(Sigma, float)))\n    return inv_v / inv_v.sum()\n", "2x vol gets half weight", "assert np.allclose(inv_vol_weights(np.diag([1.0, 4.0])), [2/3, 1/3])", "Sums to 1", "assert abs(inv_vol_weights(np.eye(4)).sum() - 1.0) < 1e-9"),
    ],
    commonMistakes: ["Using raw sample covariance when asset count N approaches sample count T.", "Betting full Kelly under uncertain expected returns."],
    quiz: [{ question: "In Markowitz GMV, what is the only input matrix required?", options: ["Mean return vector mu", "Covariance matrix Sigma", "Momentum vector", "Risk-free rate"], correctIndex: 1, explanation: "GMV minimizes w^T Sigma w subject to sum(w)=1 without estimating noisy mean returns." }],
    cheatSheet: ["Port var = w^T Sigma w", "GMV = Sigma^-1 1 / (1^T Sigma^-1 1)", "Kelly = mu / sigma^2"],
    interviewQuestions: ["Why does unconstrained mean-variance optimization fail out-of-sample?", "Compare Risk Parity vs Markowitz."],
  }),

  buildConcept({
    slug: "quant-options-black-scholes",
    title: "Options Pricing: Black-Scholes & Greeks",
    subtitle: "Pricing European calls and puts and hedging Delta, Gamma, Vega, and Theta.",
    trackId: "quant-trading",
    moduleNumber: 8,
    order: 4,
    difficulty: "advanced",
    estimatedMinutes: 30,
    prerequisites: ["probability-bayes-distributions", "quant-portfolio-markowitz"],
    nextConceptSlug: "quant-market-microstructure",
    intuition: "Black-Scholes prices an option by replication: continuously delta-hedging a stock eliminates directional risk, leaving a risk-free return. Implied volatility is the market's forward-looking fear gauge backed out from option prices.",
    realWorldExample: "Options market makers dynamically hedging Delta and managing Gamma/Vega exposure on S&P 500 index options.",
    formalMath: "C = S N(d_1) - K e^{-rT} N(d_2), \\qquad d_1 = \\frac{\\ln(S/K) + (r + \\frac{1}{2}\\sigma^2)T}{\\sigma\\sqrt{T}}, \\quad d_2 = d_1 - \\sigma\\sqrt{T}",
    mathDefinitions: [
      { symbol: "S, K, T, r, \\sigma", meaning: "Spot price, Strike, Time to expiry (yrs), Risk-free rate, Volatility" },
      { symbol: "\\Delta = N(d_1)", meaning: "Option price sensitivity to $1 move in S" },
      { symbol: "\\Gamma, \\mathcal{V}, \\Theta", meaning: "Curvature (dDelta/dS), Vol sensitivity, Time decay" },
    ],
    diagramMermaid: `flowchart LR
  IN["S, K, T, r, σ"] --> D12["Compute d1, d2"] --> PR["Call = S N(d1) - K e^-rT N(d2)"]
  D12 --> GR["Greeks: Δ, Γ, Vega, Θ"]`,
    flowchartSteps: [
      { id: "n1", label: "Compute d1, d2", detail: "(ln(S/K) + (r + 0.5*sigma^2)*T) / (sigma*sqrt(T))" },
      { id: "n2", label: "Call & Put via CDF", detail: "Put via put-call parity: P = C - S + K*exp(-rT)" },
      { id: "n3", label: "Compute Greeks", detail: "Delta = N(d1), Gamma = N'(d1)/(S*sigma*sqrt(T))" },
    ],
    pseudocode: [
      "d1 = (ln(S/K) + (r + 0.5*sig^2)*T) / (sig*sqrt(T))",
      "d2 = d1 - sig*sqrt(T)",
      "call = S*N(d1) - K*exp(-r*T)*N(d2)",
    ],
    params: [
      { key: "S", label: "Spot S", min: 80, max: 120, step: 5, defaultValue: 100 },
      { key: "sigma", label: "Vol sigma", min: 0.1, max: 0.6, step: 0.05, defaultValue: 0.2 },
    ],
    buildTrace: (p) => {
      const S = p.S ?? 100, K = 100, T = 1.0, r = 0.05, sig = p.sigma ?? 0.2;
      const d1 = (Math.log(S / K) + (r + 0.5 * sig * sig) * T) / (sig * Math.sqrt(T));
      const d2 = d1 - sig * Math.sqrt(T);
      const erf = (x: number) => {
        const s = x >= 0 ? 1 : -1; x = Math.abs(x);
        const t = 1 / (1 + 0.3275911 * x);
        const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
        return s * y;
      };
      const ncdf = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2));
      const call = S * ncdf(d1) - K * Math.exp(-r * T) * ncdf(d2);
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: `S=${S}, K=100, sigma=${sig} -> d1=${d1.toFixed(3)}, d2=${d2.toFixed(3)}.`, variables: { d1: Number(d1.toFixed(3)), d2: Number(d2.toFixed(3)) } },
        { step: 1, pseudocodeLine: 3, flowchartNodeId: "n2", explanation: `Call price = ${call.toFixed(2)}, Delta = ${ncdf(d1).toFixed(3)}.`, variables: { call: Number(call.toFixed(2)), delta: Number(ncdf(d1).toFixed(3)) } },
      ];
    },
    scratchCode: `import math

def norm_cdf(x):
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))

def bs_call(S, K, T, r, sigma):
    d1 = (math.log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * math.sqrt(T))
    d2 = d1 - sigma * math.sqrt(T)
    return S * norm_cdf(d1) - K * math.exp(-r * T) * norm_cdf(d2)

print("ATM Call (S=100, K=100, T=1, r=5%, sig=20%):", round(bs_call(100, 100, 1.0, 0.05, 0.2), 4))`,
    libraryCode: `import math
# Put-Call Parity: C - P = S - K * exp(-rT)
S, K, T, r = 100, 100, 1.0, 0.05
C = 10.4506
P = C - S + K * math.exp(-r * T)
print("Put via parity:", round(P, 4))`,
    appliedQuestions: [
      { title: "Put-Call Parity", situation: "Check arbitrage between Call and Put.", mathOrLogic: "C - P = S - K * exp(-rT)", solutionSteps: ["Any violation allows risk-free conversion/reversal arbitrage."], finalResult: "Model-free identity." },
      { title: "ATM Delta ≈ 0.5", situation: "Why is ATM call delta slightly above 0.5?", mathOrLogic: "d1 = (r + 0.5*sigma^2)*T / (sigma*sqrt(T)) > 0", solutionSteps: ["Forward drift and lognormal skew push N(d1) > 0.5."], finalResult: "≈ 0.54 for 1yr ATM." },
      { title: "Volatility Smile", situation: "Real markets price OTM puts at higher implied vol.", mathOrLogic: "Black-Scholes assumes constant vol & no jumps", solutionSteps: ["Crash risk creates left-skewed implied vol smile."], finalResult: "Vol surface depends on K and T." },
    ],
    practice: [
      makePractice("qbs-1", "Standard Normal CDF", "easy", "Implement `norm_cdf(x)` using `math.erf`.", "0.5 * (1 + erf(x / sqrt(2))).", "import math\ndef norm_cdf(x):\n    pass\n", "import math\ndef norm_cdf(x):\n    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))\n", "At 0", "assert norm_cdf(0.0) == 0.5", "At 1.96", "assert abs(norm_cdf(1.96) - 0.9750021) < 1e-5"),
      makePractice("qbs-2", "Black-Scholes Call & Put", "easy", "Return `(call_price, put_price)` using `norm_cdf` and put-call parity.", "P = C - S + K*exp(-r*T).", "import math\ndef bs_prices(S, K, T, r, sigma):\n    pass\n", "import math\ndef bs_prices(S, K, T, r, sigma):\n    cdf = lambda x: 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))\n    d1 = (math.log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * math.sqrt(T))\n    d2 = d1 - sigma * math.sqrt(T)\n    c = S * cdf(d1) - K * math.exp(-r * T) * cdf(d2)\n    p = c - S + K * math.exp(-r * T)\n    return (c, p)\n", "ATM textbook value", "c, p = bs_prices(100, 100, 1.0, 0.05, 0.2)\nassert abs(c - 10.4506) < 1e-3 and abs(p - 5.5735) < 1e-3", "Parity", "assert abs((c - p) - (100 - 100*math.exp(-0.05))) < 1e-9"),
      makePractice("qbs-3", "Call Delta, Gamma, Vega", "medium", "Return `(delta, gamma, vega)` for European call.", "phi(d1) = exp(-0.5*d1^2)/sqrt(2*pi); gamma = phi(d1)/(S*sigma*sqrt(T)); vega = S*phi(d1)*sqrt(T).", "import math\ndef bs_greeks(S, K, T, r, sigma):\n    pass\n", "import math\ndef bs_greeks(S, K, T, r, sigma):\n    cdf = lambda x: 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))\n    d1 = (math.log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * math.sqrt(T))\n    pdf = math.exp(-0.5 * d1 * d1) / math.sqrt(2.0 * math.pi)\n    return (cdf(d1), pdf / (S * sigma * math.sqrt(T)), S * pdf * math.sqrt(T))\n", "Delta in (0,1)", "d, g, v = bs_greeks(100, 100, 1.0, 0.05, 0.2)\nassert 0.5 < d < 0.7 and g > 0 and v > 0", "Deep ITM", "d2, _, _ = bs_greeks(200, 100, 1.0, 0.05, 0.2)\nassert d2 > 0.99"),
      makePractice("qbs-4", "Implied Volatility via Newton", "medium", "Solve for implied volatility given market `call_price` using Newton-Raphson (`sigma -= (C_bs - call_price)/vega`).", "Start at `sigma = 0.2` and run 20 iterations.", "import math\ndef implied_vol(call_price, S, K, T, r):\n    pass\n", "import math\ndef implied_vol(call_price, S, K, T, r):\n    cdf = lambda x: 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))\n    sig = 0.25\n    for _ in range(30):\n        d1 = (math.log(S / K) + (r + 0.5 * sig**2) * T) / (sig * math.sqrt(T))\n        d2 = d1 - sig * math.sqrt(T)\n        c = S * cdf(d1) - K * math.exp(-r * T) * cdf(d2)\n        vega = S * (math.exp(-0.5 * d1 * d1) / math.sqrt(2.0 * math.pi)) * math.sqrt(T)\n        if abs(c - call_price) < 1e-8: break\n        sig -= (c - call_price) / max(vega, 1e-8)\n    return sig\n", "Recovers 0.35", "cdf = lambda x: 0.5*(1+math.erf(x/math.sqrt(2)))\n# price at sigma=0.35\nd1 = (math.log(1)+0.05+0.5*0.35**2)/0.35; d2 = d1-0.35\np = 100*cdf(d1)-100*math.exp(-0.05)*cdf(d2)\nassert abs(implied_vol(p, 100, 100, 1.0, 0.05) - 0.35) < 1e-5", "Recovers 0.20", "assert abs(implied_vol(10.45058, 100, 100, 1.0, 0.05) - 0.2) < 1e-4"),
      makePractice("qbs-5", "Monte Carlo European Call", "hard", "Price call by simulating `n` terminal stock prices `S*exp((r-0.5*sig^2)*T + sig*sqrt(T)*Z)` and discounting `exp(-rT)*mean(max(S_T - K, 0))`.", "Use `np.random.default_rng(seed)`.", "import numpy as np\ndef mc_call(S, K, T, r, sigma, n=50000, seed=0):\n    pass\n", "import numpy as np\ndef mc_call(S, K, T, r, sigma, n=50000, seed=0):\n    rng = np.random.default_rng(seed)\n    z = rng.normal(size=n)\n    ST = S * np.exp((r - 0.5 * sigma**2) * T + sigma * np.sqrt(T) * z)\n    return float(np.exp(-r * T) * np.mean(np.maximum(ST - K, 0.0)))\n", "Matches Black-Scholes", "assert abs(mc_call(100, 100, 1.0, 0.05, 0.2, 100000, 42) - 10.4506) < 0.2", "Zero vol", "assert abs(mc_call(100, 90, 1.0, 0.0, 0.0, 100, 0) - 10.0) < 1e-9"),
    ],
    commonMistakes: ["Mixing annual volatility/time with daily units without scaling T in years.", "Forgetting `0.5 * sigma^2` Ito drift term in lognormal stock simulation."],
    quiz: [{ question: "Which Greek measures sensitivity to implied volatility?", options: ["Delta", "Gamma", "Vega", "Theta"], correctIndex: 2, explanation: "Vega = dOptionPrice / dSigma." }],
    cheatSheet: ["C = S N(d1) - K e^-rT N(d2)", "Put-Call Parity: C - P = S - K e^-rT", "Delta = N(d1)"],
    interviewQuestions: ["What assumptions of Black-Scholes fail in real markets?", "Why is Gamma highest for ATM short-dated options?"],
  }),

  buildConcept({
    slug: "quant-market-microstructure",
    title: "Limit Order Books, Slippage & Market Impact",
    subtitle: "Modeling bid-ask spreads, order book depth, VWAP, and square-root execution impact.",
    trackId: "quant-trading",
    moduleNumber: 8,
    order: 5,
    difficulty: "intermediate",
    estimatedMinutes: 25,
    prerequisites: ["quant-options-black-scholes"],
    nextConceptSlug: "quant-backtesting-walk-forward",
    intuition: "Backtests that assume infinite liquidity at the midpoint price go bankrupt live. Real markets match buyers and sellers in a Limit Order Book (LOB): crossing the spread pays half-spread immediately, and large orders walk up the book causing slippage.",
    realWorldExample: "Executing a $10M order via VWAP/TWAP slices over 4 hours instead of a single market order.",
    formalMath: "\\text{Mid} = \\frac{P_{\\text{bid}} + P_{\\text{ask}}}{2}, \\qquad \\text{Imbalance} = \\frac{V_b - V_a}{V_b + V_a}, \\qquad \\text{Impact} \\propto \\sigma \\sqrt{\\frac{Q}{V}}",
    mathDefinitions: [
      { symbol: "\\text{Mid}, \\text{Spread}", meaning: "Midpoint and ask - bid width" },
      { symbol: "\\text{Imbalance}", meaning: "Order book imbalance in [-1, 1] predicting short-term tick direction" },
      { symbol: "\\sigma\\sqrt{Q/V}", meaning: "Square-root law of market impact for order size Q vs daily volume V" },
    ],
    diagramMermaid: `flowchart LR
  ORD["Order Size Q"] --> BOOK["Walk Ask Levels (p_i, q_i)"] --> FILL["Avg Fill Price - Mid = Slippage"]`,
    flowchartSteps: [
      { id: "n1", label: "Read L2 order book", detail: "Sorted (price, size) levels on bid and ask" },
      { id: "n2", label: "Walk the book", detail: "Fill against best ask levels until Q is filled" },
      { id: "n3", label: "Compute slippage", detail: "(avg_fill - mid) / mid in basis points" },
    ],
    pseudocode: [
      "rem = Q; cost = 0",
      "for price, size in asks:",
      "  take = min(rem, size)",
      "  cost += take * price; rem -= take",
      "avg_fill = cost / Q",
    ],
    params: [
      { key: "Q", label: "Buy Order Size", min: 50, max: 500, step: 50, defaultValue: 200 },
    ],
    buildTrace: (p) => {
      const Q = Math.round(p.Q ?? 200);
      const asks = [[100.1, 100], [100.2, 150], [100.5, 300]];
      let rem = Q, cost = 0;
      for (const [pr, sz] of asks) {
        const take = Math.min(rem, sz);
        cost += take * pr; rem -= take;
        if (rem === 0) break;
      }
      const avg = cost / Q, bps = ((avg - 100.0) / 100.0) * 10000;
      return [
        { step: 0, pseudocodeLine: 5, flowchartNodeId: "n3", explanation: `Buying ${Q} shares (mid=100.00) -> avg fill=${avg.toFixed(3)}, slippage=${bps.toFixed(1)} bps.`, variables: { Q, avg_fill: Number(avg.toFixed(3)), slip_bps: Number(bps.toFixed(1)) } },
      ];
    },
    scratchCode: `asks = [(100.1, 100), (100.2, 150), (100.5, 300)]
Q = 200
rem, cost = Q, 0.0
for price, size in asks:
    take = min(rem, size)
    cost += take * price
    rem -= take
    if rem == 0: break
avg_fill = cost / Q
print("Avg fill:", round(avg_fill, 4), "Slippage bps:", round((avg_fill - 100.0)/100.0 * 10000, 2))`,
    libraryCode: `import numpy as np

# VWAP execution benchmark
prices = np.array([100.0, 100.5, 101.0])
vols = np.array([1000, 3000, 1000])
vwap = np.sum(prices * vols) / np.sum(vols)
print("VWAP:", float(vwap))`,
    appliedQuestions: [
      { title: "Microprice", situation: "Bid=100(size 900), Ask=100.10(size 100).", mathOrLogic: "More bid depth pushes true fair value toward ask", solutionSteps: ["Microprice = (V_a*P_b + V_b*P_a)/(V_b + V_a) = 100.09."], finalResult: "Captures queue imbalance." },
      { title: "Maker vs Taker", situation: "Limit order (maker) vs market order (taker).", mathOrLogic: "Maker earns spread but risks adverse selection", solutionSteps: ["Informed flow picks off stale limit orders."], finalResult: "Cancel/replace speed is critical." },
      { title: "Square-Root Impact", situation: "Quadruple order size Q.", mathOrLogic: "Impact doubles (sqrt(4) = 2)", solutionSteps: ["Concave in order size."], finalResult: "Break large orders into smaller child slices." },
    ],
    practice: [
      makePractice("qmm-1", "Spread, Mid & Imbalance", "easy", "Given `(bid, bid_sz, ask, ask_sz)`, return `(mid, spread_bps, imbalance)`.", "spread_bps = (ask-bid)/mid * 10000.", "def lob_stats(bid, bid_sz, ask, ask_sz):\n    pass\n", "def lob_stats(bid, bid_sz, ask, ask_sz):\n    mid = 0.5 * (bid + ask)\n    return (mid, (ask - bid) / mid * 10000.0, (bid_sz - ask_sz) / (bid_sz + ask_sz))\n", "Symmetric", "m, sp, imb = lob_stats(99.5, 100, 100.5, 100)\nassert m == 100.0 and abs(sp - 100.0) < 1e-9 and imb == 0.0", "Bid heavy", "assert lob_stats(100, 300, 101, 100)[2] == 0.5"),
      makePractice("qmm-2", "Walk the Ask Book", "easy", "Given sorted `asks = [(price, size), ...]` and buy `qty`, return `(avg_fill, unfilled)`.", "Fill greedily from lowest ask.", "def buy_market(asks, qty):\n    pass\n", "def buy_market(asks, qty):\n    rem, cost = qty, 0.0\n    for p, sz in asks:\n        t = min(rem, sz)\n        cost += t * p; rem -= t\n        if rem == 0: break\n    filled = qty - rem\n    return (cost / filled if filled else 0.0, rem)\n", "Spans 2 levels", "avg, rem = buy_market([(10.0, 5), (12.0, 10)], 10)\nassert abs(avg - 11.0) < 1e-9 and rem == 0", "Partial fill", "avg, rem = buy_market([(10.0, 4)], 10)\nassert avg == 10.0 and rem == 6"),
      makePractice("qmm-3", "VWAP Benchmark", "medium", "Compute volume-weighted average price `sum(p*v)/sum(v)`.", "Return 0.0 if total volume is 0.", "import numpy as np\ndef vwap(prices, volumes):\n    pass\n", "import numpy as np\ndef vwap(prices, volumes):\n    p, v = np.asarray(prices, float), np.asarray(volumes, float)\n    tot = v.sum()\n    return float(np.sum(p * v) / tot) if tot > 0 else 0.0\n", "Weighted", "assert abs(vwap([10, 20], [1, 3]) - 17.5) < 1e-9", "Zero vol", "assert vwap([10], [0]) == 0.0"),
      makePractice("qmm-4", "Microprice", "medium", "Compute volume-weighted microprice `(ask_sz*bid + bid_sz*ask) / (bid_sz + ask_sz)`.", "Cross-weights opposite sizes.", "def microprice(bid, bid_sz, ask, ask_sz):\n    pass\n", "def microprice(bid, bid_sz, ask, ask_sz):\n    return (ask_sz * bid + bid_sz * ask) / (bid_sz + ask_sz)\n", "Heavy bid pulls up", "assert abs(microprice(100.0, 900, 100.1, 100) - 100.09) < 1e-9", "Balanced equals mid", "assert microprice(99, 50, 101, 50) == 100.0"),
      makePractice("qmm-5", "Square-Root Impact Model", "hard", "Compute expected slippage in dollars per share: `Y * daily_vol * sqrt(Q / ADV)`.", "Direct square-root law.", "import math\ndef impact_cost(Q, ADV, daily_vol, Y=0.5):\n    pass\n", "import math\ndef impact_cost(Q, ADV, daily_vol, Y=0.5):\n    return Y * daily_vol * math.sqrt(Q / ADV)\n", "1% of ADV", "assert abs(impact_cost(1000, 100000, 0.02, 0.5) - 0.001) < 1e-12", "4x size -> 2x impact", "assert abs(impact_cost(4000, 100000, 0.02, 0.5) / impact_cost(1000, 100000, 0.02, 0.5) - 2.0) < 1e-9"),
    ],
    commonMistakes: ["Evaluating backtests at midpoint prices with zero transaction cost.", "Ignoring adverse selection on resting limit orders."],
    quiz: [{ question: "If bid size is 900 and ask size is 100, which way does order-book imbalance lean?", options: ["Downward toward bid", "Upward toward ask", "Neutral", "Zero"], correctIndex: 1, explanation: "Heavy buying pressure at the bid pushes expected short-term price upward." }],
    cheatSheet: ["Microprice = (Va*Pb + Vb*Pa)/(Vb+Va)", "VWAP = sum(P*V)/sum(V)", "Impact ~ sigma * sqrt(Q/ADV)"],
    interviewQuestions: ["What is adverse selection in market making?", "Compare TWAP vs VWAP vs Implementation Shortfall."],
  }),

  buildConcept({
    slug: "quant-backtesting-walk-forward",
    title: "Backtesting Pitfalls & Walk-Forward Validation",
    subtitle: "Eliminating look-ahead bias, survivorship bias, and overfitting with purged walk-forward splits.",
    trackId: "quant-trading",
    moduleNumber: 8,
    order: 6,
    difficulty: "advanced",
    estimatedMinutes: 30,
    prerequisites: ["quant-market-microstructure"],
    intuition: "In finance, almost every backtest fails live because of subtle bugs: peeking at tomorrow's close (look-ahead), testing only surviving S&P 500 stocks (survivorship), ignoring fees, or trying 500 parameter combinations until one looks lucky (multiple testing).",
    realWorldExample: "Walk-forward optimization: train on years 1-3, purge/embargo overlap, test on year 4, slide forward.",
    formalMath: "R_t^{\\text{net}} = \\text{pos}_{t-1} \\cdot r_t - c \\cdot |\\text{pos}_t - \\text{pos}_{t-1}|, \\qquad \\text{DSR} = \\Phi\\left(\\frac{(\\widehat{SR} - SR_0)\\sqrt{T-1}}{\\dots}\\right)",
    mathDefinitions: [
      { symbol: "\\text{pos}_{t-1}", meaning: "Position decided BEFORE return r_t occurs (prevents look-ahead!)" },
      { symbol: "c \\cdot |\\Delta \\text{pos}_t|", meaning: "Turnover transaction cost in bps" },
    ],
    diagramMermaid: `flowchart LR
  TR["Train Window"] --> EMB["Purge / Embargo Gap"] --> TE["Out-of-Sample Test"]
  TE --> COST["Net Return = pos_{t-1}*r_t - cost*|Δpos|"]`,
    flowchartSteps: [
      { id: "n1", label: "Lag signal by 1 bar", detail: "Trade at t+1 using info available at t" },
      { id: "n2", label: "Subtract turnover cost", detail: "fee_bps * |pos_t - pos_{t-1}|" },
      { id: "n3", label: "Walk-forward split", detail: "Chronological train -> embargo -> test" },
    ],
    pseudocode: [
      "pos = lag(signal, 1)",
      "turnover = abs(diff(pos))",
      "net_ret = pos * asset_ret - cost * turnover",
    ],
    params: [
      { key: "cost_bps", label: "Cost (bps)", min: 0, max: 30, step: 2, defaultValue: 10 },
      { key: "turnover", label: "Daily Turnover", min: 0.1, max: 2.0, step: 0.1, defaultValue: 0.5 },
    ],
    buildTrace: (p) => {
      const bps = p.cost_bps ?? 10, turn = p.turnover ?? 0.5;
      const annDrag = (bps / 10000) * turn * 252 * 100;
      return [
        { step: 0, pseudocodeLine: 3, flowchartNodeId: "n2", explanation: `${bps} bps cost × ${turn} daily turnover = ${annDrag.toFixed(1)}% annual return drag!`, variables: { cost_bps: bps, turnover: turn, ann_drag_pct: Number(annDrag.toFixed(1)) } },
      ];
    },
    scratchCode: `import numpy as np

rets = np.array([0.01, -0.02, 0.015, 0.01])
signals = np.array([1.0, 1.0, -1.0, 1.0])  # decided at end of day t
pos = np.concatenate([[0.0], signals[:-1]])  # lagged 1 bar!
turnover = np.abs(np.diff(np.concatenate([[0.0], pos])))
net = pos * rets - 0.001 * turnover
print("Net daily returns:", np.round(net, 5).tolist())`,
    libraryCode: `import numpy as np

# Purged walk-forward indices
n = 100; train = 60; embargo = 5; test = 20
for start in range(0, n - train - embargo - test + 1, test):
    print(f"Train [{start}:{start+train}] | Embargo | Test [{start+train+embargo}:{start+train+embargo+test}]")`,
    appliedQuestions: [
      { title: "Why Random K-Fold Fails on Time Series", situation: "Shuffle daily returns into 5-fold CV.", mathOrLogic: "Tomorrow's overlapping features leak into today's train fold", solutionSteps: ["Use chronological walk-forward with purge/embargo."], finalResult: "Realistic out-of-sample estimate." },
      { title: "Survivorship Bias", situation: "Backtest on today's S&P 500 constituents in 2010.", mathOrLogic: "Excludes delisted/bankrupt companies", solutionSteps: ["Use point-in-time constituent universes."], finalResult: "Prevents inflated long-only alpha." },
      { title: "Deflated Sharpe Ratio", situation: "Tried 100 strategies, best has Sharpe 2.0.", mathOrLogic: "Expected max of 100 random Sharpes is ~2.5/sqrt(T)", solutionSteps: ["Penalize Sharpe for number of trials N."], finalResult: "Separates skill from data mining." },
    ],
    practice: [
      makePractice("qbw-1", "No-Lookahead Net Returns", "easy", "Lag `signals` by 1 bar (starting at `0.0`) and subtract `cost * |delta_pos|` from `pos * rets`.", "pos = [0] + signals[:-1].", "import numpy as np\ndef net_backtest(rets, signals, cost=0.001):\n    pass\n", "import numpy as np\ndef net_backtest(rets, signals, cost=0.001):\n    r, s = np.asarray(rets, float), np.asarray(signals, float)\n    pos = np.concatenate([[0.0], s[:-1]])\n    turn = np.abs(np.diff(np.concatenate([[0.0], pos])))\n    return pos * r - cost * turn\n", "Bar 0 has 0 pos", "net = net_backtest([0.05, 0.02, -0.01], [1.0, 1.0, 0.0], 0.001)\nassert net[0] == 0.0 and abs(net[1] - 0.019) < 1e-9", "Flipping costs 2x", "net2 = net_backtest([0.0, 0.0, 0.0], [1.0, -1.0, 0.0], 0.01)\nassert abs(net2[2] + 0.02) < 1e-9"),
      makePractice("qbw-2", "Walk-Forward Splits", "easy", "Generate `(train_slice, test_slice)` tuples of `(range(s, s+train), range(s+train+embargo, s+train+embargo+test))` stepping by `test`.", "Stop when test end exceeds `n`.", "def walk_forward_splits(n, train, embargo, test):\n    pass\n", "def walk_forward_splits(n, train, embargo, test):\n    out = []\n    for s in range(0, n - train - embargo - test + 1, test):\n        tr = (s, s + train)\n        te = (s + train + embargo, s + train + embargo + test)\n        out.append((tr, te))\n    return out\n", "Respects embargo", "sp = walk_forward_splits(50, 20, 5, 10)\nassert sp == [((0, 20), (25, 35)), ((10, 30), (35, 45))]", "Too short", "assert walk_forward_splits(20, 20, 5, 10) == []"),
      makePractice("qbw-3", "Annualized Turnover", "medium", "Compute `mean(|delta_pos|) * periods`.", "Include initial entry from 0.", "import numpy as np\ndef annual_turnover(pos, periods=252):\n    pass\n", "import numpy as np\ndef annual_turnover(pos, periods=252):\n    p = np.asarray(pos, float)\n    dp = np.abs(np.diff(np.concatenate([[0.0], p])))\n    return float(dp.mean() * periods)\n", "Buy and hold", "assert annual_turnover([1.0, 1.0, 1.0, 1.0], 252) == 63.0", "Zero position", "assert annual_turnover([0.0, 0.0]) == 0.0"),
      makePractice("qbw-4", "Multiple-Testing Max Sharpe Null", "medium", "Approximate expected max Sharpe of `N` pure-noise strategies over `T` years: `sqrt(2 * ln(N)) / sqrt(T)`.", "Use `math.sqrt` and `math.log`.", "import math\ndef expected_max_noise_sharpe(N, T_years):\n    pass\n", "import math\ndef expected_max_noise_sharpe(N, T_years):\n    return math.sqrt(2.0 * math.log(N)) / math.sqrt(T_years)\n", "100 trials, 1 yr", "assert expected_max_noise_sharpe(100, 1.0) > 3.0", "Longer history helps", "assert expected_max_noise_sharpe(100, 9.0) < expected_max_noise_sharpe(100, 1.0)"),
      makePractice("qbw-5", "Equity Curve & Breakeven Cost", "hard", "Find the transaction cost `c` (per unit turnover) at which total net return equals 0: `sum(pos*r) / sum(|delta_pos|)`. Return 0.0 if zero turnover.", "Exact breakeven cost.", "import numpy as np\ndef breakeven_cost(rets, signals):\n    pass\n", "import numpy as np\ndef breakeven_cost(rets, signals):\n    r, s = np.asarray(rets, float), np.asarray(signals, float)\n    pos = np.concatenate([[0.0], s[:-1]])\n    turn = float(np.sum(np.abs(np.diff(np.concatenate([[0.0], pos])))))\n    return float(np.sum(pos * r) / turn) if turn > 0 else 0.0\n", "Matches gross/turn", "bc = breakeven_cost([0.01, 0.02, 0.02], [1.0, 1.0, 0.0])\nassert abs(bc - 0.04) < 1e-9", "Zero turn", "assert breakeven_cost([0.01, 0.02], [0.0, 0.0]) == 0.0"),
    ],
    commonMistakes: ["Using `signals * rets` instead of `lag(signals, 1) * rets`.", "Running standard random k-fold CV on overlapping time-series labels."],
    quiz: [{ question: "Why must you lag signals by 1 bar when computing backtest returns?", options: ["To double Sharpe", "Because signals computed at close t can only earn returns from t to t+1", "To reduce turnover", "To avoid division by zero"], correctIndex: 1, explanation: "Using bar-t signals on bar-t returns is look-ahead bias." }],
    cheatSheet: ["net_t = pos_{t-1}*r_t - cost*|delta_pos|", "Walk-forward + purge/embargo", "Watch survivorship & multiple-testing bias"],
    interviewQuestions: ["List 5 common backtesting biases and how to prevent each.", "How do you decide if a backtested strategy is ready for live capital?"],
  }),
];
