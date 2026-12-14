"""Detailed, multi-stage (>8 seconds each) 3b1b/manim (ManimGL v1.7.2) animations
covering CP, Quant, and ML topics with step-by-step intuition, math, trace, and complexity.
"""
from manimlib import *
import numpy as np


class TempleDeepBase(Scene):
    def setup(self):
        self.camera.background_rgba = [0.047, 0.039, 0.031, 1.0]

    def show_banner(self, title_str: str, sub_str: str):
        title = Text(title_str, font_size=30, color="#c9a24d").to_edge(UP, buff=0.35)
        sub = Text(sub_str, font_size=18, color="#b5aa97").next_to(title, DOWN, buff=0.14)
        self.play(Write(title), FadeIn(sub), run_time=1.0)
        return title, sub

    def show_takeaway(self, msg: str):
        box = RoundedRectangle(width=10.5, height=0.72, corner_radius=0.12, color="#6fa68e", fill_color="#0e1411", fill_opacity=0.92).to_edge(DOWN, buff=0.32)
        txt = Text(msg, font_size=19, color="#f2eadc").move_to(box.get_center())
        self.play(FadeIn(box), Write(txt), run_time=1.0)
        self.wait(1.4)


class FenwickTreeBITScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Fenwick Tree (Binary Indexed Tree)", "Prefix sums & point updates via lowest set bit: idx += idx & -idx")
        indices = list(range(1, 9))
        vals = [3, 2, -1, 6, 5, 4, -3, 3]
        cells = VGroup(*[
            VGroup(
                Square(side_length=0.82, color="#c9a24d", fill_opacity=0.12),
                Text(f"BIT[{i}]", font_size=14, color="#9c8e78"),
                Text(str(vals[i - 1]), font_size=22, color="#f2eadc"),
            ).arrange(DOWN, buff=0.06)
            for i in indices
        ]).arrange(RIGHT, buff=0.18).shift(UP * 0.25)
        self.play(FadeIn(cells, lag_ratio=0.1), run_time=1.6)

        step1 = Text("Step 1: Update index 3 (+4) -> jumps 3 -> 4 -> 8", font_size=20, color="#d96b43").shift(DOWN * 1.1)
        self.play(Write(step1), run_time=0.9)
        for idx in [2, 3, 7]:
            self.play(cells[idx][0].animate.set_fill("#d96b43", opacity=0.45), run_time=0.9)
        self.wait(0.6)

        step2 = Text("Step 2: Query prefix(7) -> sums BIT[7] + BIT[6] + BIT[4]", font_size=20, color="#6fa68e").shift(DOWN * 1.65)
        self.play(Write(step2), run_time=0.9)
        for idx in [6, 5, 3]:
            self.play(cells[idx][0].animate.set_color("#6fa68e"), run_time=0.8)
        self.show_takeaway("Time: O(log n) update & prefix query  |  Space: O(n) single 1D array")


class NetworkFlowDinicScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Dinic Max-Flow: Level Graph + Blocking Flow", "BFS builds shortest-edge levels; DFS pushes flow along saturated paths")
        pts = [LEFT * 4, LEFT * 1.2 + UP * 1.2, LEFT * 1.2 + DOWN * 1.2, RIGHT * 1.4 + UP * 1.2, RIGHT * 1.4 + DOWN * 1.2, RIGHT * 4]
        names = ["S", "A", "B", "C", "D", "T"]
        nodes = VGroup(*[
            VGroup(Circle(radius=0.35, color="#c9a24d", fill_opacity=0.18), Text(names[i], font_size=22, color="#f2eadc")).move_to(pts[i])
            for i in range(6)
        ])
        edges = VGroup(
            Arrow(pts[0], pts[1], buff=0.38, color="#6fa68e"),
            Arrow(pts[0], pts[2], buff=0.38, color="#6fa68e"),
            Arrow(pts[1], pts[3], buff=0.38, color="#6fa68e"),
            Arrow(pts[2], pts[4], buff=0.38, color="#6fa68e"),
            Arrow(pts[1], pts[4], buff=0.38, color="#554a3a"),
            Arrow(pts[3], pts[5], buff=0.38, color="#6fa68e"),
            Arrow(pts[4], pts[5], buff=0.38, color="#6fa68e"),
        )
        self.play(FadeIn(nodes), ShowCreation(edges), run_time=1.8)
        lbl1 = Text("Phase 1: BFS assigns levels L[S]=0, L[A,B]=1, L[C,D]=2, L[T]=3", font_size=19, color="#c9a24d").shift(DOWN * 2.05)
        self.play(Write(lbl1), run_time=1.1)
        for i in [0, 2, 5]:
            self.play(edges[i].animate.set_color("#d96b43"), run_time=0.7)
        self.wait(0.6)
        lbl2 = Text("Phase 2: Augment S -> B -> D -> T & update residual edges", font_size=19, color="#6fa68e").shift(DOWN * 2.55)
        self.play(Write(lbl2), run_time=0.9)
        for i in [1, 3, 6]:
            self.play(edges[i].animate.set_color("#d96b43"), run_time=0.7)
        self.show_takeaway("Dinic Complexity: O(E sqrt(V)) unit networks  |  O(V^2 E) general graphs")


class KMPStringMatchingScene(TempleDeepBase):
    def construct(self):
        self.show_banner("KMP String Matching & Prefix Function (pi)", "Skip redundant comparisons using longest proper prefix-suffix lengths")
        pat = list("ABABCABAB")
        pi = [0, 0, 1, 2, 0, 1, 2, 3, 4]
        row1 = VGroup(*[VGroup(Square(side_length=0.68, color="#c9a24d"), Text(c, font_size=22, color="#f2eadc")) for c in pat]).arrange(RIGHT, buff=0.1).shift(UP * 0.6)
        row2 = VGroup(*[VGroup(Square(side_length=0.68, color="#6fa68e"), Text(str(v), font_size=22, color="#6fa68e")) for v in pi]).arrange(RIGHT, buff=0.1).shift(DOWN * 0.35)
        self.play(FadeIn(row1, lag_ratio=0.1), run_time=1.4)
        self.play(FadeIn(row2, lag_ratio=0.15), run_time=2.2)
        hl = SurroundingRectangle(VGroup(row1[0], row1[1], row1[2], row1[3]), color="#d96b43", buff=0.06)
        hl2 = SurroundingRectangle(VGroup(row1[5], row1[6], row1[7], row1[8]), color="#d96b43", buff=0.06)
        note = Text("At i=8 ('B'), prefix 'ABAB' matches suffix 'ABAB' -> pi[8] = 4", font_size=19, color="#d96b43").shift(DOWN * 1.45)
        self.play(ShowCreation(hl), ShowCreation(hl2), Write(note), run_time=1.8)
        self.wait(1.0)
        self.show_takeaway("Amortized pointer j increases at most n times -> Guaranteed O(N + M) time")


class ConvexHullGeometryScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Computational Geometry: Monotone Chain Convex Hull", "Sort points lexicographically; pop points making clockwise right turns (cross <= 0)")
        axes = Axes((-4, 4, 1), (-2.5, 2.5, 1), width=8.5, height=4.4).shift(DOWN * 0.15)
        pts_raw = [(-3.0, -0.5), (-2.0, 1.5), (-0.5, 0.2), (0.0, 2.0), (1.2, -1.5), (2.5, 1.2), (3.2, -0.2), (-1.2, -1.6)]
        dots = VGroup(*[Dot(axes.c2p(x, y), color="#f2eadc", radius=0.08) for x, y in pts_raw])
        self.play(ShowCreation(axes), FadeIn(dots, lag_ratio=0.1), run_time=1.8)
        hull_pts = [(-3.0, -0.5), (-1.2, -1.6), (1.2, -1.5), (3.2, -0.2), (2.5, 1.2), (0.0, 2.0), (-2.0, 1.5), (-3.0, -0.5)]
        segs = VGroup(*[
            Line(axes.c2p(*hull_pts[i]), axes.c2p(*hull_pts[i + 1]), color="#d96b43", stroke_width=3.5)
            for i in range(len(hull_pts) - 1)
        ])
        for seg in segs:
            self.play(ShowCreation(seg), run_time=0.65)
        self.wait(0.8)
        self.show_takeaway("Andrew's Monotone Chain: O(n log n) sort + O(n) stack pass")


class NumberTheorySieveModScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Sieve of Eratosthenes & Modular Exponentiation", "Mark multiples of each prime p starting at p^2; compute a^b mod M in O(log b)")
        nums = list(range(2, 18))
        grid = VGroup(*[
            VGroup(Square(side_length=0.68, color="#c9a24d", fill_opacity=0.1), Text(str(n), font_size=20, color="#f2eadc"))
            for n in nums
        ]).arrange_in_grid(2, 8, buff=0.15).shift(UP * 0.4)
        self.play(FadeIn(grid, lag_ratio=0.06), run_time=1.5)
        lbl = Text("Cross out multiples of p=2 (4,6,8,10,12,14,16) and p=3 (9,15)", font_size=19, color="#d96b43").shift(DOWN * 1.1)
        self.play(Write(lbl), run_time=0.9)
        composites = [4, 6, 8, 9, 10, 12, 14, 15, 16]
        for idx, val in enumerate(nums):
            if val in composites:
                self.play(grid[idx].animate.set_opacity(0.22), run_time=0.32)
            else:
                self.play(grid[idx][0].animate.set_fill("#6fa68e", opacity=0.4), run_time=0.32)
        self.show_takeaway("Sieve Time: O(n log log n)  |  Modular Inverse via Fermat a^(p-2) mod p")


class StochasticCalculusItoLemmaScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Stochastic Calculus: Ito's Lemma & Quadratic Variation", "Since (dW)^2 = dt, Taylor expansion keeps a second-order drift correction -0.5 sigma^2")
        axes = Axes((0, 10, 2), (-2.5, 3.5, 1), width=8.6, height=4.0).shift(DOWN * 0.1)
        self.play(ShowCreation(axes), run_time=1.2)
        rng = np.random.default_rng(7)
        t = np.linspace(0, 10, 60)
        for col, drift in [("#6fa68e", 0.08), ("#c9a24d", 0.04), ("#d96b43", -0.02)]:
            w = np.cumsum(rng.normal(0, np.sqrt(10 / 60), size=len(t)))
            s = np.clip(0.2 + drift * t + 0.35 * w, -2.2, 3.2)
            p = VMobject(color=col, stroke_width=2.6)
            p.set_points_as_corners([axes.c2p(float(x), float(y)) for x, y in zip(t, s)])
            self.play(ShowCreation(p), run_time=1.5)
        eq = Text("d(ln S) = (mu - 0.5 * sigma^2) dt + sigma dW_t", font_size=21, color="#c9a24d").shift(DOWN * 2.2)
        self.play(Write(eq), run_time=1.3)
        self.show_takeaway("Ito correction (-0.5 sigma^2) explains volatility drag in compounding returns")


class PortfolioStatArbCointegrationScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Statistical Arbitrage: Cointegration & Spread Z-Score", "Two non-stationary prices share a stationary spread S_t = Y_t - beta X_t")
        axes = Axes((0, 10, 2), (-3, 3, 1), width=8.6, height=4.0).shift(DOWN * 0.1)
        self.play(ShowCreation(axes), run_time=1.1)
        xs = np.linspace(0, 10, 80)
        spread = 1.9 * np.sin(xs * 1.2) * np.exp(-0.08 * xs) + 0.4 * np.cos(xs * 2.4)
        upper = axes.get_graph(lambda x: 1.5, color="#d96b43")
        lower = axes.get_graph(lambda x: -1.5, color="#6fa68e")
        sp_curve = VMobject(color="#c9a24d", stroke_width=3.0)
        sp_curve.set_points_as_corners([axes.c2p(float(x), float(y)) for x, y in zip(xs, spread)])
        self.play(ShowCreation(upper), ShowCreation(lower), run_time=1.4)
        self.play(ShowCreation(sp_curve), run_time=2.4)
        note = Text("z > +1.5: Short spread  |  z < -1.5: Long spread  |  Exit near z = 0", font_size=19, color="#f2eadc").shift(DOWN * 2.2)
        self.play(Write(note), run_time=1.3)
        self.show_takeaway("Ornstein-Uhlenbeck half-life guides holding period & stop-loss sizing")


class OrderBookMicrostructureScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Market Microstructure: Limit Order Book (LOB)", "Bid depth vs Ask depth, spread cost, and queue priority impact")
        bids = VGroup(*[Rectangle(width=0.65, height=h, color="#6fa68e", fill_color="#6fa68e", fill_opacity=0.6) for h in [1.1, 1.7, 2.3, 1.5]]).arrange(RIGHT, buff=0.18, aligned_edge=DOWN).shift(LEFT * 2.1 + DOWN * 0.6)
        asks = VGroup(*[Rectangle(width=0.65, height=h, color="#d96b43", fill_color="#d96b43", fill_opacity=0.6) for h in [1.4, 2.2, 1.8, 1.0]]).arrange(RIGHT, buff=0.18, aligned_edge=DOWN).shift(RIGHT * 2.1 + DOWN * 0.6)
        mid = DashedLine(UP * 1.4, DOWN * 1.2, color="#c9a24d")
        lbl = Text("Bid-Ask Spread = Best Ask - Best Bid", font_size=20, color="#c9a24d").shift(UP * 1.65)
        self.play(FadeIn(bids, lag_ratio=0.15), FadeIn(asks, lag_ratio=0.15), ShowCreation(mid), Write(lbl), run_time=2.5)
        order = Arrow(UP * 1.2 + LEFT * 0.5, asks[0].get_top() + UP * 0.1, color="#f2eadc")
        self.play(GrowArrow(order), asks[0].animate.set_fill("#f2eadc", opacity=0.25), run_time=1.8)
        self.wait(1.0)
        self.show_takeaway("Large market orders walk the book -> nonlinear price impact ~ sigma sqrt(Q / V)")


class MonteCarloVarianceReductionScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Monte Carlo Pricing & Antithetic Variates", "Pairing (+Z, -Z) cancels odd-moment noise -> faster convergence at 1/sqrt(N)")
        axes = Axes((0, 5, 1), (-2.5, 2.5, 1), width=8.4, height=4.0).shift(DOWN * 0.1)
        self.play(ShowCreation(axes), run_time=1.1)
        xs = np.linspace(0, 5, 40)
        z = np.array([0.0, 0.3, -0.1, 0.6, 0.9, 0.4, 1.1, 1.4])
        xs8 = np.linspace(0, 5, len(z))
        p_pos = VMobject(color="#6fa68e", stroke_width=3.0)
        p_pos.set_points_as_corners([axes.c2p(float(x), float(y)) for x, y in zip(xs8, z)])
        p_neg = VMobject(color="#d96b43", stroke_width=3.0)
        p_neg.set_points_as_corners([axes.c2p(float(x), float(y)) for x, y in zip(xs8, -z)])
        self.play(ShowCreation(p_pos), run_time=1.8)
        self.play(ShowCreation(p_neg), run_time=1.8)
        lbl = Text("Paired paths (+W_t, -W_t) induce negative covariance Cov(Y+, Y-) < 0", font_size=19, color="#c9a24d").shift(DOWN * 2.2)
        self.play(Write(lbl), run_time=1.3)
        self.show_takeaway("Antithetic variates + control variates slash Monte Carlo estimator variance")


class HFTExecutionTWAPScene(TempleDeepBase):
    def construct(self):
        self.show_banner("Optimal Execution: TWAP vs VWAP Slicing", "Splitting parent order across time buckets minimizes market impact + timing risk")
        buckets = [1.4, 0.9, 0.7, 0.8, 1.2, 1.9]
        bars = VGroup(*[
            Rectangle(width=0.75, height=h * 1.2, color="#c9a24d", fill_color="#6fa68e", fill_opacity=0.55)
            for h in buckets
        ]).arrange(RIGHT, buff=0.35, aligned_edge=DOWN).shift(DOWN * 0.6)
        self.play(FadeIn(bars, lag_ratio=0.18), run_time=2.2)
        twap_line = DashedLine(LEFT * 3.8 + UP * 0.25, RIGHT * 3.8 + UP * 0.25, color="#d96b43")
        lbl = Text("TWAP: uniform slices | VWAP: tracks intraday U-shaped volume curve", font_size=19, color="#f2eadc").shift(UP * 1.5)
        self.play(ShowCreation(twap_line), Write(lbl), run_time=1.8)
        for b in bars:
            self.play(b.animate.set_fill("#d96b43", opacity=0.75), run_time=0.45)
        self.show_takeaway("Almgren-Chriss balances permanent/temporary impact against variance penalty lambda")
