import { makeReadyChapter } from "./chapter-builder";
import type { SchoolChapter } from "./schema";

export const DEEP_SCHOOL_CHAPTERS: readonly SchoolChapter[] = [
  // QUANT L2 — Walk-Forward Backtesting, Slippage & Multiple Testing
  makeReadyChapter(
    "quant",
    "L2",
    2,
    "quant-l2-walk-forward-backtesting",
    "L2: Walk-Forward Backtesting, Slippage & Bias Control",
    "Eliminate look-ahead, survivorship bias, and data-mining illusions using purged walk-forward splits and realistic costs.",
    35,
    ["finance-returns-costs-and-sharpe"],
    {
      whyItExists:
        "Most backtests look profitable only because of subtle simulation leaks: trading on future prices, testing only surviving stocks, ignoring market impact, or running 500 parameter sweeps until noise looks like alpha. Purged walk-forward validation exposes fake edges before live capital is risked.",
      prerequisitesText: [
        "L1 Quant: log returns, Sharpe ratio, max drawdown, and transaction cost basics.",
        "L1 Data Science: train/test splitting hygiene.",
      ],
      intuitionFromZero: {
        analogy:
          "Imagine betting on horse races using tomorrow's newspaper — of course you win 100% of bets! Walk-forward backtesting forces your strategy to make today's decision using ONLY yesterday's news, then wait for tomorrow's real race.",
        mentalModel:
          "Train Window -> Purge & Embargo Gap -> Out-of-Sample Test Window -> Slide Forward.",
        tinyExample:
          "If a 5-day moving average uses Friday's close, you can only enter at Monday's open/next bar (`pos = lag(signal, 1)`), and flipping from +1 to -1 pays 2x one-way cost.",
      },
      formalFoundations: {
        definitions: [
          { term: "Look-Ahead Bias", meaning: "Using any information from time >= t+1 to decide position at time t." },
          { term: "Survivorship Bias", meaning: "Backtesting only on companies still alive today, ignoring delisted bankruptcies." },
          { term: "Purging & Embargo", meaning: "Dropping training bars whose labels overlap with the test window so correlated labels cannot leak." },
          { term: "Deflated Sharpe Ratio (DSR)", meaning: "Sharpe adjustment penalizing the number of strategy trials N tested on the same history." },
        ],
        invariants: [
          "Position held during return r_t MUST be decided at or before t-1.",
          "Turnover cost = cost_per_unit * |pos_t - pos_{t-1}|.",
        ],
      },
      mathAndDerivation: {
        symbols: [
          { symbol: "E[\\max_{i=1..N} SR_i]", meaning: "Expected maximum Sharpe from N pure-noise strategies" },
          { symbol: "c", meaning: "Combined spread + fee + slippage cost per unit traded" },
        ],
        steps: [
          "Under Gaussian noise across T years, standard error of annualized Sharpe is ~1/sqrt(T).",
          "Trying N independent random strategies yields expected lucky max Sharpe ≈ sqrt(2 * ln(N)) / sqrt(T).",
          "At N=100 trials over T=1 year, pure luck produces Sharpe ~3.03 even with ZERO true edge!",
        ],
      },
      fullTheory: {
        summary:
          "Educational finance research only. Out-of-sample validation in time series cannot use random k-fold shuffling because adjacent bars share overlapping multi-day targets. Chronological walk-forward with embargo gaps plus realistic spread/impact modeling is mandatory.",
        variants: ["Expanding window walk-forward", "Rolling fixed-window walk-forward", "Combinatorial Purged CV (CPCV)"],
        edgeCases: ["Rebalancing frequency too high -> turnover destroys gross alpha.", "Zero-volume illiquid bars where limit fills never happen."],
        failureModes: ["Optimizing threshold `z_entry` on the full 10-year sample instead of inside each training fold."],
      },
      visualLearning: {
        animationId: "black-scholes-greeks",
        staticFallback: "Train [0..60] | Embargo [60..65] | Test [65..85] -> Slide forward by 20 bars.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Breakeven Cost", problem: "Gross return sum = 0.04, total turnover = 1.0.", reasoning: ["0.04 / 1.0 = 0.04 (400 bps)."], result: "Any cost > 400 bps turns profit negative." },
        { tier: "Intermediate", title: "Random K-Fold Failure", problem: "5-day forward return labels shuffled randomly.", reasoning: ["Day 10 train label shares days 11-14 with Day 11 test label."], result: "Massive temporal leakage." },
        { tier: "Advanced", title: "Multiple Testing Threshold", problem: "You tested N=200 alphas on T=4 years of daily data.", reasoning: ["sqrt(2 * ln(200)) / sqrt(4) = sqrt(10.6) / 2 ≈ 1.63."], result: "Sharpe <= 1.63 is indistinguishable from noise!" },
      ],
      fromScratchCode: {
        language: "python",
        title: "Purged Walk-Forward Splitter & Net Backtester",
        code: `import numpy as np

def walk_forward_net(rets, signals, train=4, embargo=1, test=2, cost=0.001):
    oos_nets = []
    for s in range(0, len(rets) - train - embargo - test + 1, test):
        te_start = s + train + embargo
        te_end = te_start + test
        # Lag signal by 1 bar inside out-of-sample slice
        sig_slice = signals[te_start - 1 : te_end - 1]
        turn = np.abs(np.diff(np.concatenate([[0.0], sig_slice])))
        net = sig_slice * rets[te_start:te_end] - cost * turn
        oos_nets.extend(net.tolist())
    return np.array(oos_nets)

rets = np.array([0.01, -0.02, 0.015, 0.01, 0.02, -0.01, 0.012, 0.008, -0.005, 0.014])
sigs = np.sign(np.roll(rets, 0))
oos = walk_forward_net(rets, sigs)
print("OOS bars:", len(oos), "| Net returns:", np.round(oos, 5).tolist())`,
        lineByLine: ["Embargo gap skips `embargo` bars between train end and test start.", "OOS trades use strictly lagged `signals[te_start-1 : te_end-1]`."],
      },
      professionalCode: {
        language: "python",
        title: "Multiple-Testing Lucky Sharpe Null Bound",
        code: `import math
for N in [1, 10, 100, 1000]:
    null_sr = math.sqrt(2.0 * math.log(max(N, 1))) / math.sqrt(3.0) if N > 1 else 0.0
    print(f"Trials={N:4d} over 3 yrs -> Expected lucky max Sharpe ≈ {null_sr:.2f}")`,
        notes: ["Always discount observed Sharpe by the true number of parameter/feature trials explored."],
      },
      complexityAndPerformance: {
        time: "O(folds * n) for rolling walk-forward evaluation.",
        space: "O(n) out-of-sample return series.",
        stabilityAndCost: "Include borrow costs for shorts and half-spread + impact per trade.",
      },
      mistakesAndDebugging: [
        { mistake: "Using point-in-time non-adjusted splits or today's S&P 500 ticker list.", fix: "Use point-in-time constituent universes including delisted stocks." },
      ],
      practiceSet: [
        {
          id: "quant-l2-p1",
          title: "Purged Walk-Forward Indices",
          difficulty: "Medium",
          prompt: "Implement `wf_splits(n, train, embargo, test)` returning `[(tr_start, tr_end, te_start, te_end), ...]`.",
          language: "python",
          starterCode: "def wf_splits(n, train, embargo, test):\n    pass\n\nprint(wf_splits(50, 20, 5, 10))",
          solutionCode: "def wf_splits(n, train, embargo, test):\n    out = []\n    for s in range(0, n - train - embargo - test + 1, test):\n        out.append((s, s+train, s+train+embargo, s+train+embargo+test))\n    return out\n\nprint(wf_splits(50, 20, 5, 10))",
          tests: [{ id: "t1", label: "Embargo gap", pythonAssert: "assert wf_splits(50, 20, 5, 10) == [(0, 20, 25, 35), (10, 30, 35, 45)]" }],
        },
      ],
      advancedChallenge: {
        title: "Deflated Sharpe Filter",
        prompt: "Compute `expected_max_noise_sharpe(N, T)` and reject any strategy below that threshold.",
        guidance: "Use `math.sqrt(2 * math.log(N) / T)`.",
      },
      assignment: {
        title: "Survivorship & Look-Ahead Postmortem",
        requirements: ["Build a synthetic backtest with deliberate 1-bar look-ahead vs fixed 1-bar lag and compare Sharpe."],
        criteria: "Shows how easily 1-bar leak fabricates fake Sharpe > 4.",
      },
      miniProject: {
        title: "Walk-Forward Strategy Harness",
        goal: "Full rolling train/embargo/test pipeline with cost sweep (0..25 bps) and turnover report.",
        deliverables: ["Runnable Python harness + unit assertions"],
      },
      assessment: {
        quiz: [
          {
            id: "quant-l2-q1",
            question: "Why does random k-fold cross-validation fail on financial time series?",
            options: ["It is too slow", "Overlapping labels & autocorrelation leak future information into training folds", "Financial prices are always positive", "Standard deviation becomes zero"],
            correctIndex: 1,
            explanation: "Adjacent bars share serial correlation and multi-day return labels; purging + embargoing chronological splits prevents leakage.",
          },
        ],
        rubric: ["Prevents look-ahead & overlap leakage", "Models turnover and multiple-testing penalty"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Advances in Financial Machine Learning", author: "Marcos López de Prado", section: "Ch. 7, 11, 14" },
        { title: "Algorithmic Trading", author: "Ernest P. Chan", section: "Ch. 1–2" },
      ],
    }
  ),

  // QUANT L3 — Black-Scholes, Greeks & Monte Carlo Variance Reduction
  makeReadyChapter(
    "quant",
    "L3",
    3,
    "quant-l3-derivatives-greeks-montecarlo",
    "L3: Derivatives, Greeks & Monte Carlo Variance Reduction",
    "Price European & path-dependent payoffs, compute Delta/Gamma/Vega, and halve Monte Carlo error with antithetic variates.",
    40,
    ["quant-l2-walk-forward-backtesting"],
    {
      whyItExists:
        "Analytical formulas like Black-Scholes only exist for simple European options. Exotic path-dependent payoffs (Asian, Barrier, Basket) require Monte Carlo simulation — and variance reduction (antithetic variates, control variates) cuts compute cost by 4x–20x.",
      prerequisitesText: ["L2 Quant backtesting, normal CDF, and lognormal geometric Brownian motion."],
      intuitionFromZero: {
        analogy: "Instead of throwing 100,000 random darts to estimate an average, for every random +Z shock you simulate, also simulate its exact mirror -Z so random lopsidedness cancels out!",
        mentalModel: "GBM: S_T = S_0 exp((r - 0.5*sigma^2)T + sigma*sqrt(T)*Z). Antithetic pairs (+Z, -Z) kill odd-moment noise.",
        tinyExample: "Averaging Call(+Z) and Call(-Z) drops estimator standard error dramatically at zero extra RNG cost.",
      },
      formalFoundations: {
        definitions: [
          { term: "Geometric Brownian Motion (GBM)", meaning: "Risk-neutral stock evolution `dS = r S dt + sigma S dW`." },
          { term: "Antithetic Variates", meaning: "Pairing each `Z ~ N(0,1)` with `-Z` so negatively correlated payoffs cancel variance." },
          { term: "Vega (V)", meaning: "`dC/d_sigma = S * phi(d1) * sqrt(T)` — sensitivity to implied volatility." },
        ],
        invariants: ["Discounted expected payoff `e^{-rT} E[max(S_T - K, 0)]` matches Black-Scholes as N -> infinity."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "-\\frac{1}{2}\\sigma^2 T", meaning: "Ito's Lemma convexity drift correction in log-space" }],
        steps: ["Apply Ito's Lemma to `ln(S_t)`: `d(ln S) = (r - 0.5*sigma^2) dt + sigma dW`.", "Integrate over [0, T]: `S_T = S_0 * exp((r - 0.5*sigma^2)T + sigma*sqrt(T)*Z)`."],
      },
      fullTheory: {
        summary: "Combine analytical Greeks (Delta, Gamma, Vega) with Newton-Raphson implied volatility inversion and antithetic Monte Carlo simulation for fast, accurate risk engines.",
        variants: ["Antithetic variates", "Control variates (using Black-Scholes European as control for Asian)", "Sobol quasi-Monte Carlo"],
        edgeCases: ["Vega near 0 for deep OTM/ITM options -> Newton implied vol can overshoot without damping/bounds."],
        failureModes: ["Omitting `-0.5 * sigma^2` Ito drift biases Monte Carlo spot expectation upward!"],
      },
      visualLearning: {
        animationId: "black-scholes-greeks",
        staticFallback: "Watch Black-Scholes call curve vs intrinsic max(S-K, 0) as spot & volatility vary.",
      },
      workedExamples: [
        { tier: "Beginner", title: "ATM Call Check", problem: "S=100, K=100, T=1, r=0.05, sigma=0.20.", reasoning: ["d1=0.35, d2=0.15 -> Call=$10.4506."], result: "$10.4506" },
        { tier: "Intermediate", title: "Newton Implied Vol", problem: "Invert market call price $10.4506.", reasoning: ["Iterate `sig -= (C_bs(sig) - 10.4506) / vega`."], result: "Recovers sigma = 0.2000 in 4 steps!" },
        { tier: "Advanced", title: "Antithetic MC Speedup", problem: "Price ATM call with 20,000 paired paths.", reasoning: ["Pair Z and -Z, average payoffs before discounting."], result: "Matches $10.45 within pennies." },
      ],
      fromScratchCode: {
        language: "python",
        title: "Antithetic Monte Carlo vs Exact Black-Scholes",
        code: `import math, numpy as np

S, K, T, r, sig = 100.0, 100.0, 1.0, 0.05, 0.20
rng = np.random.default_rng(42)
z = rng.normal(size=25000)
z_all = np.concatenate([z, -z])  # Antithetic mirror pairs!
ST = S * np.exp((r - 0.5 * sig**2) * T + sig * math.sqrt(T) * z_all)
mc_price = math.exp(-r * T) * float(np.mean(np.maximum(ST - K, 0.0)))

cdf = lambda x: 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))
d1 = (math.log(S/K) + (r + 0.5*sig**2)*T) / (sig*math.sqrt(T))
bs_price = S * cdf(d1) - K * math.exp(-r*T) * cdf(d1 - sig*math.sqrt(T))
print(f"Exact BS: {bs_price:.4f} | Antithetic MC (50k): {mc_price:.4f}")`,
        lineByLine: ["`np.concatenate([z, -z])` creates exact antithetic pairs.", "`-0.5 * sig**2` applies Ito's Lemma drift correction."],
      },
      professionalCode: {
        language: "python",
        title: "Newton-Raphson Implied Volatility Solver",
        code: `import math

def implied_vol(target_c, S, K, T, r):
    cdf = lambda x: 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))
    sig = 0.25
    for _ in range(25):
        d1 = (math.log(S/K) + (r + 0.5*sig**2)*T) / (sig*math.sqrt(T))
        c = S * cdf(d1) - K * math.exp(-r*T) * cdf(d1 - sig*math.sqrt(T))
        vega = S * (math.exp(-0.5*d1*d1) / math.sqrt(2*math.pi)) * math.sqrt(T)
        if abs(c - target_c) < 1e-7:
            break
        sig = max(1e-4, sig - (c - target_c) / max(vega, 1e-8))
    return sig

print("Recovered implied vol:", round(implied_vol(10.4506, 100, 100, 1.0, 0.05), 5))`,
        notes: ["Guard `vega` floor and clamp `sig > 0` so Newton steps never diverge."],
      },
      complexityAndPerformance: {
        time: "O(1) for closed-form Black-Scholes; O(N_paths) for Monte Carlo (converges at O(1/sqrt(N))).",
        space: "O(N_paths) vectorized in NumPy.",
        stabilityAndCost: "Antithetic variates reduce variance noticeably at zero extra RNG draws.",
      },
      mistakesAndDebugging: [
        { mistake: "Forgetting `-0.5 * sigma^2` in `exp(...)`.", fix: "Verify `E[S_T] == S_0 * exp(r*T)` in a unit test." },
      ],
      practiceSet: [
        {
          id: "quant-l3-p1",
          title: "Antithetic Monte Carlo Call",
          difficulty: "Hard",
          prompt: "Price a European call with antithetic variates (`z` and `-z`) and return discounted mean.",
          language: "python",
          starterCode: "import math, numpy as np\ndef mc_call_anti(S, K, T, r, sig, n=20000, seed=0):\n    pass\n\nprint(round(mc_call_anti(100, 100, 1.0, 0.05, 0.2), 3))",
          solutionCode: "import math, numpy as np\ndef mc_call_anti(S, K, T, r, sig, n=20000, seed=0):\n    z = np.random.default_rng(seed).normal(size=n)\n    za = np.concatenate([z, -z])\n    ST = S * np.exp((r - 0.5*sig**2)*T + sig*math.sqrt(T)*za)\n    return math.exp(-r*T) * float(np.mean(np.maximum(ST - K, 0.0)))\n\nprint(round(mc_call_anti(100, 100, 1.0, 0.05, 0.2), 3))",
          tests: [{ id: "t1", label: "Matches BS 10.45", pythonAssert: "assert abs(mc_call_anti(100, 100, 1.0, 0.05, 0.2, 50000, 7) - 10.4506) < 0.15" }],
        },
      ],
      advancedChallenge: {
        title: "Asian Arithmetic Call via Control Variate",
        prompt: "Price an arithmetic-average Asian option using geometric-average Asian as control variate.",
        guidance: "Compute `Y_cv = Y + c * (X - E[X])`.",
      },
      assignment: {
        title: "Implied Vol Smile Curve",
        requirements: ["Invert implied vol across strikes `[80, 90, 100, 110, 120]`."],
        criteria: "Convergence within `1e-6` price tolerance on every strike.",
      },
      miniProject: {
        title: "Option Risk Engine",
        goal: "Compute Fair Value, Delta, Gamma, Vega, Theta, and Antithetic MC check in one report.",
        deliverables: ["Verified risk script + parity tests"],
      },
      assessment: {
        quiz: [
          {
            id: "quant-l3-q1",
            question: "Why does Ito's Lemma subtract `0.5 * sigma^2` from drift in `ln(S_T)`?",
            options: ["To reduce taxes", "Because `exp(Z)` is convex (Jensen's inequality) — without it `E[S_T]` would exceed `S_0 e^{rT}`", "To make volatility negative", "For dividend yield only"],
            correctIndex: 1,
            explanation: "Since `E[exp(sigma sqrt(T) Z)] = exp(+0.5 sigma^2 T)`, subtracting `0.5 sigma^2 T` preserves risk-neutral expectation `S_0 e^{rT}`.",
          },
        ],
        rubric: ["Verifies martingale drift E[S_T] = S_0 e^{rT}", "Reduces MC variance cleanly"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Options, Futures, and Other Derivatives", author: "John C. Hull", section: "Ch. 15 & Ch. 21" },
        { title: "Monte Carlo Methods in Financial Engineering", author: "Paul Glasserman", section: "Ch. 4 (Variance Reduction)" },
      ],
    }
  ),

  // CP L2 — Dynamic Programming & CSES DP Patterns
  makeReadyChapter(
    "cp",
    "L2",
    2,
    "cp-l2-dynamic-programming-cses",
    "L2: Dynamic Programming & CSES Patterns (Knapsack, LIS, Paths)",
    "Turn exponential brute-force recursion into polynomial DP tables by defining crisp states and transitions.",
    35,
    ["cp-binary-search-cses"],
    {
      whyItExists:
        "Greedy choices fail on coin change, knapsack, and longest increasing subsequence when local decisions interact with future choices. Dynamic Programming solves overlapping subproblems once and caches them — turning O(2^n) into O(n * W) or O(n log n).",
      prerequisitesText: ["L1 CP binary search, prefix sums, and recursion."],
      intuitionFromZero: {
        analogy: "Climbing stairs: to reach step `n`, you must have come from step `n-1` or `n-2`. Once you write down the cost to reach step `k` in a notebook, you never recompute it again!",
        mentalModel: "1. Define State (`dp[x]`) -> 2. Write Transition (`min/max/sum` of smaller states) -> 3. Base Case (`dp[0]`).",
        tinyExample: "CSES Minimizing Coins (`coins=[1, 3, 4]`, `x=6`): greedy picks `4+1+1` (3 coins), but DP finds `3+3` (2 coins)!",
      },
      formalFoundations: {
        definitions: [
          { term: "Optimal Substructure", meaning: "Optimal solution to `x` is built from optimal solutions to smaller subproblems." },
          { term: "0/1 Knapsack", meaning: "Each item used at most once — iterate capacity `w` **backward** in 1D DP." },
          { term: "Unbounded Coin Change", meaning: "Coins reusable infinitely — iterate `w` **forward**." },
        ],
        invariants: ["Topological order: every dependency of `dp[state]` must already be computed before `dp[state]`."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "dp[x]", meaning: "Minimum coins to form sum x (or INF if impossible)" }],
        steps: ["Base: dp[0] = 0, dp[1..X] = INF.", "Transition: dp[x] = min(dp[x], 1 + dp[x - c]) for each coin c <= x."],
      },
      fullTheory: {
        summary: "Every CSES DP problem fits 5 canonical families: 1D coin/staircase DP, 0/1 Knapsack, Grid Paths, Interval/Edit Distance DP, and O(n log n) Patience-Sorting LIS.",
        variants: ["Top-down memoization (`@lru_cache`)", "Bottom-up iterative table (faster, no recursion stack limit)"],
        edgeCases: ["Unreachable target sum -> return `-1` if `dp[target] >= INF`.", "1D 0/1 Knapsack MUST loop capacity backward so an item isn't reused twice."],
        failureModes: ["Using greedy on non-canonical coins like `[1, 3, 4]` for `6`."],
      },
      visualLearning: {
        animationId: "binary-search-bounds",
        staticFallback: "DP table fills left-to-right: dp[0]=0, dp[1]=1, dp[2]=2, dp[3]=1, dp[4]=1, dp[5]=2, dp[6]=2.",
      },
      workedExamples: [
        { tier: "Beginner", title: "CSES Minimizing Coins", problem: "coins=[1,3,4], target=6.", reasoning: ["dp=[0,1,2,1,1,2,2]. Note dp[6]=1+dp[3]=2 < 1+dp[2]=3."], result: "2 coins" },
        { tier: "Intermediate", title: "0/1 Knapsack", problem: "Weights `[3, 4]`, Values `[4, 5]`, Cap `5`.", reasoning: ["Iterate w=5 down to weight: best is weight 4 (val 5)."], result: "5" },
        { tier: "Advanced", title: "O(n log n) LIS", problem: "Longest Increasing Subsequence of `[10, 9, 2, 5, 3, 7, 101, 18]`.", reasoning: ["Maintain `tails` array and update with `bisect_left`."], result: "Length 4 (`[2, 3, 7, 18]`)" },
      ],
      fromScratchCode: {
        language: "python",
        title: "CSES Minimizing Coins & 0/1 Knapsack",
        code: `def min_coins(coins, target):
    INF = 10**9
    dp = [0] + [INF] * target
    for x in range(1, target + 1):
        for c in coins:
            if c <= x and dp[x - c] + 1 < dp[x]:
                dp[x] = dp[x - c] + 1
    return -1 if dp[target] >= INF else dp[target]

def knapsack_01(weights, values, cap):
    dp = [0] * (cap + 1)
    for w, v in zip(weights, values):
        for c in range(cap, w - 1, -1):  # Backward loop prevents reusing item!
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]

print("Min coins([1,3,4], 6):", min_coins([1, 3, 4], 6))
print("Knapsack:", knapsack_01([3, 4, 5], [30, 50, 60], 8))`,
        lineByLine: ["Forward loop in `min_coins` allows coin reuse.", "Backward loop `range(cap, w-1, -1)` ensures each item is used at most once."],
      },
      professionalCode: {
        language: "cpp",
        title: "C++17 CSES Minimizing Coins + O(n log n) LIS",
        code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> a = {10, 9, 2, 5, 3, 7, 101, 18};
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    cout << "LIS length: " << tails.size() << "\\n";
}`,
        notes: ["In Python/C++, iterative bottom-up DP avoids recursion overhead and stack limits."],
      },
      complexityAndPerformance: {
        time: "O(target * len(coins)) for coins; O(n log n) for LIS.",
        space: "O(target) with 1D rolling DP array.",
        stabilityAndCost: "In CSES counting problems, apply `% (10**9 + 7)` inside every addition.",
      },
      mistakesAndDebugging: [
        { mistake: "Looping capacity forward in 0/1 knapsack.", fix: "Always loop `c` backward from `cap` down to `w`." },
      ],
      practiceSet: [
        {
          id: "cp-l2-p1",
          title: "CSES Coin Combinations (Count Ways)",
          difficulty: "Medium",
          prompt: "Count ordered ways to sum to `target` using `coins` modulo `10^9 + 7`.",
          language: "python",
          starterCode: "def count_ways(coins, target):\n    pass\n\nprint(count_ways([2, 3, 5], 9))",
          solutionCode: "def count_ways(coins, target):\n    MOD = 10**9 + 7\n    dp = [1] + [0] * target\n    for x in range(1, target + 1):\n        for c in coins:\n            if c <= x:\n                dp[x] = (dp[x] + dp[x - c]) % MOD\n    return dp[target]\n\nprint(count_ways([2, 3, 5], 9))",
          tests: [{ id: "t1", label: "CSES sample", pythonAssert: "assert count_ways([2, 3, 5], 9) == 8" }],
        },
      ],
      advancedChallenge: {
        title: "CSES Edit Distance",
        prompt: "Compute minimum insert/delete/replace edits between two strings of length <= 5000.",
        guidance: "Classic 2D `dp[i][j]` over prefixes `s[:i]` and `t[:j]`.",
      },
      assignment: {
        title: "CSES DP Trilogy",
        requirements: ["Solve Dice Combinations, Minimizing Coins, and Grid Paths with modulo arithmetic."],
        criteria: "O(n * k) time, zero recursion-limit crashes.",
      },
      miniProject: {
        title: "Reconstructable Path DP",
        goal: "Store `parent[x]` pointers to print the actual optimal coin combination, not just the count.",
        deliverables: ["Working coin-reconstruction script"],
      },
      assessment: {
        quiz: [
          {
            id: "cp-l2-q1",
            question: "Why does 1D 0/1 Knapsack loop capacity `c` from `cap` DOWN to `w`?",
            options: ["Faster CPU cache", "So `dp[c - w]` still holds the previous item's row (preventing reusing the same item twice)", "To sort items", "To avoid modulo"],
            correctIndex: 1,
            explanation: "Forward iteration overwrites smaller indices on the current item, turning 0/1 knapsack into unbounded knapsack.",
          },
        ],
        rubric: ["Distinguishes 0/1 vs unbounded loops", "Uses MOD 1e9+7 properly"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Competitive Programmer's Handbook", author: "Antti Laaksonen", section: "Ch. 7 (Dynamic Programming)" },
        { title: "CSES Problem Set", author: "University of Helsinki", section: "Dynamic Programming" },
      ],
    }
  ),

  // CP L3 — Segment Trees, Fenwick Trees & Dijkstra Shortest Paths
  makeReadyChapter(
    "cp",
    "L3",
    3,
    "cp-l3-segment-trees-and-dijkstra",
    "L3: Segment Trees, Fenwick Trees & Dijkstra Shortest Paths",
    "Update elements and answer range minimum/sum queries in O(log n), and find shortest weighted paths in O(E log V).",
    40,
    ["cp-l2-dynamic-programming-cses"],
    {
      whyItExists:
        "Prefix sums break as soon as array values change dynamically. Fenwick (BIT) and Segment Trees handle BOTH updates and range queries (sum, min, max, gcd) in O(log n), while Dijkstra finds fastest routes on weighted road/network graphs.",
      prerequisitesText: ["L2 CP DP, binary representation, and priority queues (heaps)."],
      intuitionFromZero: {
        analogy: "A Segment Tree is a tournament bracket: leaves are individual players, and each parent stores the winner (min/sum) of its two halves. Updating one player only updates log2(n) matches straight up to the trophy!",
        mentalModel: "Iterative Segment Tree of size `2*N`: leaves at `tree[N..2N-1]`, parents at `i // 2`.",
        tinyExample: "Array `[5, 8, 6, 3]`: root holds `min=3`, update index 3 -> 9 propagates up in 2 steps.",
      },
      formalFoundations: {
        definitions: [
          { term: "Segment Tree", meaning: "Binary tree over array intervals supporting associative range queries & updates in O(log n)." },
          { term: "Dijkstra's Algorithm", meaning: "Greedy shortest path from source using a min-heap (requires non-negative edge weights!)." },
        ],
        invariants: ["In Dijkstra, always skip popped heap entries where `d > dist[u]` (stale entry check)."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "O((V + E) \\log V)", meaning: "Dijkstra runtime with binary min-heap" }],
        steps: ["Segment tree height is ceil(log2 N) -> each query touches <= 2*log2(N) nodes.", "Fenwick tree jumps by lowest set bit `i += i & -i`."],
      },
      fullTheory: {
        summary: "Iterative bottom-up Segment Trees are tiny (15 lines), 2x faster than recursive pointer trees, and handle range min/max/gcd/sum cleanly. Dijkstra fails on negative edges (use Bellman-Ford instead).",
        variants: ["Iterative Segment Tree", "Fenwick / Binary Indexed Tree (BIT)", "Lazy Propagation for range updates"],
        edgeCases: ["Disconnected nodes in Dijkstra remain `INF`.", "Negative edge weights break Dijkstra's greedy invariant."],
        failureModes: ["Forgetting `if d != dist[u]: continue` in Dijkstra causes O(E^2) TLE."],
      },
      visualLearning: {
        animationId: "binary-search-bounds",
        staticFallback: "Iterative Segment Tree updates parent nodes i>>=1 and merges range [l, r) in O(log n).",
      },
      workedExamples: [
        { tier: "Beginner", title: "Range Min Query", problem: "Query min on `[1, 3)` of `[5, 2, 8, 1]`.", reasoning: ["Covers indices 1 and 2 -> min(2, 8) = 2."], result: "2" },
        { tier: "Intermediate", title: "Point Update", problem: "Set index 3 from 1 -> 9.", reasoning: ["Update `tree[N+3]=9`, climb `p >>= 1` merging children."], result: "Root updates to 2 in O(log n)." },
        { tier: "Advanced", title: "Dijkstra on Weighted Graph", problem: "Edges (0->1:4), (0->2:1), (2->1:2).", reasoning: ["Pop 2 (dist 1) -> relax 1 to 1+2=3 < 4."], result: "dist[1] = 3" },
      ],
      fromScratchCode: {
        language: "python",
        title: "Iterative Segment Tree + Dijkstra (Pure Python)",
        code: `import heapq

class SegTreeMin:
    def __init__(self, arr):
        self.n = len(arr)
        self.INF = 10**18
        self.t = [self.INF] * (2 * self.n)
        self.t[self.n:] = arr
        for i in range(self.n - 1, 0, -1):
            self.t[i] = min(self.t[2*i], self.t[2*i + 1])

    def update(self, idx, val):
        i = idx + self.n
        self.t[i] = val
        while i > 1:
            i //= 2
            self.t[i] = min(self.t[2*i], self.t[2*i + 1])

    def query(self, l, r):  # min on [l, r)
        res = self.INF
        l += self.n; r += self.n
        while l < r:
            if l & 1: res = min(res, self.t[l]); l += 1
            if r & 1: r -= 1; res = min(res, self.t[r])
            l //= 2; r //= 2
        return res

st = SegTreeMin([5, 2, 8, 1])
print("Min [0, 3):", st.query(0, 3), "| Min [0, 4):", st.query(0, 4))
st.update(3, 9)
print("After update(3, 9), Min [0, 4):", st.query(0, 4))`,
        lineByLine: ["Leaves live at `[n .. 2n-1]`.", "Query `[l, r)` climbs until pointers cross in O(log n)."],
      },
      professionalCode: {
        language: "cpp",
        title: "C++17 Iterative Fenwick Tree (BIT)",
        code: `#include <iostream>
#include <vector>
using namespace std;

struct Fenwick {
    int n; vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) { for (++i; i <= n; i += i & -i) bit[i] += delta; }
    long long sum(int i) { long long s = 0; for (++i; i > 0; i -= i & -i) s += bit[i]; return s; }
};
int main() {
    Fenwick fw(4);
    fw.add(0, 5); fw.add(1, 3); fw.add(2, 7);
    cout << "Prefix sum [0..2]: " << fw.sum(2) << "\\n";
}`,
        notes: ["`i & -i` extracts the lowest set bit in 1 CPU cycle."],
      },
      complexityAndPerformance: {
        time: "O(log n) update & query for Segment/Fenwick; O((V+E) log V) for Dijkstra.",
        space: "O(2n) for iterative Segment Tree; O(V + E) for adjacency list.",
        stabilityAndCost: "Use 64-bit `INF = 10**18` in shortest paths so sums of 10^9 edges never overflow.",
      },
      mistakesAndDebugging: [
        { mistake: "Using Dijkstra on negative-weight edges.", fix: "Use Bellman-Ford / SPFA when negative edges exist." },
      ],
      practiceSet: [
        {
          id: "cp-l3-p1",
          title: "Dijkstra Shortest Path",
          difficulty: "Medium",
          prompt: "Return `dist` list from node `0` given `n` and adjacency `adj[u] = [(v, w), ...]`.",
          language: "python",
          starterCode: "import heapq\ndef dijkstra(n, adj):\n    pass\n\nprint(dijkstra(3, {0: [(1, 4), (2, 1)], 1: [], 2: [(1, 2)]}))",
          solutionCode: "import heapq\ndef dijkstra(n, adj):\n    INF = 10**18\n    dist = [INF] * n\n    dist[0] = 0\n    pq = [(0, 0)]\n    while pq:\n        d, u = heapq.heappop(pq)\n        if d != dist[u]: continue\n        for v, w in adj.get(u, []):\n            if d + w < dist[v]:\n                dist[v] = d + w\n                heapq.heappush(pq, (dist[v], v))\n    return dist\n\nprint(dijkstra(3, {0: [(1, 4), (2, 1)], 1: [], 2: [(1, 2)]}))",
          tests: [{ id: "t1", label: "Detour wins", pythonAssert: "assert dijkstra(3, {0: [(1, 4), (2, 1)], 1: [], 2: [(1, 2)]}) == [0, 3, 1]" }],
        },
      ],
      advancedChallenge: {
        title: "CSES Dynamic Range Sum + Shortest Routes I",
        prompt: "Answer 200,000 mixed updates and range sums in C++/Python.",
        guidance: "Use Fenwick Tree for point-update + range-sum.",
      },
      assignment: {
        title: "Range & Graph Kit",
        requirements: ["Build SegmentTreeMin, FenwickSum, and Dijkstra in one clean module."],
        criteria: "Handles disconnected nodes and 1-element arrays.",
      },
      miniProject: {
        title: "City Transit Router",
        goal: "Compute fastest routes across a multi-line weighted transit graph with edge updates.",
        deliverables: ["Path reconstruction + latency benchmark"],
      },
      assessment: {
        quiz: [
          {
            id: "cp-l3-q1",
            question: "What does `if d != dist[u]: continue` do in Dijkstra's priority queue loop?",
            options: ["Skips unreachable nodes", "Discards outdated heap entries that were superseded by a shorter path", "Handles negative cycles", "Terminates early"],
            correctIndex: 1,
            explanation: "Lazy deletion avoids O(log V) decrease-key while keeping total runtime O(E log V).",
          },
        ],
        rubric: ["O(log n) segment operations", "Clean stale-entry guard in Dijkstra"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Competitive Programming 4", author: "Steven & Felix Halim", section: "Ch. 2.4 & Ch. 4.4" },
        { title: "CP-Algorithms", author: "e-maxx-eng Contributors", section: "Segment Tree & Dijkstra" },
      ],
    }
  ),

  // ML L2 — Trees, Random Forests & Gradient Boosted Trees
  makeReadyChapter(
    "ml",
    "L2",
    2,
    "ml-l2-trees-ensembles-cv",
    "L2: Decision Trees, Random Forests & Gradient Boosting",
    "Master Gini impurity, bagging variance reduction, and sequential residual boosting with nested cross-validation.",
    35,
    ["ml-fundamentals-baselines-leakage"],
    {
      whyItExists:
        "On structured tabular data (finance, healthcare, fraud, e-commerce), tree ensembles (Random Forests and GBDT/XGBoost/LightGBM) consistently outperform raw linear models and neural networks while handling mixed feature scales cleanly.",
      prerequisitesText: ["L1 ML baselines, train/val/test splits, and decision boundaries."],
      intuitionFromZero: {
        analogy: "Random Forest = 100 independent doctors each looking at random subsets of symptoms and taking a majority vote. Gradient Boosting = a relay of specialists where each new specialist focuses ONLY on the mistakes made by the team so far!",
        mentalModel: "Bagging reduces variance (overfitting). Boosting reduces bias (underfitting).",
        tinyExample: "If true target is 10 and tree 1 predicts 7, tree 2 is trained to predict the leftover residual `+3`.",
      },
      formalFoundations: {
        definitions: [
          { term: "Gini Impurity", meaning: "`1 - sum(p_c^2)` — 0.0 when a node is 100% pure, 0.5 at 50/50 binary split." },
          { term: "OOB (Out-of-Bag)", meaning: "~36.8% of rows left out of each bootstrap draw, giving free validation." },
          { term: "GBDT Residual", meaning: "Negative gradient `y - F_{m-1}(x)` fit by the next shallow tree `h_m`." },
        ],
        invariants: ["Trees are invariant to monotonic feature scaling (no StandardScaler needed)."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "\\rho", meaning: "Correlation between two bagged trees" }],
        steps: ["Ensemble variance of B trees = rho * var + (1 - rho) * var / B.", "Sampling sqrt(d) features at each split lowers rho, shrinking ensemble variance."],
      },
      fullTheory: {
        summary: "Random Forests use deep decorrelated trees; GBDT uses shallow trees (depth 3–6) with small shrinkage `lr` (0.03–0.1) and early stopping on a validation fold.",
        variants: ["Random Forest", "ExtraTrees", "XGBoost / LightGBM / CatBoost"],
        edgeCases: ["High-cardinality categorical features can overfit greedy splits without regularization."],
        failureModes: ["Training 5000 boosting rounds with high `lr` without early stopping."],
      },
      visualLearning: {
        animationId: "gradient-descent-2d",
        staticFallback: "F_m(x) = F_{m-1}(x) + lr * h_m(x) iteratively shrinks residuals toward zero.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Gini Impurity", problem: "Node has `[0, 0, 1, 1]`.", reasoning: ["1 - (0.5^2 + 0.5^2) = 0.5."], result: "Gini = 0.5" },
        { tier: "Intermediate", title: "Best 1D Split", problem: "x=[1,2,3,4], y=[0,0,1,1].", reasoning: ["Split at t=2.5 yields two pure leaves -> Gain = 0.5."], result: "Threshold 2.5" },
        { tier: "Advanced", title: "XGBoost Leaf Weight", problem: "grads=[-2,-2], hessians=[1,1], lam=2.", reasoning: ["-G/(H+lam) = 4 / (2 + 2) = 1.0."], result: "Leaf = 1.0" },
      ],
      fromScratchCode: {
        language: "python",
        title: "From-Scratch Gini Gain & Residual Boosting",
        code: `import numpy as np

def gini(labels):
    n = len(labels)
    if n == 0: return 0.0
    counts = {}
    for y in labels: counts[y] = counts.get(y, 0) + 1
    return 1.0 - sum((c / n) ** 2 for c in counts.values())

y = np.array([1.0, 1.0, 9.0, 9.0])
F = np.full_like(y, y.mean())
for m in range(6):
    r = y - F
    h = np.array([r[:2].mean(), r[:2].mean(), r[2:].mean(), r[2:].mean()])
    F = F + 0.5 * h
print("Gini([0,1]):", gini([0, 1]), "| Boosted preds:", np.round(F, 3).tolist())`,
        lineByLine: ["`gini` measures node mixedness.", "Boosting fits weak stumps to residuals `y - F`."],
      },
      professionalCode: {
        language: "python",
        title: "Bagging Variance Reduction Check",
        code: `def ensemble_var(single_var, corr_rho, n_trees):
    return corr_rho * single_var + (1.0 - corr_rho) * single_var / n_trees

for B in [1, 10, 100]:
    print(f"B={B:3d} trees (rho=0.2) -> ensemble variance = {ensemble_var(1.0, 0.2, B):.3f}")`,
        notes: ["Notice variance hits a floor at `rho * single_var`, which is why feature subsampling matters!"],
      },
      complexityAndPerformance: {
        time: "O(B * n * d * log n) to train B trees.",
        space: "O(B * 2^depth) tree nodes.",
        stabilityAndCost: "Histogram binning (LightGBM/XGBoost `hist`) cuts split search from O(n) to O(256).",
      },
      mistakesAndDebugging: [
        { mistake: "Reading raw tree feature importance as causal proof.", fix: "Use permutation importance or SHAP on held-out validation data." },
      ],
      practiceSet: [
        {
          id: "ml-l2-p1",
          title: "Weighted Split Gini",
          difficulty: "Easy",
          prompt: "Compute `gini_gain(left, right)` = `gini(left + right) - weighted_gini(left, right)`.",
          language: "python",
          starterCode: "def gini_gain(left, right):\n    pass\n\nprint(gini_gain([0, 0], [1, 1]))",
          solutionCode: "def gini_gain(left, right):\n    def g(ls):\n        n = len(ls)\n        if not n: return 0.0\n        c = {}\n        for y in ls: c[y] = c.get(y, 0) + 1\n        return 1.0 - sum((v/n)**2 for v in c.values())\n    tot = len(left) + len(right)\n    return g(list(left)+list(right)) - (len(left)*g(left) + len(right)*g(right))/tot\n\nprint(gini_gain([0, 0], [1, 1]))",
          tests: [{ id: "t1", label: "Pure split", pythonAssert: "assert abs(gini_gain([0, 0], [1, 1]) - 0.5) < 1e-9" }],
        },
      ],
      advancedChallenge: {
        title: "Best 1D Stump Search",
        prompt: "Scan all midpoints of sorted `x` to find the threshold maximizing Gini gain.",
        guidance: "Check midpoints `0.5 * (xs[i] + xs[i+1])`.",
      },
      assignment: {
        title: "Bagging vs Boosting Comparison",
        requirements: ["Compare variance and residual error over 1..20 stages."],
        criteria: "Demonstrates early stopping benefit.",
      },
      miniProject: {
        title: "Mini GBDT Regressor",
        goal: "Train a 10-stage residual-boosting regressor with validation early stopping.",
        deliverables: ["Runnable Python trainer + MSE log"],
      },
      assessment: {
        quiz: [
          {
            id: "ml-l2-q1",
            question: "Which ensemble method primarily reduces variance via parallel decorrelated trees?",
            options: ["Gradient Boosting", "Random Forest", "Linear Regression", "AdaBoost"],
            correctIndex: 1,
            explanation: "Random Forests average deep bootstrapped trees with random feature subsets to cut variance.",
          },
        ],
        rubric: ["Explains Gini gain and bagging vs boosting"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "The Elements of Statistical Learning", author: "Hastie, Tibshirani & Friedman", section: "Ch. 9, 10, 15" },
        { title: "Hands-On Machine Learning", author: "Aurélien Géron", section: "Ch. 6–7" },
      ],
    }
  ),
];
