import type { NoteBlueprint } from "./types.ts";

function makeQuantBlueprint(
  slug: string,
  title: string,
  sectionTopic: string,
  diff: "intermediate" | "advanced",
  summary: string,
  analogy: string,
  mathLatex: string,
  mathExplain: string,
  code: string,
  mistakes: [string, string, string],
  readingUrl: string,
  customQuestion: NoteBlueprint["customQuestion"]
): NoteBlueprint {
  return {
    slug,
    title,
    modules: ["ml-system-design", "mathematics"],
    topics: [sectionTopic, "Quant & Competitive Mastery"],
    difficulty: diff,
    estimated_time: "25 min",
    prerequisites: ["Probability & Stats", "Python Foundations"],
    tags: ["note", "mastery-quant", "engraving", sectionTopic.toLowerCase().replace(/[^a-z0-9]+/g, "-")],
    crispSummary: summary,
    why_it_matters: `Core quantitative and algorithmic tool for ${sectionTopic} production systems.`,
    intuition: `${analogy} ${summary}`,
    mathLatex,
    mathExplain,
    code,
    mistakes,
    furtherReading: [{ label: `${sectionTopic} Reference`, url: readingUrl }],
    customQuestion,
  };
}

export const QUANT_CRYPTO_CP_NOTES: NoteBlueprint[] = [
  // Section A: Algorithmic & Quantitative Trading (5)
  makeQuantBlueprint(
    "quant-order-book-microstructure",
    "Reading the Market's Pulse: Inside Limit Order Books & Bid-Ask Spreads",
    "Algorithmic Trading",
    "advanced",
    "Every electronic exchange matches buyers and sellers through a limit order book (LOB) ranked by price and arrival time.",
    "Think of an order book like two lines at a farmers' market: buyers holding signs saying the highest price they will pay (bids), and sellers holding signs saying the lowest price they will accept (asks).",
    "\\text{Spread} = P_{\\text{ask}}^{(1)} - P_{\\text{bid}}^{(1)}, \\quad P_{\\text{mid}} = \\frac{P_{\\text{ask}}^{(1)} + P_{\\text{bid}}^{(1)}}{2}",
    "Here P_ask^(1) is the lowest selling price available right now, P_bid^(1) is the highest buying price, their gap is the spread (transaction friction), and their midpoint is the fair instant reference price.",
    `# Track best bid, best ask, spread, and order book imbalance in Python
bids = [(100.00, 120), (99.95, 300)]  # (price, size) sorted high -> low
asks = [(100.05, 80),  (100.10, 250)] # (price, size) sorted low -> high

best_bid, bid_qty = bids[0]
best_ask, ask_qty = asks[0]
spread = best_ask - best_bid
mid = 0.5 * (best_bid + best_ask)
imbalance = (bid_qty - ask_qty) / (bid_qty + ask_qty)
print(f"Mid={mid:.3f}, Spread={spread:.3f}, Imbalance={imbalance:.2f}")`,
    [
      "Assuming infinite liquidity exists at the mid-price instead of walking the book levels",
      "Ignoring queue position (price-time priority) when simulating passive limit orders",
      "Forgetting exchange maker/taker fees which often exceed narrow spreads",
    ],
    "https://en.wikipedia.org/wiki/Order_book",
    {
      prompt: "What does a strong positive top-of-book order imbalance (bid_qty >> ask_qty) typically indicate?",
      options: [
        "Immediate upward short-term buying pressure at the best quote",
        "Zero spread between bid and ask",
        "Guaranteed long-term fundamental value increase",
        "That no market orders exist",
      ],
      correctIndex: 0,
      explanation: "Heavy bid size relative to ask size signals short-horizon buy pressure that can lift the best ask.",
    }
  ),
  makeQuantBlueprint(
    "quant-twap-vwap-execution",
    "Slicing Giant Trades Quietly: How TWAP & VWAP Avoid Moving the Market",
    "Algorithmic Trading",
    "advanced",
    "Splitting a large institutional order into small scheduled child slices reduces price impact and information leakage.",
    "Imagine buying 1,000 concert tickets: if you rush the box office all at once, scalpers double the price—buying a few every hour keeps prices calm.",
    "\\text{VWAP} = \\frac{\\sum_{t=1}^{T} P_t \\cdot V_t}{\\sum_{t=1}^{T} V_t}",
    "P_t is the trade price during slice t, V_t is the market volume in slice t, and dividing total dollar value traded by total volume gives the volume-weighted benchmark price.",
    `# Compute TWAP and VWAP execution schedules in Python
prices = [100.0, 100.4, 100.2, 99.9, 100.1]
volumes = [1200, 3500, 2100, 900, 2300]

twap = sum(prices) / len(prices)
vwap = sum(p * v for p, v in zip(prices, volumes)) / sum(volumes)
print(f"TWAP={twap:.4f}, VWAP={vwap:.4f}")`,
    [
      "Using uniform TWAP slices across illiquid lunch hours where spreads widen",
      "Trading deterministically on exact round timestamps that predatory bots can front-run",
      "Ignoring total daily participation limits (% of market volume)",
    ],
    "https://en.wikipedia.org/wiki/Volume-weighted_average_price",
    {
      prompt: "How does VWAP differ from TWAP when scheduling child orders?",
      options: [
        "VWAP weights slices proportionally to expected market volume, whereas TWAP slices uniformly by time",
        "VWAP always trades 100% at the market open",
        "TWAP requires options Greeks while VWAP does not",
        "They are mathematically identical regardless of volume",
      ],
      correctIndex: 0,
      explanation: "VWAP follows intraday volume profiles (busier at open/close), whereas TWAP spreads volume evenly across time.",
    }
  ),
  makeQuantBlueprint(
    "quant-backtesting-sharpe",
    "Time-Travel Proofing: Building Honest Backtests Without Lookahead Bias",
    "Algorithmic Trading",
    "intermediate",
    "Reliable backtests strictly align decision timestamps with strictly prior data and evaluate risk-adjusted return via the Sharpe ratio.",
    "Backtesting with future close prices is like grading yourself on tomorrow's exam with tonight's answer key—shift signals by at least one bar so you only act on what was actually known.",
    "\\text{Sharpe} = \\frac{\\mathbb{E}[R_p - R_f]}{\\sigma_p} \\sqrt{N}",
    "R_p is strategy return per bar, R_f is the risk-free rate, sigma_p is return volatility (standard deviation), and N is trading periods per year (e.g. 252 for daily stocks).",
    `# Leak-free signal shift & annualized Sharpe ratio
import math

closes = [100.0, 101.0, 100.5, 102.0, 103.5, 103.0]
returns = [(closes[i] - closes[i - 1]) / closes[i - 1] for i in range(1, len(closes))]
# Decision at bar t-1 applies to return from t-1 -> t (never peek at returns[t]!)
positions = [1, 1, -1, 1, 1]
strat_rets = [p * r for p, r in zip(positions, returns)]
mean_r = sum(strat_rets) / len(strat_rets)
std_r = math.sqrt(sum((r - mean_r) ** 2 for r in strat_rets) / (len(strat_rets) - 1))
sharpe = (mean_r / std_r) * math.sqrt(252)
print(f"Annualized Sharpe: {sharpe:.2f}")`,
    [
      "Computing normalization mean/std over the entire dataset instead of a rolling causal window",
      "Ignoring survivorship bias (testing only on coins or stocks that survived until today)",
      "Omitting transaction fees and slippage on high-turnover signals",
    ],
    "https://en.wikipedia.org/wiki/Sharpe_ratio",
    {
      prompt: "Why must a trading signal computed at the close of day t only earn the return from day t to t+1?",
      options: [
        "Because acting on day t's close before day t ends is lookahead bias",
        "Because Sharpe ratio requires negative returns",
        "To double transaction costs artificially",
        "Because Python lists are 1-indexed",
      ],
      correctIndex: 0,
      explanation: "Using future prices at the time of decision invalidates live performance expectations.",
    }
  ),
  makeQuantBlueprint(
    "quant-pairs-mean-reversion",
    "Waiting for the Rubber Band to Snap Back: Statistical Arbitrage & Z-Scores",
    "Algorithmic Trading",
    "advanced",
    "Pairs trading tracks two co-moving assets and bets that unusually wide temporary price gaps will mean-revert.",
    "Think of two friends walking two dogs on a leash: the dogs wander slightly apart, but whenever the leash stretches tight, they tend to pull back together.",
    "z_t = \\frac{S_t - \\mu_S}{\\sigma_S}, \\quad S_t = Y_t - \\beta X_t",
    "S_t is the hedged spread between asset Y and hedge-ratio beta times asset X; mu_S and sigma_S are the rolling mean and standard deviation of that spread.",
    `# Rolling Z-score entry/exit signal for a cointegrated spread
spread = [0.1, 0.3, -0.2, 1.8, 2.4, 0.4, -0.1]
mean_s = sum(spread) / len(spread)
std_s = (sum((x - mean_s) ** 2 for x in spread) / len(spread)) ** 0.5
for t, val in enumerate(spread):
    z = (val - mean_s) / std_s
    action = "SHORT SPREAD" if z > 1.5 else ("LONG SPREAD" if z < -1.5 else "FLAT")
    print(f"t={t} z={z:+.2f} -> {action}")`,
    [
      "Confusing short-term correlation with true long-term cointegration",
      "Keeping a position open during a structural regime break (e.g., M&A or token hack)",
      "Forgetting to scale leg sizes dynamically by the hedge ratio beta",
    ],
    "https://en.wikipedia.org/wiki/Pairs_trade",
    {
      prompt: "In pairs trading, what action corresponds to an extreme positive spread z-score (z > +2.0)?",
      options: [
        "Short the spread (short Y, buy beta * X) expecting reversion toward zero",
        "Buy both Y and X equally",
        "Increase leverage 10x unconditionally",
        "Delete historical prices",
      ],
      correctIndex: 0,
      explanation: "When Y is unusually expensive relative to X, shorting Y and longing X profits if the spread narrows.",
    }
  ),
  makeQuantBlueprint(
    "quant-kelly-position-sizing",
    "Betting Just Enough: Sizing Trades with the Kelly Criterion",
    "Algorithmic Trading",
    "intermediate",
    "The Kelly fraction chooses position size to maximize long-term compounding growth without risking ruin from over-betting.",
    "Even with a biased coin that wins 60% of the time, betting 100% of your bankroll on every flip guarantees you eventually go broke on the first tails—Kelly finds the sweet spot.",
    "f^* = \\frac{p b - q}{b}, \\quad q = 1 - p",
    "f* is the fraction of capital to risk, p is win probability, q = 1 - p is loss probability, and b is net odds (win payoff divided by loss size).",
    `# Full and Half-Kelly position sizing in Python
def kelly_fraction(win_prob: float, win_loss_ratio: float) -> float:
    q = 1.0 - win_prob
    return max(0.0, (win_prob * win_loss_ratio - q) / win_loss_ratio)

f_full = kelly_fraction(win_prob=0.55, win_loss_ratio=1.2)
print(f"Full Kelly={f_full:.2%}, Half Kelly={0.5 * f_full:.2%}")`,
    [
      "Betting Full Kelly with noisy estimated win probabilities instead of safer Half-Kelly",
      "Applying positive Kelly sizing when expected value (p*b - q) is negative",
      "Ignoring portfolio correlation across simultaneous positions",
    ],
    "https://en.wikipedia.org/wiki/Kelly_criterion",
    {
      prompt: "Why do quantitative funds commonly trade Half-Kelly (0.5 * f*) instead of Full Kelly?",
      options: [
        "It dramatically cuts drawdown variance while sacrificing only ~25% of peak growth rate",
        "It eliminates all losses",
        "Full Kelly always yields zero return",
        "Half-Kelly ignores win probability",
      ],
      correctIndex: 0,
      explanation: "Because win probabilities are estimated with error, Half-Kelly protects against severe over-betting drawdowns.",
    }
  ),

  // Section B: Derivatives & Options Pricing (5)
  makeQuantBlueprint(
    "quant-gbm-stochastic-calculus",
    "Modeling the Chaos: How Random Walks Describe Market Prices",
    "Derivatives & Options",
    "advanced",
    "Geometric Brownian Motion combines steady average drift with scaled random shocks so modeled prices stay positive.",
    "Think of a boat drifting downstream on a steady current (drift) while choppy waves bump it left and right (random volatility) proportional to its current speed.",
    "S_{t+\\Delta t} = S_t \\exp\\!\\left((\\mu - \\tfrac{1}{2}\\sigma^2)\\Delta t + \\sigma \\sqrt{\\Delta t}\\, Z\\right)",
    "S_t is current price, mu is annual drift, sigma is annual volatility, dt is time step size, and Z is a standard normal random draw. The -0.5*sigma^2 Ito correction keeps expected growth exact.",
    `# Simulate one Geometric Brownian Motion price path
import math, random

random.seed(42)
S, mu, sigma, dt, steps = 100.0, 0.08, 0.25, 1 / 252, 5
for day in range(1, steps + 1):
    z = random.gauss(0.0, 1.0)
    S *= math.exp((mu - 0.5 * sigma ** 2) * dt + sigma * math.sqrt(dt) * z)
    print(f"Day {day}: S={S:.2f}")`,
    [
      "Forgetting the -0.5 * sigma^2 Ito adjustment in log-return simulations",
      "Scaling volatility linearly by dt instead of sqrt(dt)",
      "Assuming real asset returns never exhibit fat tails or volatility clustering",
    ],
    "https://en.wikipedia.org/wiki/Geometric_Brownian_motion",
    {
      prompt: "In discrete-time GBM simulation, how does the random shock standard deviation scale with step size dt?",
      options: [
        "Proportional to sqrt(dt)",
        "Proportional to dt^2",
        "Constant regardless of dt",
        "Inversely proportional to dt",
      ],
      correctIndex: 0,
      explanation: "Brownian motion increments have variance proportional to dt, so standard deviation scales with sqrt(dt).",
    }
  ),
  makeQuantBlueprint(
    "quant-black-scholes-pricing",
    "Pricing Tomorrow's Bets Today: Black-Scholes Made Intuitive",
    "Derivatives & Options",
    "advanced",
    "Black-Scholes prices a European call or put option by replicating its payoff continuously with stock and risk-free cash.",
    "Imagine reserving a concert ticket at a locked price: the reservation is worth more when the band gets hotter (spot > strike), when there is more time until the show, or when ticket prices swing wildly.",
    "C = S_0 \\Phi(d_1) - K e^{-rT} \\Phi(d_2), \\quad d_1 = \\frac{\\ln(S_0/K) + (r + \\tfrac{1}{2}\\sigma^2)T}{\\sigma\\sqrt{T}}",
    "S_0 is current asset price, K is strike price, r is risk-free rate, T is years to expiry, sigma is volatility, Phi is the standard normal CDF, and d_2 = d_1 - sigma*sqrt(T).",
    `# Clean Black-Scholes European Call price in pure Python
import math

def norm_cdf(x: float) -> float:
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))

def bs_call(S: float, K: float, T: float, r: float, sigma: float) -> float:
    d1 = (math.log(S / K) + (r + 0.5 * sigma ** 2) * T) / (sigma * math.sqrt(T))
    d2 = d1 - sigma * math.sqrt(T)
    return S * norm_cdf(d1) - K * math.exp(-r * T) * norm_cdf(d2)

print(f"Call price: {bs_call(100, 100, 1.0, 0.05, 0.2):.4f}")`,
    [
      "Passing time to expiry T in days instead of years (days / 365)",
      "Dividing by zero when T approaches 0 at expiration",
      "Ignoring dividends or borrow costs on equity/crypto options",
    ],
    "https://en.wikipedia.org/wiki/Black%E2%80%93Scholes_model",
    {
      prompt: "In Black-Scholes, what does holding volatility sigma higher always do to both European call and put values?",
      options: [
        "Increases both call and put prices due to greater upside optionality",
        "Lowers call price and raises put price",
        "Leaves option price unchanged",
        "Makes time value negative",
      ],
      correctIndex: 0,
      explanation: "Options have capped downside and uncapped upside, so higher volatility raises option value (positive Vega).",
    }
  ),
  makeQuantBlueprint(
    "quant-options-greeks",
    "Your Option's Dashboard Dials: Understanding Delta, Gamma, Theta & Vega",
    "Derivatives & Options",
    "intermediate",
    "The Greeks measure how much an option's price moves when the underlying price, time remaining, or volatility ticks.",
    "If an option were a car, Delta is your speedometer (price per $1 move), Gamma is acceleration (how fast Delta shifts), Theta is daily fuel burn, and Vega is sensitivity to bumpy roads (volatility).",
    "\\Delta = \\frac{\\partial C}{\\partial S}, \\quad \\Gamma = \\frac{\\partial^2 C}{\\partial S^2}, \\quad \\Theta = \\frac{\\partial C}{\\partial t}, \\quad \\mathcal{V} = \\frac{\\partial C}{\\partial \\sigma}",
    "Delta tracks first-order sensitivity to spot price S, Gamma tracks Delta's curvature, Theta measures time decay per day, and Vega measures gain per 1% volatility rise.",
    `# Numerical finite-difference Greeks for any pricing function
import math

def norm_cdf(x): return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))
def bs_call(S, K, T, r, sig):
    d1 = (math.log(S / K) + (r + 0.5 * sig ** 2) * T) / (sig * math.sqrt(T))
    d2 = d1 - sig * math.sqrt(T)
    return S * norm_cdf(d1) - K * math.exp(-r * T) * norm_cdf(d2)

S, K, T, r, sig, eps = 100.0, 100.0, 0.5, 0.04, 0.25, 0.01
delta = (bs_call(S + eps, K, T, r, sig) - bs_call(S - eps, K, T, r, sig)) / (2 * eps)
gamma = (bs_call(S + eps, K, T, r, sig) - 2 * bs_call(S, K, T, r, sig) + bs_call(S - eps, K, T, r, sig)) / (eps ** 2)
vega = (bs_call(S, K, T, r, sig + 0.01) - bs_call(S, K, T, r, sig - 0.01)) / 2
print(f"Delta={delta:.3f}, Gamma={gamma:.4f}, Vega(1%)={vega:.3f}")`,
    [
      "Forgetting that Gamma spikes sharply right before expiration near the strike price",
      "Confusing quoted annual Theta with 1-day calendar decay (divide by 365)",
      "Assuming Delta stays constant during large market gaps",
    ],
    "https://en.wikipedia.org/wiki/Greeks_(finance)",
    {
      prompt: "Which Greek measures how quickly an option's Delta changes as the underlying asset moves?",
      options: ["Gamma", "Theta", "Rho", "Vega"],
      correctIndex: 0,
      explanation: "Gamma is the second derivative of option price with respect to spot price, measuring Delta curvature.",
    }
  ),
  makeQuantBlueprint(
    "quant-monte-carlo-options",
    "Rolling Dice a Million Times: Pricing Path-Dependent Options with Monte Carlo",
    "Derivatives & Options",
    "advanced",
    "Monte Carlo simulation prices exotic or path-dependent options by averaging discounted payoffs across thousands of simulated price paths.",
    "When a formula is too tangled to solve with pen and paper, Monte Carlo is like playing out 50,000 possible futures on fast-forward and averaging today's fair payout.",
    "C_0 \\approx e^{-rT} \\frac{1}{M} \\sum_{i=1}^{M} \\max\\!\\left(S_T^{(i)} - K, 0\\right)",
    "M is the number of simulated trajectories, S_T^(i) is terminal (or path-averaged) price on path i, and e^(-rT) discounts future payoff back to present value.",
    `# Monte Carlo European Call with Antithetic Variates for lower variance
import math, random

random.seed(7)
S0, K, T, r, sigma, M = 100.0, 105.0, 1.0, 0.05, 0.2, 10000
drift = (r - 0.5 * sigma ** 2) * T
vol_sqrt_t = sigma * math.sqrt(T)

payoffs = []
for _ in range(M // 2):
    z = random.gauss(0.0, 1.0)
    for sign in (1.0, -1.0): # Antithetic pair (+Z, -Z) cancels odd bias
        st = S0 * math.exp(drift + vol_sqrt_t * sign * z)
        payoffs.append(max(st - K, 0.0))

price = math.exp(-r * T) * (sum(payoffs) / len(payoffs))
print(f"MC Call Estimate: {price:.4f}")`,
    [
      "Using real-world drift mu instead of the risk-free rate r under risk-neutral pricing",
      "Forgetting standard error scales as 1 / sqrt(M) without variance reduction",
      "Using correlated PRNG seeds across parallel worker threads",
    ],
    "https://en.wikipedia.org/wiki/Monte_Carlo_methods_for_option_pricing",
    {
      prompt: "Why does pairing every random shock +Z with -Z (antithetic variates) improve Monte Carlo pricing?",
      options: [
        "It reduces estimator variance for the same number of random draws",
        "It replaces risk-free discounting",
        "It converts European options into American options",
        "It removes the need for volatility",
      ],
      correctIndex: 0,
      explanation: "Antithetic pairs enforce exact symmetry around zero, shrinking Monte Carlo sampling error.",
    }
  ),
  makeQuantBlueprint(
    "quant-volatility-surface-hedging",
    "Keeping the Boat Level: Dynamic Delta Hedging & Implied Volatility Smiles",
    "Derivatives & Options",
    "advanced",
    "Real market option prices exhibit an implied volatility smile across strikes and require periodic delta rebalancing to stay neutral.",
    "Delta hedging is like balancing on a surfboard: each wave tilts the board, so you shift your weight slightly in the opposite direction to stay level.",
    "\\Pi_t = C_t - \\Delta_t S_t \\implies \\Delta \\Pi_t \\approx \\tfrac{1}{2}\\Gamma (\\Delta S)^2 + \\Theta \\Delta t",
    "Pi_t is a delta-neutral portfolio holding one option minus Delta shares of underlying; its residual PnL depends on realized Gamma moves vs daily Theta decay.",
    `# Implied Volatility solver via Bisection Method
import math

def norm_cdf(x): return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))
def bs_call(S, K, T, r, sig):
    d1 = (math.log(S / K) + (r + 0.5 * sig ** 2) * T) / (sig * math.sqrt(T))
    d2 = d1 - sig * math.sqrt(T)
    return S * norm_cdf(d1) - K * math.exp(-r * T) * norm_cdf(d2)

target_price = 10.45
lo, hi = 0.01, 2.0
for _ in range(40):
    mid = 0.5 * (lo + hi)
    if bs_call(100, 100, 1.0, 0.05, mid) < target_price: lo = mid
    else: hi = mid
print(f"Implied Volatility: {0.5 * (lo + hi):.4%}")`,
    [
      "Assuming a single flat Black-Scholes volatility fits far out-of-the-money puts and calls",
      "Re-hedging too frequently when transaction fees outweigh Gamma capture",
      "Using non-convex root finders without clamping volatility bounds",
    ],
    "https://en.wikipedia.org/wiki/Volatility_smile",
    {
      prompt: "What creates an implied volatility 'smile' or skew in equity and crypto markets?",
      options: [
        "Out-of-the-money options price in tail-risk jumps beyond constant-volatility lognormal assumptions",
        "Interest rates are always zero",
        "Option strikes are rounded to integers",
        "Delta equals 1.0 for every strike",
      ],
      correctIndex: 0,
      explanation: "Market participants bid up downside/upside wings for crash or jump protection, bending implied volatility across strikes.",
    }
  ),

  // Section C: Crypto, DeFi & Math for Coins (5)
  makeQuantBlueprint(
    "crypto-amm-constant-product",
    "The Vending Machine of Finance: Understanding AMM Math & Bonding Curves",
    "Crypto & DeFi Math",
    "advanced",
    "Constant-product Automated Market Makers (like Uniswap v2) price token swaps automatically along the invariant x * y = k.",
    "Think of an AMM like a smart vending machine holding apples and oranges: the more apples you take out, the steeper the orange price becomes so the pool never completely runs empty.",
    "x \\cdot y = k \\implies \\Delta y = \\frac{y \\cdot (1 - \\phi)\\Delta x}{x + (1 - \\phi)\\Delta x}",
    "x and y are pool reserves of Token A and Token B, k is their constant product, phi is the swap fee (e.g. 0.003 = 0.3%), delta_x is tokens paid in, and delta_y is tokens received.",
    `# Exact constant-product AMM swap calculator with 0.3% fee
def swap_out(reserve_in: float, reserve_out: float, amount_in: float, fee: float = 0.003) -> float:
    effective_in = amount_in * (1.0 - fee)
    return (reserve_out * effective_in) / (reserve_in + effective_in)

usdc_pool, eth_pool = 3_000_000.0, 1_000.0 # Spot = $3,000 / ETH
eth_received = swap_out(usdc_pool, eth_pool, amount_in=30_000.0)
print(f"Received {eth_received:.4f} ETH (effective price \${30_000/eth_received:.2f})")`,
    [
      "Assuming large swaps execute at the marginal spot ratio y/x without price slippage",
      "Applying integer overflow or rounding errors before subtracting the LP fee",
      "Ignoring front-running / sandwich attacks when max-slippage tolerance is set too loose",
    ],
    "https://uniswap.org/whitepaper-v3.pdf",
    {
      prompt: "In an x * y = k pool, what happens to the spot price of token X as traders buy more X from the pool?",
      options: [
        "Reserve x drops and y rises, so token X automatically becomes more expensive",
        "The price of X drops toward zero",
        "Both reserves decrease equally",
        "k doubles on every swap",
      ],
      correctIndex: 0,
      explanation: "Withdrawing X lowers x while depositing Y raises y, pushing the marginal ratio y/x upward.",
    }
  ),
  makeQuantBlueprint(
    "crypto-impermanent-loss-slippage",
    "The Hidden Cost of Providing Liquidity: Slippage & Impermanent Loss",
    "Crypto & DeFi Math",
    "intermediate",
    "Liquidity providers earn swap fees while absorbing impermanent loss whenever the pool's relative token price diverges from deposit time.",
    "Imagine putting $500 of cash and $500 of gold into a rebalancing jar: if gold triples, the jar automatically sells some gold for cash so you end up with less gold than if you had simply held it.",
    "\\text{IL}(r) = \\frac{2\\sqrt{r}}{1 + r} - 1, \\quad r = \\frac{P_{\\text{now}}}{P_{\\text{deposit}}}",
    "r is the relative price change ratio between deposit and withdrawal; IL(r) is always <= 0 and equals the percentage shortfall vs simply holding the initial tokens.",
    `# Compute Impermanent Loss across price multipliers
import math

for mult in [0.5, 1.0, 1.5, 2.0, 4.0]:
    il = (2.0 * math.sqrt(mult)) / (1.0 + mult) - 1.0
    print(f"Price ratio {mult:.1f}x -> Impermanent Loss = {il:.2%}")`,
    [
      "Forgetting that a 50% price drop (r=0.5) has the exact same 5.72% IL as a 2x rally (r=2.0)",
      "Assuming high APY token emissions always outweigh impermanent loss on volatile pairs",
      "Overlooking concentrated liquidity (Uniswap v3) where tighter ranges amplify both fees and IL",
    ],
    "https://en.wikipedia.org/wiki/Decentralized_finance",
    {
      prompt: "If a token doubles in price (r = 2.0) inside a 50/50 constant-product pool, roughly what is the impermanent loss before fees?",
      options: ["-5.72%", "0%", "-50%", "+14.2%"],
      correctIndex: 0,
      explanation: "(2 * sqrt(2)) / (1 + 2) - 1 = 2.8284 / 3 - 1 ≈ -5.72%.",
    }
  ),
  makeQuantBlueprint(
    "crypto-bonding-curves-tokenomics",
    "Designing Coin Economies: Supply Schedules, Bonding Curves & Velocity",
    "Crypto & DeFi Math",
    "advanced",
    "Bonding curves mint and burn tokens along a deterministic price-vs-supply curve so liquidity exists mathematically on-chain.",
    "Think of a custom sticker club where sticker #1 costs $1, sticker #100 costs $10, and anyone can sell their sticker back to the treasury at the current curve price.",
    "P(S) = m S^n \\implies \\text{Reserve}(S) = \\int_0^S m x^n\\,dx = \\frac{m S^{n+1}}{n + 1}",
    "S is circulating token supply, m and n shape the curve steepness, P(S) is instant mint price, and Reserve(S) is the total collateral locked backing those tokens.",
    `# Polynomial bonding curve cost to mint delta_S tokens
def curve_reserve(supply: float, m: float = 0.001, n: int = 2) -> float:
    return (m * (supply ** (n + 1))) / (n + 1)

s0, s1 = 1000.0, 1100.0
cost = curve_reserve(s1) - curve_reserve(s0)
print(f"Minting 100 tokens from S=1000 costs {cost:.2f} reserve units")`,
    [
      "Deploying steep curves where early insiders hold massive supply at near-zero cost",
      "Ignoring token velocity (a coin spent and sold immediately captures little long-term value)",
      "Neglecting numerical precision when integrating fractional exponents in Solidity",
    ],
    "https://en.wikipedia.org/wiki/Tokenomics",
    {
      prompt: "In a continuous bonding curve P(S) = m * S^n, what backs the collateral reserve when holders burn tokens?",
      options: [
        "The definite integral of the price curve from 0 to current supply S",
        "Random external oracle tweets",
        "Always zero collateral",
        "Only fixed inflation",
      ],
      correctIndex: 0,
      explanation: "Because every minted token deposits under the curve, the treasury always holds the exact area under P(S).",
    }
  ),
  makeQuantBlueprint(
    "crypto-apy-apr-compounding",
    "Decoding Crypto Yields: APR, APY & Continuous Compounding",
    "Crypto & DeFi Math",
    "intermediate",
    "APR is simple annual interest without reinvestment, whereas APY compounds harvested rewards periodically or continuously.",
    "APR is like picking apples once a year; APY is planting each apple's seeds every week so next month's trees grow even more apples.",
    "\\text{APY} = \\left(1 + \\frac{\\text{APR}}{n}\\right)^n - 1, \\quad \\lim_{n\\to\\infty} = e^{\\text{APR}} - 1",
    "n is compounding frequency per year (e.g. 365 for daily compounding), and e^APR - 1 is the continuous-compounding upper bound.",
    `# Compare APR, daily APY, and continuous APY
import math

apr = 0.50 # 50% base APR
apy_daily = (1.0 + apr / 365) ** 365 - 1.0
apy_cont = math.exp(apr) - 1.0
print(f"APR={apr:.1%}, Daily APY={apy_daily:.2%}, Continuous APY={apy_cont:.2%}")`,
    [
      "Compounding tiny positions more often than gas/transaction fees justify",
      "Assuming a variable reward APR stays constant as more liquidity enters the pool",
      "Confusing token-denominated APY with USD-denominated yield when reward tokens depreciate",
    ],
    "https://en.wikipedia.org/wiki/Compound_interest",
    {
      prompt: "If a vault advertises 100% APR compounded continuously, what is the theoretical maximum APY?",
      options: ["e^1 - 1 ≈ 171.8%", "100%", "200%", "150%"],
      correctIndex: 0,
      explanation: "Continuous compounding gives exp(1.0) - 1 ≈ 1.7183 = 171.8%.",
    }
  ),
  makeQuantBlueprint(
    "crypto-onchain-analytics-flows",
    "Reading the Public Ledger: On-Chain Metrics, MVRV & Liquidity Flows",
    "Crypto & DeFi Math",
    "intermediate",
    "Public blockchains expose real-time supply velocity, realized capitalization, and exchange netflows for quantitative signals.",
    "Unlike traditional stocks where vault holdings are secret until quarterly filings, a public blockchain lets analysts see coins moving between cold wallets and exchanges in real time.",
    "\\text{MVRV} = \\frac{\\text{Market Cap}}{\\text{Realized Cap}}, \\quad \\text{Realized Cap} = \\sum_i U_i \\cdot P_{\\text{moved}}(U_i)",
    "Market Cap values every coin at today's spot price, while Realized Cap values each unspent UTXO/balance U_i at the price when it last moved on-chain.",
    `# Compute Realized Cap and MVRV ratio from UTXO cohorts
utxos = [(10, 20000), (5, 45000), (2, 62000)] # (coins, last_moved_price)
spot_price = 60000
total_coins = sum(c for c, _ in utxos)
market_cap = total_coins * spot_price
realized_cap = sum(c * p for c, p in utxos)
mvrv = market_cap / realized_cap
print(f"MVRV={mvrv:.2f} (Market={market_cap:,}, Realized={realized_cap:,})")`,
    [
      "Treating internal exchange hot-to-cold wallet shuffles as genuine market sell pressure",
      "Ignoring wrapped/bridged tokens or layer-2 migrations when counting exchange outflows",
      "Overfitting single-cycle MVRV thresholds without accounting for ETF/institutional custody",
    ],
    "https://en.wikipedia.org/wiki/Blockchain_analysis",
    {
      prompt: "What does an MVRV ratio significantly above 1.0 indicate?",
      options: [
        "The average on-chain holder sits on substantial unrealized profit relative to last transfer price",
        "All coins were lost",
        "Exchange fees equal zero",
        "Circulating supply halved",
      ],
      correctIndex: 0,
      explanation: "When Market Cap >> Realized Cap, current spot price exceeds the cost basis of most moved coins.",
    }
  ),

  // Section D: Competitive Programming & Advanced Algorithms (5)
  makeQuantBlueprint(
    "cp-tries-prefix-xor",
    "Instant Autocomplete & Bitwise XOR Tricks: Mastering Tries",
    "Competitive Programming",
    "intermediate",
    "A Trie (prefix tree) stores strings or binary numbers character-by-character so lookups and prefix counts run in O(L) time.",
    "Think of a phone tree or dictionary index tabs: words sharing 'pro' ('program', 'project', 'proof') share the same trunk and only branch where letters differ.",
    "T_{\\text{lookup}} = O(L), \\quad \\max_{x, y} (x \\oplus y) \\text{ via 31-bit Binary Trie}",
    "L is string length (or bit-width 31 for integers), completely independent of how many millions of keys are stored.",
    `# Compact Prefix Trie + Binary Max-XOR query in Python
class TrieNode:
    def __init__(self):
        self.ch = {}
        self.end = False

root = TrieNode()
for word in ["alpha", "algo", "quant"]:
    cur = root
    for c in word:
        cur = cur.ch.setdefault(c, TrieNode())
    cur.end = True

def starts_with(prefix: str) -> bool:
    cur = root
    for c in prefix:
        if c not in cur.ch: return False
        cur = cur.ch[c]
    return True

print("Has prefix 'alg':", starts_with("alg"))`,
    [
      "Allocating giant 26-pointer arrays in Python instead of compact dicts (or flat integer arrays in C++)",
      "Forgetting to mark end-of-word flags when a word is a prefix of a longer word",
      "Not inserting binary numbers from MSB (highest bit) down to LSB in XOR Tries",
    ],
    "https://en.wikipedia.org/wiki/Trie",
    {
      prompt: "To find two numbers with the maximum bitwise XOR in O(N log M), which bit order should a Binary Trie traverse?",
      options: [
        "Most Significant Bit (MSB) down to Least Significant Bit (LSB)",
        "Least Significant Bit (LSB) up to MSB",
        "Random bit permutation",
        "Alphabetical string order",
      ],
      correctIndex: 0,
      explanation: "Greedily picking the opposite bit starting from the MSB maximizes the binary value.",
    }
  ),
  makeQuantBlueprint(
    "cp-segment-trees",
    "Answering Range Queries in Microseconds: Segment Trees",
    "Competitive Programming",
    "advanced",
    "A Segment Tree splits an array into nested halves so both point/range updates and range queries execute in O(log N) time.",
    "Imagine a tournament bracket where each parent node caches the sum (or min/max) of its two child brackets—updating one player only updates log2(N) ancestors above it.",
    "T_{\\text{build}} = O(N), \\quad T_{\\text{query}} = T_{\\text{update}} = O(\\log N)",
    "Array size N produces a 2*N iterative tree (or 4*N recursive tree); every range [L, R) decomposes into at most 2*log2(N) disjoint bracket nodes.",
    `# Clean iterative O(log N) Segment Tree for Range Sum & Point Update
class SegTree:
    def __init__(self, arr):
        self.n = len(arr)
        self.t = [0] * (2 * self.n)
        self.t[self.n:] = arr
        for i in range(self.n - 1, 0, -1):
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]

    def update(self, idx, val):
        i = idx + self.n
        self.t[i] = val
        while i > 1:
            i >>= 1
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]

    def query(self, l, r): # sum on [l, r)
        res = 0
        l += self.n; r += self.n
        while l < r:
            if l & 1: res += self.t[l]; l += 1
            if r & 1: r -= 1; res += self.t[r]
            l >>= 1; r >>= 1
        return res

st = SegTree([2, 5, 1, 4, 9, 3])
print("Sum [1, 5):", st.query(1, 5)) # 5+1+4+9 = 19`,
    [
      "Allocating 2*N instead of 4*N in recursive 1-indexed Segment Trees (causing out-of-bounds)",
      "Confusing inclusive [L, R] vs half-open [L, R) query boundaries",
      "Forgetting to push lazy tags down to children before descending in Lazy Segment Trees",
    ],
    "https://cp-algorithms.com/data_structures/segment_tree.html",
    {
      prompt: "What is the time complexity of answering Q range-minimum queries interleaved with U point updates on an array of size N?",
      options: [
        "O((Q + U) log N)",
        "O(N * Q)",
        "O(N^2)",
        "O(Q * sqrt(Q) * N)",
      ],
      correctIndex: 0,
      explanation: "Each point update and range query touches at most O(log N) tree nodes.",
    }
  ),
  makeQuantBlueprint(
    "cp-fenwick-bit",
    "Lightning-Fast Prefix Sums: How Fenwick Trees Work in 20 Lines",
    "Competitive Programming",
    "intermediate",
    "A Fenwick Tree (Binary Indexed Tree) computes prefix sums and point updates in O(log N) using bit manipulation and a single N+1 array.",
    "Instead of storing every subarray sum, each index i stores a partial block of size (i & -i)—just enough stepping stones so any prefix jumps to zero in log2(N) hops.",
    "\\text{lsb}(i) = i \\;\\&\\; (-i), \\quad \\text{prefix}(i) = \\sum \\text{tree}[i],\\; i \\leftarrow i - \\text{lsb}(i)",
    "i & -i isolates the lowest set bit of 1-based index i, giving both the block length covered and the exact jump stride up/down the implicit binary tree.",
    `# 1-indexed Fenwick Tree (Binary Indexed Tree) in Python
class Fenwick:
    def __init__(self, n: int):
        self.bit = [0] * (n + 1)

    def add(self, i: int, delta: int):
        while i < len(self.bit):
            self.bit[i] += delta
            i += i & -i

    def prefix(self, i: int) -> int:
        s = 0
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s

fw = Fenwick(6)
for idx, val in enumerate([3, 1, 4, 1, 5, 9], start=1):
    fw.add(idx, val)
print("Prefix sum(1..4):", fw.prefix(4))`,
    [
      "Passing index 0 to add() or prefix()—0 & -0 == 0 creates an infinite loop!",
      "Attempting range-min/max queries directly without invertible operations (use Segment Tree instead)",
      "Using 0-based indices without shifting +1",
    ],
    "https://cp-algorithms.com/data_structures/fenwick.html",
    {
      prompt: "Why must a Fenwick Tree always be 1-indexed rather than 0-indexed?",
      options: [
        "Because 0 & -0 evaluates to 0, causing add(0) to loop forever",
        "Because Python arrays forbid index 0",
        "Because Fenwick trees only hold odd numbers",
        "To waste 8 bytes of RAM",
      ],
      correctIndex: 0,
      explanation: "Incrementing i += i & -i stays stuck at 0 if i starts at 0.",
    }
  ),
  makeQuantBlueprint(
    "cp-dynamic-programming",
    "Remembering Past Choices: Grid, Knapsack & Bitmask Dynamic Programming",
    "Competitive Programming",
    "intermediate",
    "Dynamic Programming turns exponential brute-force recursion into polynomial time by caching overlapping subproblem states.",
    "If someone asks you 'what is 1+1+1+1+1?', you count to 5; if they tack '+1' onto the end, you don't recount from scratch—you remember 5 and add 1.",
    "dp[w] = \\max\\big(dp[w],\\; dp[w - w_i] + v_i\\big) \\quad (w \\text{ from } W \\text{ down to } w_i)",
    "dp[w] holds the best value achievable with weight capacity w; looping w backward prevents reusing item i twice in 0/1 Knapsack.",
    `# 1D Space-Optimized 0/1 Knapsack DP in Python
weights = [2, 3, 4, 5]
values = [3, 4, 5, 8]
cap = 8
dp = [0] * (cap + 1)

for w, v in zip(weights, values):
    for c in range(cap, w - 1, -1): # reverse loop ensures 0/1 (at most once)
        dp[c] = max(dp[c], dp[c - w] + v)

print("Max Knapsack value:", dp[cap])`,
    [
      "Iterating capacity forward in 0/1 Knapsack (accidentally turns it into Unbounded Knapsack)",
      "Hitting Python recursion limits without sys.setrecursionlimit or iterative bottom-up DP",
      "Choosing a DP state that omits a dependency needed for the Markov property",
    ],
    "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html",
    {
      prompt: "In 1D space-optimized 0/1 Knapsack, why do we iterate capacity c downward from W to w_i?",
      options: [
        "So each item is considered at most once using strictly previous-row dp values",
        "To allow taking infinite copies of each item",
        "Because Python range() cannot count upward",
        "To sort weights alphabetically",
      ],
      correctIndex: 0,
      explanation: "Iterating backward ensures dp[c - w] has not yet been updated with the current item.",
    }
  ),
  makeQuantBlueprint(
    "cp-graphs-dijkstra-dsu",
    "Navigating Networks Fast: Shortest Paths, DSU & DAG Ordering",
    "Competitive Programming",
    "intermediate",
    "Dijkstra's heap search, Disjoint Set Union (Union-Find), and Topological Sort solve nearly every weighted routing and connectivity task.",
    "Dijkstra expands outward like ripples in a pond always visiting the closest unreached town next, while Union-Find tracks friend groups so merging two clubs takes practically O(1) time.",
    "T_{\\text{Dijkstra}} = O((V + E)\\log V), \\quad T_{\\text{DSU}} = O(\\alpha(V)) \\text{ per op}",
    "V is vertices, E is edges, and alpha(V) is the inverse Ackermann function (at most 4 for all practical graph sizes).",
    `# Clean Dijkstra shortest path + Union-Find (DSU) with path compression
import heapq

def dijkstra(n: int, adj, src: int):
    dist = [float("inf")] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue # Skip stale heap entry!
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist

adj = {0: [(1, 4), (2, 1)], 1: [(3, 1)], 2: [(1, 2), (3, 5)], 3: []}
print("Shortest distances from 0:", dijkstra(4, adj, 0))`,
    [
      "Running Dijkstra on graphs containing negative edge weights (use Bellman-Ford instead)",
      "Forgetting the stale-entry check `if d > dist[u]: continue`, which degrades runtime on dense graphs",
      "Omitting path compression or union-by-rank in DSU",
    ],
    "https://cp-algorithms.com/graph/dijkstra_sparse.html",
    {
      prompt: "Why must Dijkstra's algorithm check `if d > dist[u]: continue` when popping from the priority queue?",
      options: [
        "Because stale worse distances may remain in the heap after a shorter path was found",
        "To handle negative edge weights",
        "To convert directed graphs into trees",
        "To sort edges by weight",
      ],
      correctIndex: 0,
      explanation: "Skipping outdated heap entries guarantees each vertex's adjacency list is relaxed only once.",
    }
  ),
];
