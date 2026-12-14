"""Complete 1-to-1 (>8s each) 3b1b/manim (ManimGL v1.7.2) scenes for every remaining
CP Module (02,03,04,05,07,08,09,12,14,15,20) and Quant Module (01,03,04,05,10,11,15,18,21,22).
"""
from manimlib import *
import numpy as np


class ModuleSceneBase(Scene):
    def setup(self):
        self.camera.background_rgba = [0.047, 0.039, 0.031, 1.0]

    def banner(self, title_str: str, sub_str: str):
        t = Text(title_str, font_size=28, color="#c9a24d").to_edge(UP, buff=0.32)
        s = Text(sub_str, font_size=17, color="#b5aa97").next_to(t, DOWN, buff=0.12)
        self.play(Write(t), FadeIn(s), run_time=1.2)

    def takeaway(self, msg: str):
        box = RoundedRectangle(width=10.8, height=0.68, corner_radius=0.12, color="#6fa68e", fill_color="#0e1411", fill_opacity=0.92).to_edge(DOWN, buff=0.28)
        txt = Text(msg, font_size=18, color="#f2eadc").move_to(box.get_center())
        self.play(FadeIn(box), Write(txt), run_time=1.1)
        self.wait(1.6)


class CP02STLComplexityScene(ModuleSceneBase):
    def construct(self):
        self.banner("STL Containers & Asymptotic Growth", "O(1) < O(log n) < O(n) < O(n log n) < O(n^2) at N = 10^5 constraints")
        axes = Axes((0, 8, 2), (0, 8, 2), width=8.2, height=4.0).shift(DOWN * 0.15)
        n_log_n = axes.get_graph(lambda x: 0.35 * x * np.log2(x + 1), color="#6fa68e")
        n_sq = axes.get_graph(lambda x: min(8.0, 0.22 * x ** 2), color="#d96b43")
        self.play(ShowCreation(axes), run_time=1.2)
        self.play(ShowCreation(n_log_n), run_time=2.2)
        self.play(ShowCreation(n_sq), run_time=2.2)
        self.takeaway("vector / unordered_map O(1) vs set/map O(log n) -> budget ~10^8 ops/sec")


class CP03MathModularScene(ModuleSceneBase):
    def construct(self):
        self.banner("Modular Arithmetic & Euclidean GCD", "gcd(a, b) = gcd(b, a mod b) shrinks operands logarithmically")
        steps = ["gcd(48, 18)", "= gcd(18, 12)", "= gcd(12, 6)", "= gcd(6, 0) = 6"]
        vg = VGroup(*[Text(st, font_size=26, color="#f2eadc") for st in steps]).arrange(DOWN, buff=0.32)
        self.play(FadeIn(vg, lag_ratio=0.4), run_time=4.8)
        self.play(vg[-1].animate.set_color("#6fa68e"), run_time=1.0)
        self.takeaway("Extended GCD finds Bézout coefficients a*x + b*y = gcd(a, b) in O(log min(a, b))")


class CP04PrefixHashingScene(ModuleSceneBase):
    def construct(self):
        self.banner("Prefix Sums & Rolling Polynomial Hash", "Precompute P[i] = P[i-1] + A[i] to answer any range sum [L, R] in O(1)")
        arr = [3, 1, 4, 1, 5]
        pref = [0, 3, 4, 8, 9, 14]
        r1 = VGroup(*[VGroup(Square(side_length=0.72, color="#c9a24d"), Text(str(x), font_size=22, color="#f2eadc")) for x in arr]).arrange(RIGHT, buff=0.14).shift(UP * 0.65)
        r2 = VGroup(*[VGroup(Square(side_length=0.72, color="#6fa68e"), Text(str(x), font_size=22, color="#6fa68e")) for x in pref]).arrange(RIGHT, buff=0.14).shift(DOWN * 0.45)
        self.play(FadeIn(r1, lag_ratio=0.15), run_time=2.2)
        self.play(FadeIn(r2, lag_ratio=0.15), run_time=2.8)
        self.wait(0.8)
        self.takeaway("sum(L..R) = P[R] - P[L-1] in O(1)  |  2D prefix sums generalize to submatrices")


class CP05TwoPointersWindowScene(ModuleSceneBase):
    def construct(self):
        self.banner("Two Pointers & Sliding Window", "Expand right pointer R, shrink left pointer L when invariant is violated")
        arr = [2, 1, 5, 1, 3, 2]
        boxes = VGroup(*[VGroup(Square(side_length=0.78, color="#c9a24d"), Text(str(v), font_size=22, color="#f2eadc")) for v in arr]).arrange(RIGHT, buff=0.16)
        win = SurroundingRectangle(VGroup(boxes[0], boxes[1], boxes[2]), color="#6fa68e", buff=0.06)
        self.play(FadeIn(boxes), ShowCreation(win), run_time=2.0)
        self.play(win.animate.move_to(VGroup(boxes[2], boxes[3], boxes[4]).get_center()), run_time=2.2)
        self.play(win.animate.move_to(VGroup(boxes[3], boxes[4], boxes[5]).get_center()), run_time=1.8)
        self.takeaway("Each pointer moves at most N times -> strictly O(N) linear scan")


class CP07RecursionBacktrackScene(ModuleSceneBase):
    def construct(self):
        self.banner("Recursion & Backtracking Search Tree", "Choose -> Explore -> Undo state to prune invalid branches early")
        root = Circle(radius=0.3, color="#c9a24d").shift(UP * 1.2)
        c1 = Circle(radius=0.26, color="#6fa68e").shift(LEFT * 2 + UP * 0.1)
        c2 = Circle(radius=0.26, color="#d96b43").shift(RIGHT * 2 + UP * 0.1)
        l1 = Circle(radius=0.22, color="#6fa68e").shift(LEFT * 2.8 + DOWN * 1.0)
        l2 = Circle(radius=0.22, color="#6fa68e").shift(LEFT * 1.2 + DOWN * 1.0)
        edges = VGroup(Line(root.get_bottom(), c1.get_top()), Line(root.get_bottom(), c2.get_top()), Line(c1.get_bottom(), l1.get_top()), Line(c1.get_bottom(), l2.get_top())).set_color("#c9a24d")
        self.play(FadeIn(root), ShowCreation(edges), FadeIn(VGroup(c1, c2, l1, l2)), run_time=3.2)
        self.play(c2.animate.set_fill("#d96b43", opacity=0.5), run_time=2.0)
        self.takeaway("Pruning cuts exponential O(k^N) search trees dramatically in practice")


class CP08GreedyIntervalScene(ModuleSceneBase):
    def construct(self):
        self.banner("Greedy Algorithm: Interval Scheduling", "Always pick the compatible interval that finishes earliest")
        iv = [(-3.5, -1.0, 1.0, "#6fa68e"), (-2.5, 0.5, 0.3, "#d96b43"), (-0.5, 2.0, -0.4, "#6fa68e"), (1.0, 3.5, -1.1, "#d96b43")]
        bars = VGroup(*[Line([a, y, 0], [b, y, 0], color=col, stroke_width=8) for a, b, y, col in iv])
        self.play(ShowCreation(bars, lag_ratio=0.3), run_time=3.6)
        self.play(bars[0].animate.set_stroke(width=12), bars[2].animate.set_stroke(width=12), run_time=2.0)
        self.takeaway("Exchange argument proves earliest-finish-time leaves maximum remaining room")


class CP09DivideConquerMergeScene(ModuleSceneBase):
    def construct(self):
        self.banner("Divide & Conquer: Split, Recurse, Merge", "Master Theorem T(n) = 2 T(n/2) + O(n) -> O(n log n)")
        top = RoundedRectangle(width=5.2, height=0.65, color="#c9a24d").shift(UP * 1.1)
        l = RoundedRectangle(width=2.4, height=0.6, color="#6fa68e").shift(LEFT * 1.6 + DOWN * 0.1)
        r = RoundedRectangle(width=2.4, height=0.6, color="#6fa68e").shift(RIGHT * 1.6 + DOWN * 0.1)
        merged = RoundedRectangle(width=5.2, height=0.65, color="#d96b43", fill_opacity=0.2).shift(DOWN * 1.2)
        self.play(FadeIn(top), run_time=1.5)
        self.play(TransformFromCopy(top, l), TransformFromCopy(top, r), run_time=2.2)
        self.play(FadeIn(merged), run_time=1.8)
        self.takeaway("Counting inversions during merge runs in O(n log n) instead of O(n^2)")


class CP12TreesBinaryLiftingScene(ModuleSceneBase):
    def construct(self):
        self.banner("Trees & Binary Lifting (LCA)", "Store up[u][k] = 2^k-th ancestor of u to answer LCA(u, v) in O(log N)")
        pts = [UP * 1.3, LEFT * 2 + UP * 0.2, RIGHT * 2 + UP * 0.2, LEFT * 2.8 + DOWN * 1.0, LEFT * 1.2 + DOWN * 1.0]
        nodes = VGroup(*[Circle(radius=0.28, color="#c9a24d", fill_opacity=0.2).move_to(p) for p in pts])
        edges = VGroup(Line(pts[0], pts[1]), Line(pts[0], pts[2]), Line(pts[1], pts[3]), Line(pts[1], pts[4])).set_color("#6fa68e")
        jump = CurvedArrow(pts[3], pts[0], color="#d96b43")
        self.play(ShowCreation(edges), FadeIn(nodes), run_time=2.6)
        self.play(ShowCreation(jump), nodes[0].animate.set_fill("#d96b43", opacity=0.5), run_time=2.6)
        self.takeaway("Precompute O(N log N) jump table -> O(log N) per Lowest Common Ancestor query")


class CP14CombinatoricsPascalScene(ModuleSceneBase):
    def construct(self):
        self.banner("Combinatorics: Binomials & Pascal's Identity", "C(n, k) = C(n-1, k-1) + C(n-1, k) mod P using precomputed factorials")
        rows = ["1", "1   1", "1   2   1", "1   3   3   1", "1   4   6   4   1"]
        vg = VGroup(*[Text(r, font_size=24, color="#f2eadc") for r in rows]).arrange(DOWN, buff=0.26).shift(UP * 0.1)
        self.play(FadeIn(vg, lag_ratio=0.35), run_time=4.6)
        self.play(vg[-1].animate.set_color("#c9a24d"), run_time=1.2)
        self.takeaway("Precompute fact[N] & inv_fact[N] in O(N) -> answer any C(n, k) in O(1)")


class CP15DSUUnionFindScene(ModuleSceneBase):
    def construct(self):
        self.banner("Disjoint Set Union (Path Compression + Rank)", "Connect components and flatten parent pointers toward the root")
        n = VGroup(*[VGroup(Circle(radius=0.32, color="#c9a24d"), Text(str(i), font_size=20, color="#f2eadc")) for i in range(5)]).arrange(RIGHT, buff=0.8)
        self.play(FadeIn(n), run_time=1.8)
        a1 = CurvedArrow(n[1].get_top(), n[0].get_top(), color="#6fa68e")
        a2 = CurvedArrow(n[2].get_top(), n[0].get_top(), color="#6fa68e")
        a3 = CurvedArrow(n[4].get_bottom(), n[3].get_bottom(), color="#d96b43")
        self.play(ShowCreation(a1), ShowCreation(a2), ShowCreation(a3), run_time=3.4)
        self.takeaway("Amortized O(alpha(N)) inverse Ackermann per union/find operation (~O(1))")


class CP20GameTheoryNimScene(ModuleSceneBase):
    def construct(self):
        self.banner("Impartial Games: Sprague-Grundy & Nim-Sum", "XOR of pile sizes (a1 ^ a2 ^ ... ^ ak) == 0 iff second player wins")
        piles = [3, 5, 6]
        bars = VGroup(*[VGroup(Rectangle(width=0.9, height=p * 0.45, color="#c9a24d", fill_color="#6fa68e", fill_opacity=0.5), Text(str(p), font_size=22, color="#f2eadc")).arrange(UP, buff=0.1) for p in piles]).arrange(RIGHT, buff=0.8, aligned_edge=DOWN).shift(DOWN * 0.3)
        xor_txt = Text("3 XOR 5 XOR 6 = 011 ^ 101 ^ 110 = 0 (P-position)", font_size=21, color="#d96b43").shift(UP * 1.45)
        self.play(FadeIn(bars, lag_ratio=0.3), run_time=2.8)
        self.play(Write(xor_txt), run_time=2.4)
        self.takeaway("Every impartial game state reduces to a single Grundy number g(s) = mex(next)")


class Q01MathFoundationsScene(ModuleSceneBase):
    def construct(self):
        self.banner("Quant Math Foundations: Convexity & Jensen's Inequality", "For convex f, E[f(X)] >= f(E[X]) drives risk & option-value convexity")
        axes = Axes((-3, 3, 1), (0, 9, 2), width=8.0, height=4.0).shift(DOWN * 0.15)
        curve = axes.get_graph(lambda x: x ** 2, color="#6fa68e")
        chord = Line(axes.c2p(-2, 4), axes.c2p(2, 4), color="#d96b43", stroke_width=3)
        self.play(ShowCreation(axes), ShowCreation(curve), run_time=2.6)
        self.play(ShowCreation(chord), run_time=2.4)
        self.takeaway("Gamma convexity creates positive P&L under realized volatility > implied vol")


class Q03CalculusTaylorScene(ModuleSceneBase):
    def construct(self):
        self.banner("Taylor Expansion & Delta-Gamma Approximation", "dV ~ Delta dS + 0.5 Gamma (dS)^2 + Theta dt")
        axes = Axes((-2.5, 2.5, 1), (-1.5, 3, 1), width=8.0, height=4.0).shift(DOWN * 0.15)
        f = axes.get_graph(lambda x: np.exp(x * 0.6), color="#f2eadc")
        t1 = axes.get_graph(lambda x: 1 + 0.6 * x, color="#d96b43")
        t2 = axes.get_graph(lambda x: 1 + 0.6 * x + 0.18 * x ** 2, color="#6fa68e")
        self.play(ShowCreation(axes), ShowCreation(f), run_time=2.0)
        self.play(ShowCreation(t1), run_time=1.8)
        self.play(ShowCreation(t2), run_time=2.0)
        self.takeaway("Second-order Gamma term captures curvature missed by linear Delta hedging")


class Q04ProbabilityBayesScene(ModuleSceneBase):
    def construct(self):
        self.banner("Bayesian Updating: Prior -> Likelihood -> Posterior", "P(H | D) proportional to P(D | H) * P(H)")
        axes = Axes((-3, 4, 1), (0, 0.6, 0.1), width=8.2, height=4.0).shift(DOWN * 0.15)
        prior = axes.get_graph(lambda x: 0.35 * np.exp(-0.5 * (x + 0.6) ** 2), color="#c9a24d")
        post = axes.get_graph(lambda x: 0.48 * np.exp(-1.1 * (x - 0.8) ** 2), color="#6fa68e")
        self.play(ShowCreation(axes), ShowCreation(prior), run_time=2.4)
        self.play(TransformFromCopy(prior, post), run_time=2.8)
        self.takeaway("Shrinkage & Black-Litterman blend equilibrium priors with active alpha views")


class Q05StatisticsCLTScene(ModuleSceneBase):
    def construct(self):
        self.banner("Central Limit Theorem & Sharpe Estimation Error", "Sample mean standard error shrinks as sigma / sqrt(T)")
        axes = Axes((-4, 4, 1), (0, 0.5, 0.1), width=8.2, height=4.0).shift(DOWN * 0.15)
        wide = axes.get_graph(lambda x: 0.25 * np.exp(-0.25 * x ** 2), color="#d96b43")
        narrow = axes.get_graph(lambda x: 0.45 * np.exp(-1.2 * x ** 2), color="#6fa68e")
        self.play(ShowCreation(axes), ShowCreation(wide), run_time=2.4)
        self.play(TransformFromCopy(wide, narrow), run_time=2.8)
        self.takeaway("Estimating expected return mu requires decades of data; covariance converges faster")


class Q10FinancialMarketsPayoffScene(ModuleSceneBase):
    def construct(self):
        self.banner("Financial Markets: Long/Short Linear & Convex Payoffs", "Spot equity has linear delta 1; put/call combos shape asymmetric risk")
        axes = Axes((-3, 3, 1), (-3, 3, 1), width=7.8, height=4.0).shift(DOWN * 0.15)
        spot = axes.get_graph(lambda x: x, color="#c9a24d")
        collar = axes.get_graph(lambda x: np.clip(x, -1.2, 1.5), color="#6fa68e")
        self.play(ShowCreation(axes), ShowCreation(spot), run_time=2.4)
        self.play(TransformFromCopy(spot, collar), run_time=2.6)
        self.takeaway("Options let desks isolate direction, volatility, and tail risk independently")


class Q11BondYieldConvexityScene(ModuleSceneBase):
    def construct(self):
        self.banner("Fixed Income: Bond Price-Yield Curve & Convexity", "Duration gives tangent slope; convexity keeps bond prices above tangent line")
        axes = Axes((0, 10, 2), (0, 6, 1), width=8.0, height=4.0).shift(DOWN * 0.15)
        px = axes.get_graph(lambda y: 5.5 * np.exp(-0.18 * y), color="#6fa68e")
        dur = axes.get_graph(lambda y: max(0.0, 4.1 - 0.55 * (y - 2.0)), color="#d96b43")
        self.play(ShowCreation(axes), ShowCreation(px), run_time=2.6)
        self.play(ShowCreation(dur), run_time=2.4)
        self.takeaway("dP/P ~ -ModDur * dy + 0.5 * Convexity * (dy)^2")


class Q15TimeSeriesARIMAGARCHScene(ModuleSceneBase):
    def construct(self):
        self.banner("Time Series: Volatility Clustering (GARCH(1,1))", "Large shocks cluster together: sigma_t^2 = omega + alpha r_{t-1}^2 + beta sigma_{t-1}^2")
        axes = Axes((0, 10, 2), (-2.5, 2.5, 1), width=8.5, height=4.0).shift(DOWN * 0.15)
        xs = np.linspace(0, 10, 90)
        amp = np.where((xs > 3.0) & (xs < 6.0), 2.1, 0.45)
        series = amp * np.sin(xs * 9.0) * np.cos(xs * 3.1)
        p = VMobject(color="#c9a24d", stroke_width=2.3)
        p.set_points_as_corners([axes.c2p(float(x), float(y)) for x, y in zip(xs, series)])
        self.play(ShowCreation(axes), run_time=1.4)
        self.play(ShowCreation(p), run_time=3.8)
        self.takeaway("Volatility is autocorrelated even when raw returns have near-zero autocorrelation")


class Q18FactorAlphaICScene(ModuleSceneBase):
    def construct(self):
        self.banner("Quant Research: Fundamental Law of Active Management", "IR ~ IC * sqrt(Breadth) links signal skill and independent bets")
        axes = Axes((1, 100, 20), (0, 2.5, 0.5), width=8.2, height=4.0).shift(DOWN * 0.15)
        ir1 = axes.get_graph(lambda b: 0.15 * np.sqrt(b), color="#6fa68e")
        ir2 = axes.get_graph(lambda b: 0.22 * np.sqrt(b), color="#c9a24d")
        self.play(ShowCreation(axes), run_time=1.4)
        self.play(ShowCreation(ir1), run_time=2.0)
        self.play(ShowCreation(ir2), run_time=2.0)
        self.takeaway("Small Information Coefficient (IC ~ 0.05) scales strongly across broad universes")


class Q21LockFreeRingBufferScene(ModuleSceneBase):
    def construct(self):
        self.banner("Low-Latency Systems: SPSC Lock-Free Ring Buffer", "Single-producer / single-consumer head & tail atomics avoid mutex contention")
        ring = Circle(radius=1.55, color="#c9a24d")
        dots = VGroup(*[Dot([1.55 * np.cos(a), 1.55 * np.sin(a), 0], radius=0.14, color="#6fa68e" if i < 4 else "#3a332a") for i, a in enumerate(np.linspace(0, 2 * np.pi, 8, endpoint=False))])
        self.play(ShowCreation(ring), FadeIn(dots), run_time=2.4)
        self.play(dots[4].animate.set_color("#d96b43"), dots[5].animate.set_color("#d96b43"), run_time=2.6)
        self.takeaway("Cache-line padding (alignas(64)) prevents false sharing between producer & consumer")


class Q22VolSurfaceSmileScene(ModuleSceneBase):
    def construct(self):
        self.banner("Implied Volatility Smile & Skew", "Out-of-the-money puts trade at higher implied vol due to crash & fat-tail risk")
        axes = Axes((70, 130, 15), (0.10, 0.45, 0.10), width=8.2, height=4.0).shift(DOWN * 0.15)
        flat = axes.get_graph(lambda k: 0.20, color="#554a3a")
        skew = axes.get_graph(lambda k: 0.18 + 0.00018 * (102 - k) ** 2 + 0.002 * max(0, 100 - k), color="#d96b43")
        self.play(ShowCreation(axes), ShowCreation(flat), run_time=2.0)
        self.play(TransformFromCopy(flat, skew), run_time=3.0)
        self.takeaway("Local volatility (Dupire) & stochastic vol (Heston/SABR) calibrate across strike & expiry")
