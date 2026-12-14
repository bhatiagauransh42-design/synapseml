"""Upgraded detailed (>8 seconds each) 3Blue1Brown (3b1b/manim / manimgl) topic animations."""
from manimlib import *
import numpy as np


class TempleSceneBase(Scene):
    def setup(self):
        self.camera.background_rgba = [0.047, 0.039, 0.031, 1.0]

    def banner(self, title_str: str, sub_str: str):
        t = Text(title_str, font_size=30, color="#c9a24d").to_edge(UP, buff=0.32)
        s = Text(sub_str, font_size=18, color="#b5aa97").next_to(t, DOWN, buff=0.12)
        self.play(Write(t), FadeIn(s), run_time=1.2)
        return t, s

    def takeaway(self, msg: str):
        box = RoundedRectangle(width=10.6, height=0.7, corner_radius=0.12, color="#6fa68e", fill_color="#0e1411", fill_opacity=0.92).to_edge(DOWN, buff=0.28)
        txt = Text(msg, font_size=18, color="#f2eadc").move_to(box.get_center())
        self.play(FadeIn(box), Write(txt), run_time=1.0)
        self.wait(1.4)


class MatrixTransformScene(TempleSceneBase):
    def construct(self):
        self.banner("Linear Transformation: Matrix A", "Columns of A tell you where basis vectors i-hat and j-hat land")
        plane = NumberPlane(x_range=[-4, 4, 1], y_range=[-3, 3, 1], background_line_style={"stroke_color": "#3d3326", "stroke_width": 1.5})
        i_hat = Vector([1, 0], color="#6fa68e")
        j_hat = Vector([0, 1], color="#d96b43")
        self.play(FadeIn(plane), GrowArrow(i_hat), GrowArrow(j_hat), run_time=1.8)
        self.wait(0.8)
        mat = [[1.4, 0.6], [-0.4, 1.1]]
        self.play(ApplyMatrix(mat, plane), ApplyMatrix(mat, i_hat), ApplyMatrix(mat, j_hat), run_time=3.2)
        self.wait(0.8)
        self.takeaway("Linear maps preserve grid lines, parallelism & origin; det(A) scales area")


class GradientDescentScene(TempleSceneBase):
    def construct(self):
        self.banner("Gradient Descent Optimization", "Move opposite the gradient: theta <- theta - lr * dL/dtheta")
        axes = Axes((-3, 3, 1), (0, 9, 2), width=8.2, height=4.2).shift(DOWN * 0.15)
        curve = axes.get_graph(lambda x: x ** 2, color="#f2eadc")
        dot = Dot(color="#d96b43", radius=0.11).move_to(axes.c2p(2.5, 6.25))
        self.play(ShowCreation(axes), ShowCreation(curve), FadeIn(dot), run_time=2.0)
        x, lr = 2.5, 0.25
        for _ in range(7):
            x_next = x - lr * (2 * x)
            self.play(dot.animate.move_to(axes.c2p(x_next, x_next ** 2)), run_time=0.55)
            x = x_next
        self.takeaway("Learning rate too large diverges; decaying lr converges cleanly to minimum")


class BinarySearchScene(TempleSceneBase):
    def construct(self):
        self.banner("Binary Search: O(log n) Interval Halving", "Invariant: target remains inside [lo, hi] after discarding half each step")
        nums = [2, 5, 9, 14, 21, 28, 35, 44]
        boxes = VGroup(*[VGroup(Square(side_length=0.82, color="#c9a24d", fill_opacity=0.12), Text(str(n), font_size=24, color="#f2eadc")) for n in nums]).arrange(RIGHT, buff=0.16)
        self.play(FadeIn(boxes, lag_ratio=0.1), run_time=1.5)
        lo, hi, target = 0, len(nums) - 1, 28
        while lo <= hi:
            mid = (lo + hi) // 2
            hi_box = SurroundingRectangle(boxes[mid], color="#d96b43", buff=0.06)
            self.play(ShowCreation(hi_box), run_time=0.7)
            if nums[mid] == target:
                self.play(boxes[mid][0].animate.set_fill("#6fa68e", opacity=0.5), run_time=0.9)
                break
            elif nums[mid] < target:
                self.play(*[boxes[i].animate.set_opacity(0.22) for i in range(lo, mid + 1)], FadeOut(hi_box), run_time=0.8)
                lo = mid + 1
            else:
                self.play(*[boxes[i].animate.set_opacity(0.22) for i in range(mid, hi + 1)], FadeOut(hi_box), run_time=0.8)
                hi = mid - 1
        self.takeaway("Time: O(log2 n)  |  Only 20 comparisons needed for 1,000,000 sorted elements")


class SegmentTreeScene(TempleSceneBase):
    def construct(self):
        self.banner("Segment Tree: Range Minimum Query O(log n)", "Internal nodes store aggregates of child halves; update climbs rootward")
        leaves = [5, 8, 6, 3]
        root = VGroup(Circle(radius=0.36, color="#c9a24d"), Text("3", font_size=22, color="#f2eadc")).shift(UP * 1.1)
        l1 = VGroup(Circle(radius=0.32, color="#6fa68e"), Text("5", font_size=20, color="#f2eadc")).shift(LEFT * 2 + UP * 0.05)
        r1 = VGroup(Circle(radius=0.32, color="#6fa68e"), Text("3", font_size=20, color="#f2eadc")).shift(RIGHT * 2 + UP * 0.05)
        leaf_nodes = VGroup(*[VGroup(Circle(radius=0.28, color="#f2eadc"), Text(str(v), font_size=19, color="#f2eadc")) for v in leaves]).arrange(RIGHT, buff=0.9).shift(DOWN * 1.2)
        edges = VGroup(
            Line(root.get_bottom(), l1.get_top(), color="#c9a24d"),
            Line(root.get_bottom(), r1.get_top(), color="#c9a24d"),
            Line(l1.get_bottom(), leaf_nodes[0].get_top(), color="#6fa68e"),
            Line(l1.get_bottom(), leaf_nodes[1].get_top(), color="#6fa68e"),
            Line(r1.get_bottom(), leaf_nodes[2].get_top(), color="#6fa68e"),
            Line(r1.get_bottom(), leaf_nodes[3].get_top(), color="#6fa68e"),
        )
        self.play(ShowCreation(edges), FadeIn(root), FadeIn(l1), FadeIn(r1), FadeIn(leaf_nodes), run_time=2.5)
        self.play(l1[0].animate.set_color("#d96b43"), r1[0].animate.set_color("#d96b43"), run_time=1.3)
        self.play(root[0].animate.set_fill("#d96b43", opacity=0.4), run_time=1.3)
        self.takeaway("Point update & range query in O(log n)  |  Flat 2*N iterative array")


class BlackScholesPayoffScene(TempleSceneBase):
    def construct(self):
        self.banner("European Call Payoff & Black-Scholes Value", "Time value above intrinsic kink peaks near at-the-money strike S = K")
        axes = Axes((60, 140, 20), (0, 45, 10), width=8.5, height=4.1).shift(DOWN * 0.15)
        payoff = axes.get_graph(lambda s: max(s - 100.0, 0.0), color="#6fa68e")
        bs_curve = axes.get_graph(lambda s: max(s - 100.0, 0.0) + 6.5 * np.exp(-((s - 100.0) ** 2) / 350.0), color="#d96b43")
        self.play(ShowCreation(axes), run_time=1.4)
        self.play(ShowCreation(payoff), run_time=2.0)
        self.play(ShowCreation(bs_curve), run_time=2.2)
        self.takeaway("C(S,t) = S N(d1) - K e^{-rT} N(d2)  |  Convexity gives positive Gamma > 0")


class DynamicProgrammingScene(TempleSceneBase):
    def construct(self):
        self.banner("Dynamic Programming: Bottom-Up Table", "Cache optimal subproblem answers in dp[i] instead of exponential recursion")
        vals = ["0", "1", "2", "1", "1", "2", "2"]
        cells = VGroup(*[VGroup(Square(side_length=0.82, color="#c9a24d", fill_opacity=0.1), Text(v, font_size=22, color="#f2eadc")) for v in vals]).arrange(RIGHT, buff=0.16)
        self.play(FadeIn(cells, lag_ratio=0.12), run_time=1.8)
        for i in range(1, len(vals)):
            self.play(cells[i][0].animate.set_fill("#6fa68e", opacity=0.4), run_time=0.6)
        self.takeaway("DAG topological order guarantees dp[x - coin] is solved before dp[x]")


class BackpropChainRuleScene(TempleSceneBase):
    def construct(self):
        self.banner("Backpropagation: Chain Rule Flow", "Forward pass caches activations; reverse pass multiplies local Jacobians")
        x = VGroup(Circle(radius=0.36, color="#6fa68e"), Text("x", font_size=24, color="#f2eadc")).shift(LEFT * 3.5)
        h = VGroup(Circle(radius=0.36, color="#c9a24d"), Text("h", font_size=24, color="#f2eadc")).shift(LEFT * 0.5)
        l = VGroup(Circle(radius=0.36, color="#d96b43"), Text("L", font_size=24, color="#f2eadc")).shift(RIGHT * 2.5)
        fwd1 = Arrow(x.get_right(), h.get_left(), buff=0.1, color="#6fa68e")
        fwd2 = Arrow(h.get_right(), l.get_left(), buff=0.1, color="#6fa68e")
        bwd2 = Arrow(l.get_left() + DOWN * 0.45, h.get_right() + DOWN * 0.45, buff=0.1, color="#d96b43")
        bwd1 = Arrow(h.get_left() + DOWN * 0.45, x.get_right() + DOWN * 0.45, buff=0.1, color="#d96b43")
        self.play(FadeIn(x), FadeIn(h), FadeIn(l), run_time=1.4)
        self.play(GrowArrow(fwd1), GrowArrow(fwd2), run_time=1.8)
        self.play(GrowArrow(bwd2), run_time=1.3)
        self.play(GrowArrow(bwd1), run_time=1.3)
        self.takeaway("dL/dx = (dL/dh) * (dh/dx)  |  One backward pass computes all parameter gradients")


class DijkstraGraphScene(TempleSceneBase):
    def construct(self):
        self.banner("Dijkstra Shortest Path Relaxation", "Pop minimum-distance unsettled vertex; relax outgoing non-negative edges")
        pts = [LEFT * 3, UP * 1.0, DOWN * 1.0, RIGHT * 3]
        labels = ["0", "2", "5", "4"]
        nodes = VGroup(*[VGroup(Circle(radius=0.36, color="#c9a24d", fill_opacity=0.15), Text(labels[i], font_size=22, color="#f2eadc")).move_to(pts[i]) for i in range(4)])
        edges = VGroup(Line(pts[0], pts[1], color="#6fa68e"), Line(pts[0], pts[2], color="#554a3a"), Line(pts[1], pts[3], color="#6fa68e"), Line(pts[2], pts[3], color="#554a3a"))
        self.play(ShowCreation(edges), FadeIn(nodes), run_time=2.2)
        for idx in [0, 1, 3]:
            self.play(nodes[idx][0].animate.set_fill("#d96b43", opacity=0.45), run_time=1.2)
        self.takeaway("Complexity: O((V + E) log V) with min-heap  |  Requires weights >= 0")


class RandomWalkItoScene(TempleSceneBase):
    def construct(self):
        self.banner("Brownian Motion & Diffusion Paths", "Independent Gaussian increments scale standard deviation by sqrt(dt)")
        axes = Axes((0, 10, 2), (-3, 3, 1), width=8.6, height=4.1).shift(DOWN * 0.15)
        self.play(ShowCreation(axes), run_time=1.4)
        rng = np.random.default_rng(42)
        for col in ["#c9a24d", "#6fa68e", "#d96b43"]:
            xs = np.linspace(0, 10, 45)
            ys = np.clip(np.cumsum(rng.normal(0.02, 0.28, size=len(xs))), -2.7, 2.7)
            path = VMobject(color=col, stroke_width=2.6)
            path.set_points_as_corners([axes.c2p(float(x), float(y)) for x, y in zip(xs, ys)])
            self.play(ShowCreation(path), run_time=1.6)
        self.takeaway("dS_t = mu S_t dt + sigma S_t dW_t  |  Log-normal terminal prices under GBM")


class AttentionSoftmaxScene(TempleSceneBase):
    def construct(self):
        self.banner("Scaled Dot-Product Attention", "Softmax(Q K^T / sqrt(d_k)) V focuses weight on relevant context tokens")
        weights = [0.68, 0.19, 0.09, 0.04]
        bars = VGroup(*[VGroup(Rectangle(width=1.0, height=max(0.28, w * 4.0), color="#c9a24d", fill_color="#6fa68e", fill_opacity=0.65), Text(f"{w:.2f}", font_size=20, color="#f2eadc")).arrange(UP, buff=0.14) for w in weights]).arrange(RIGHT, buff=0.55, aligned_edge=DOWN).shift(DOWN * 0.4)
        self.play(FadeIn(bars, lag_ratio=0.25), run_time=3.0)
        self.play(bars[0][0].animate.set_fill("#d96b43", opacity=0.85), run_time=2.2)
        self.wait(0.8)
        self.takeaway("Dividing by sqrt(d_k) keeps dot-product variance ~ 1 before softmax")


class PythonMemoryModelScene(TempleSceneBase):
    def construct(self):
        self.banner("Python Variables & Heap References", "Variables are names bound to objects; aliasing shares mutable state")
        name_a = VGroup(Rectangle(width=1.4, height=0.7, color="#c9a24d"), Text("a", font_size=24, color="#f2eadc")).shift(LEFT * 3 + UP * 0.6)
        name_b = VGroup(Rectangle(width=1.4, height=0.7, color="#c9a24d"), Text("b", font_size=24, color="#f2eadc")).shift(LEFT * 3 + DOWN * 0.8)
        obj = VGroup(RoundedRectangle(width=2.3, height=1.1, color="#6fa68e", fill_opacity=0.2), Text("list [1, 2]", font_size=22, color="#f2eadc")).shift(RIGHT * 2)
        arr1 = Arrow(name_a.get_right(), obj.get_left() + UP * 0.2, color="#6fa68e")
        arr2 = Arrow(name_b.get_right(), obj.get_left() + DOWN * 0.2, color="#d96b43")
        self.play(FadeIn(name_a), FadeIn(name_b), FadeIn(obj), run_time=2.0)
        self.play(GrowArrow(arr1), GrowArrow(arr2), run_time=2.0)
        self.wait(0.8)
        self.takeaway("b = a aliases the same object; use b = a.copy() when independence is required")


class CppPointersRAIIScene(TempleSceneBase):
    def construct(self):
        self.banner("C++ Stack Scope & RAII Ownership", "Resource Acquisition Is Initialization ties heap lifetime to stack destructors")
        stack = VGroup(Rectangle(width=2.8, height=1.5, color="#c9a24d"), Text("unique_ptr<T>", font_size=22, color="#f2eadc")).shift(LEFT * 2.8)
        heap = VGroup(RoundedRectangle(width=2.4, height=1.4, color="#6fa68e", fill_opacity=0.2), Text("Heap Buffer", font_size=22, color="#f2eadc")).shift(RIGHT * 2.6)
        arr = Arrow(stack.get_right(), heap.get_left(), color="#6fa68e")
        self.play(FadeIn(stack), FadeIn(heap), GrowArrow(arr), run_time=2.4)
        self.play(heap[0].animate.set_color("#d96b43"), FadeOut(arr), run_time=2.0)
        self.wait(0.8)
        self.takeaway("Zero manual delete calls -> deterministic cleanup even when exceptions unwind")


class LinearRegressionScene(TempleSceneBase):
    def construct(self):
        self.banner("Ordinary Least Squares Regression", "Normal equations find weights w minimizing Sum (y_i - w^T x_i)^2")
        axes = Axes((0, 6, 1), (0, 6, 1), width=7.5, height=4.1).shift(DOWN * 0.15)
        pts = [(1, 1.4), (2, 2.1), (3, 3.4), (4, 3.8), (5, 5.1)]
        dots = VGroup(*[Dot(axes.c2p(x, y), color="#f2eadc", radius=0.08) for x, y in pts])
        line = axes.get_graph(lambda x: 0.9 * x + 0.45, color="#c9a24d")
        res = VGroup(*[Line(axes.c2p(x, y), axes.c2p(x, 0.9 * x + 0.45), color="#d96b43") for x, y in pts])
        self.play(ShowCreation(axes), FadeIn(dots), run_time=2.0)
        self.play(ShowCreation(line), ShowCreation(res), run_time=2.6)
        self.takeaway("Closed-form (X^T X)^{-1} X^T y or QR decomposition for numerical stability")


class DecisionTreeSplitScene(TempleSceneBase):
    def construct(self):
        self.banner("Decision Trees & Ensemble Splits", "Greedy splits maximize Gini/entropy impurity drop or variance reduction")
        root = VGroup(Rectangle(width=2.5, height=0.8, color="#c9a24d"), Text("x[0] <= 0.5", font_size=20, color="#f2eadc")).shift(UP * 1.1)
        left = VGroup(Rectangle(width=2.0, height=0.75, color="#6fa68e", fill_opacity=0.2), Text("Leaf +0.8", font_size=20, color="#f2eadc")).shift(LEFT * 2.3 + DOWN * 0.7)
        right = VGroup(Rectangle(width=2.0, height=0.75, color="#d96b43", fill_opacity=0.2), Text("Leaf -0.6", font_size=20, color="#f2eadc")).shift(RIGHT * 2.3 + DOWN * 0.7)
        e1 = Line(root.get_bottom(), left.get_top(), color="#c9a24d")
        e2 = Line(root.get_bottom(), right.get_top(), color="#c9a24d")
        self.play(FadeIn(root), run_time=1.4)
        self.play(ShowCreation(e1), ShowCreation(e2), FadeIn(left), FadeIn(right), run_time=2.4)
        self.wait(0.8)
        self.takeaway("Bagging averages deep trees to cut variance; Boosting fits residuals sequentially")


class MarkowitzFrontierScene(TempleSceneBase):
    def construct(self):
        self.banner("Markowitz Efficient Frontier", "No portfolio exists above the frontier; tangency portfolio maximizes Sharpe")
        axes = Axes((0, 0.35, 0.05), (0, 0.20, 0.05), width=8.0, height=4.1).shift(DOWN * 0.15)
        frontier = axes.get_graph(lambda v: 0.03 + 0.48 * np.sqrt(max(v - 0.04, 0.0)), x_range=[0.04, 0.32], color="#6fa68e")
        cml = axes.get_graph(lambda v: 0.02 + 0.52 * v, x_range=[0.0, 0.32], color="#d96b43")
        self.play(ShowCreation(axes), run_time=1.4)
        self.play(ShowCreation(frontier), run_time=2.2)
        self.play(ShowCreation(cml), run_time=1.8)
        self.takeaway("Weights w* = Sigma^{-1}(mu - r_f 1) are sensitive to mean estimation error")


class WalkForwardBacktestScene(TempleSceneBase):
    def construct(self):
        self.banner("Purged Walk-Forward Validation", "Insert an embargo gap between train and test folds to prevent label leakage")
        folds = VGroup()
        for f in range(3):
            row = VGroup(
                Rectangle(width=2.2 + f * 0.9, height=0.55, color="#6fa68e", fill_opacity=0.35),
                Rectangle(width=0.35, height=0.55, color="#d96b43", fill_opacity=0.55),
                Rectangle(width=1.2, height=0.55, color="#c9a24d", fill_opacity=0.35),
            ).arrange(RIGHT, buff=0.08)
            folds.add(row)
        folds.arrange(DOWN, buff=0.45, aligned_edge=LEFT).shift(LEFT * 0.8)
        self.play(FadeIn(folds, lag_ratio=0.35), run_time=3.5)
        self.wait(1.0)
        self.takeaway("Green = Train  |  Red = Purged Embargo  |  Gold = Strictly Out-of-Sample Test")


class ConvolutionFilterScene(TempleSceneBase):
    def construct(self):
        self.banner("2D Convolution Kernel", "Shared small filters slide across spatial positions for translation equivariance")
        grid = VGroup(*[Square(side_length=0.62, color="#c9a24d", fill_opacity=0.08) for _ in range(16)]).arrange_in_grid(4, 4, buff=0.06)
        kernel = SurroundingRectangle(VGroup(grid[0], grid[1], grid[4], grid[5]), color="#d96b43", buff=0.03)
        self.play(FadeIn(grid), ShowCreation(kernel), run_time=1.8)
        self.play(kernel.animate.shift(RIGHT * 0.68), run_time=0.9)
        self.play(kernel.animate.shift(RIGHT * 0.68), run_time=0.9)
        self.play(kernel.animate.shift(DOWN * 0.68 + LEFT * 1.36), run_time=1.1)
        self.takeaway("Parameter sharing scales independently of image width/height")


class DriftPSIScene(TempleSceneBase):
    def construct(self):
        self.banner("Population Stability Index (PSI)", "PSI = Sum (Actual% - Expected%) * ln(Actual% / Expected%) measures drift")
        axes = Axes((-3, 4, 1), (0, 0.5, 0.1), width=8.5, height=4.0).shift(DOWN * 0.15)
        base = axes.get_graph(lambda x: 0.4 * np.exp(-0.5 * x ** 2), color="#6fa68e")
        shifted = axes.get_graph(lambda x: 0.4 * np.exp(-0.5 * (x - 1.1) ** 2), color="#d96b43")
        self.play(ShowCreation(axes), ShowCreation(base), run_time=2.6)
        self.play(TransformFromCopy(base, shifted), run_time=2.6)
        self.wait(0.8)
        self.takeaway("PSI < 0.10: stable  |  0.10-0.25: monitor  |  >= 0.25: significant shift")


class SVDDimensionScene(TempleSceneBase):
    def construct(self):
        self.banner("Singular Value Decomposition: A = U Sigma V^T", "Every matrix rotates (V^T), stretches along orthogonal axes (Sigma), rotates (U)")
        circ = Circle(radius=1.35, color="#6fa68e")
        v1 = Vector([1.35, 0], color="#c9a24d")
        v2 = Vector([0, 1.35], color="#d96b43")
        self.play(ShowCreation(circ), GrowArrow(v1), GrowArrow(v2), run_time=2.0)
        mat = [[1.6, 0.4], [0.2, 0.65]]
        self.play(ApplyMatrix(mat, circ), ApplyMatrix(mat, v1), ApplyMatrix(mat, v2), run_time=2.8)
        self.takeaway("Top-k singular vectors give optimal rank-k approximation (Eckart-Young theorem)")


class LatencyTailScene(TempleSceneBase):
    def construct(self):
        self.banner("Serving Tail Latency: P50 vs P99", "Tail spikes dominate fan-out microservice latency even when median is fast")
        axes = Axes((0, 10, 2), (0, 1, 0.2), width=8.5, height=4.0).shift(DOWN * 0.15)
        dist = axes.get_graph(lambda x: np.exp(-0.55 * x), color="#6fa68e")
        p99 = DashedLine(axes.c2p(7.5, 0), axes.c2p(7.5, 0.8), color="#d96b43")
        lbl = Text("P99 Tail", font_size=22, color="#d96b43").next_to(p99, UP)
        self.play(ShowCreation(axes), ShowCreation(dist), run_time=2.6)
        self.play(ShowCreation(p99), FadeIn(lbl), run_time=2.4)
        self.wait(0.8)
        self.takeaway("Keep utilization below knee (~70%) and batch carefully to bound P99 latency")
