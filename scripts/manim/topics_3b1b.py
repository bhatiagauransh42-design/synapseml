"""3Blue1Brown (3b1b/manim / manimgl) topic animations for SynapseML 12 Schools."""
from manimlib import *
import numpy as np


class TempleSceneBase(Scene):
    def setup(self):
        self.camera.background_rgba = [0.047, 0.039, 0.031, 1.0]  # #0c0a08 dark sumi-lacquer


class MatrixTransformScene(TempleSceneBase):
    def construct(self):
        title = Text("Linear Transformation: Matrix A", font_size=36, color="#c9a24d").to_edge(UP)
        plane = NumberPlane(
            x_range=[-4, 4, 1],
            y_range=[-3, 3, 1],
            background_line_style={"stroke_color": "#3d3326", "stroke_width": 1.5},
        )
        i_hat = Vector([1, 0], color="#6fa68e")
        j_hat = Vector([0, 1], color="#d96b43")
        self.play(FadeIn(plane), Write(title))
        self.play(GrowArrow(i_hat), GrowArrow(j_hat))
        self.wait(0.4)
        mat = [[1.4, 0.6], [-0.4, 1.1]]
        self.play(
            ApplyMatrix(mat, plane),
            ApplyMatrix(mat, i_hat),
            ApplyMatrix(mat, j_hat),
            run_time=2.2,
        )
        self.wait(0.8)


class GradientDescentScene(TempleSceneBase):
    def construct(self):
        title = Text("Gradient Descent on Loss Surface", font_size=34, color="#c9a24d").to_edge(UP)
        axes = Axes((-3, 3, 1), (0, 9, 2), width=8, height=4.5)
        axes.shift(DOWN * 0.4)
        curve = axes.get_graph(lambda x: x ** 2, color="#f2eadc")
        dot = Dot(color="#d96b43", radius=0.1).move_to(axes.c2p(2.5, 6.25))
        self.play(ShowCreation(axes), Write(title))
        self.play(ShowCreation(curve), FadeIn(dot))
        x = 2.5
        lr = 0.28
        for _ in range(7):
            x_next = x - lr * (2 * x)
            self.play(dot.animate.move_to(axes.c2p(x_next, x_next ** 2)), run_time=0.35)
            x = x_next
        self.wait(0.8)


class BinarySearchScene(TempleSceneBase):
    def construct(self):
        title = Text("Binary Search: O(log n) Interval Halving", font_size=32, color="#c9a24d").to_edge(UP)
        nums = [2, 5, 9, 14, 21, 28, 35, 44]
        boxes = VGroup(*[
            VGroup(
                Square(side_length=0.85, color="#c9a24d", fill_opacity=0.12),
                Text(str(n), font_size=24, color="#f2eadc"),
            )
            for n in nums
        ]).arrange(RIGHT, buff=0.15)
        self.play(Write(title), FadeIn(boxes))
        lo, hi = 0, len(nums) - 1
        target = 28
        while lo <= hi:
            mid = (lo + hi) // 2
            hi_box = SurroundingRectangle(boxes[mid], color="#d96b43", buff=0.06)
            self.play(ShowCreation(hi_box), run_time=0.4)
            if nums[mid] == target:
                self.play(boxes[mid][0].animate.set_fill("#6fa68e", opacity=0.45), run_time=0.4)
                break
            elif nums[mid] < target:
                for i in range(lo, mid + 1):
                    self.play(boxes[i].animate.set_opacity(0.25), run_time=0.08)
                lo = mid + 1
            else:
                for i in range(mid, hi + 1):
                    self.play(boxes[i].animate.set_opacity(0.25), run_time=0.08)
                hi = mid - 1
            self.play(FadeOut(hi_box), run_time=0.15)
        self.wait(0.8)


class SegmentTreeScene(TempleSceneBase):
    def construct(self):
        title = Text("Segment Tree: Range Min Query O(log n)", font_size=32, color="#c9a24d").to_edge(UP)
        leaves = [5, 8, 6, 3]
        root = VGroup(Circle(radius=0.38, color="#c9a24d"), Text("3", font_size=24, color="#f2eadc")).shift(UP * 1.4)
        l1 = VGroup(Circle(radius=0.34, color="#6fa68e"), Text("5", font_size=22, color="#f2eadc")).shift(LEFT * 2 + UP * 0.2)
        r1 = VGroup(Circle(radius=0.34, color="#6fa68e"), Text("3", font_size=22, color="#f2eadc")).shift(RIGHT * 2 + UP * 0.2)
        leaf_nodes = VGroup(*[
            VGroup(Circle(radius=0.3, color="#f2eadc"), Text(str(v), font_size=20, color="#f2eadc"))
            for v in leaves
        ]).arrange(RIGHT, buff=0.9).shift(DOWN * 1.3)
        edges = VGroup(
            Line(root.get_bottom(), l1.get_top(), color="#c9a24d"),
            Line(root.get_bottom(), r1.get_top(), color="#c9a24d"),
            Line(l1.get_bottom(), leaf_nodes[0].get_top(), color="#6fa68e"),
            Line(l1.get_bottom(), leaf_nodes[1].get_top(), color="#6fa68e"),
            Line(r1.get_bottom(), leaf_nodes[2].get_top(), color="#6fa68e"),
            Line(r1.get_bottom(), leaf_nodes[3].get_top(), color="#6fa68e"),
        )
        self.play(Write(title), ShowCreation(edges), FadeIn(root), FadeIn(l1), FadeIn(r1), FadeIn(leaf_nodes))
        self.wait(0.4)
        self.play(l1[0].animate.set_color("#d96b43"), r1[0].animate.set_color("#d96b43"), run_time=0.6)
        self.play(root[0].animate.set_fill("#d96b43", opacity=0.35), run_time=0.6)
        self.wait(0.8)


class BlackScholesPayoffScene(TempleSceneBase):
    def construct(self):
        title = Text("European Call Payoff & Black-Scholes Value", font_size=30, color="#c9a24d").to_edge(UP)
        axes = Axes((60, 140, 20), (0, 45, 10), width=8.5, height=4.5).shift(DOWN * 0.4)
        payoff = axes.get_graph(lambda s: max(s - 100.0, 0.0), color="#6fa68e")
        bs_curve = axes.get_graph(lambda s: max(s - 100.0, 0.0) + 6.5 * np.exp(-((s - 100.0) ** 2) / 350.0), color="#d96b43")
        lbl1 = Text("Intrinsic max(S - K, 0)", font_size=20, color="#6fa68e").to_corner(UL).shift(DOWN * 0.9)
        lbl2 = Text("BS Option Value (T > 0)", font_size=20, color="#d96b43").next_to(lbl1, DOWN, aligned_edge=LEFT)
        self.play(ShowCreation(axes), Write(title))
        self.play(ShowCreation(payoff), FadeIn(lbl1), run_time=1.0)
        self.play(ShowCreation(bs_curve), FadeIn(lbl2), run_time=1.2)
        self.wait(0.8)


class DynamicProgrammingScene(TempleSceneBase):
    def construct(self):
        title = Text("Dynamic Programming: Bottom-Up Table Transition", font_size=30, color="#c9a24d").to_edge(UP)
        vals = ["0", "1", "2", "1", "1", "2", "2"]
        cells = VGroup(*[
            VGroup(
                Square(side_length=0.8, color="#c9a24d", fill_opacity=0.1),
                Text(v, font_size=22, color="#f2eadc"),
            )
            for v in vals
        ]).arrange(RIGHT, buff=0.14)
        self.play(Write(title), FadeIn(cells))
        for i in range(1, len(vals)):
            self.play(cells[i][0].animate.set_fill("#6fa68e", opacity=0.38), run_time=0.28)
        self.wait(0.8)


class BackpropChainRuleScene(TempleSceneBase):
    def construct(self):
        title = Text("Backpropagation: Chain Rule Flow", font_size=32, color="#c9a24d").to_edge(UP)
        x = VGroup(Circle(radius=0.35, color="#6fa68e"), Text("x", font_size=24, color="#f2eadc")).shift(LEFT * 3.5)
        h = VGroup(Circle(radius=0.35, color="#c9a24d"), Text("h", font_size=24, color="#f2eadc")).shift(LEFT * 0.5)
        l = VGroup(Circle(radius=0.35, color="#d96b43"), Text("L", font_size=24, color="#f2eadc")).shift(RIGHT * 2.5)
        fwd1 = Arrow(x.get_right(), h.get_left(), buff=0.1, color="#6fa68e")
        fwd2 = Arrow(h.get_right(), l.get_left(), buff=0.1, color="#6fa68e")
        bwd2 = Arrow(l.get_left() + DOWN * 0.45, h.get_right() + DOWN * 0.45, buff=0.1, color="#d96b43")
        bwd1 = Arrow(h.get_left() + DOWN * 0.45, x.get_right() + DOWN * 0.45, buff=0.1, color="#d96b43")
        self.play(Write(title), FadeIn(x), FadeIn(h), FadeIn(l))
        self.play(GrowArrow(fwd1), GrowArrow(fwd2), run_time=0.8)
        self.play(GrowArrow(bwd2), run_time=0.6)
        self.play(GrowArrow(bwd1), run_time=0.6)
        self.wait(0.7)


class DijkstraGraphScene(TempleSceneBase):
    def construct(self):
        title = Text("Dijkstra: Greedy Shortest Path Relaxation", font_size=30, color="#c9a24d").to_edge(UP)
        pts = [LEFT * 3, UP * 1.1, DOWN * 1.1, RIGHT * 3]
        labels = ["0", "2", "5", "4"]
        nodes = VGroup(*[
            VGroup(Circle(radius=0.36, color="#c9a24d", fill_opacity=0.15), Text(labels[i], font_size=22, color="#f2eadc")).move_to(pts[i])
            for i in range(4)
        ])
        e01 = Line(pts[0], pts[1], color="#6fa68e")
        e02 = Line(pts[0], pts[2], color="#554a3a")
        e13 = Line(pts[1], pts[3], color="#6fa68e")
        e23 = Line(pts[2], pts[3], color="#554a3a")
        self.play(Write(title), ShowCreation(VGroup(e01, e02, e13, e23)), FadeIn(nodes))
        for idx in [0, 1, 3]:
            self.play(nodes[idx][0].animate.set_fill("#d96b43", opacity=0.45), run_time=0.45)
        self.wait(0.7)


class RandomWalkItoScene(TempleSceneBase):
    def construct(self):
        title = Text("Brownian Motion & Ito Diffusion dS = mu S dt + sigma S dW", font_size=26, color="#c9a24d").to_edge(UP)
        axes = Axes((0, 10, 2), (-3, 3, 1), width=9, height=4.5).shift(DOWN * 0.4)
        self.play(Write(title), ShowCreation(axes))
        rng = np.random.default_rng(42)
        for col in ["#c9a24d", "#6fa68e", "#d96b43"]:
            xs = np.linspace(0, 10, 45)
            ys = np.cumsum(rng.normal(0.02, 0.28, size=len(xs)))
            ys = np.clip(ys - ys[0], -2.8, 2.8)
            pts = [axes.c2p(float(x), float(y)) for x, y in zip(xs, ys)]
            path = VMobject(color=col, stroke_width=2.5)
            path.set_points_as_corners(pts)
            self.play(ShowCreation(path), run_time=0.9)
        self.wait(0.7)


class AttentionSoftmaxScene(TempleSceneBase):
    def construct(self):
        title = Text("Scaled Dot-Product Attention: Softmax(QK^T / sqrt(d)) V", font_size=25, color="#c9a24d").to_edge(UP)
        weights = [0.68, 0.19, 0.09, 0.04]
        bars = VGroup(*[
            VGroup(
                Rectangle(width=1.0, height=max(0.25, w * 4.2), color="#c9a24d", fill_color="#6fa68e", fill_opacity=0.65),
                Text(f"{w:.2f}", font_size=20, color="#f2eadc"),
            ).arrange(UP, buff=0.15)
            for w in weights
        ]).arrange(RIGHT, buff=0.55, aligned_edge=DOWN).shift(DOWN * 0.6)
        self.play(Write(title), FadeIn(bars))
        self.play(bars[0][0].animate.set_fill("#d96b43", opacity=0.85), run_time=0.8)
        self.wait(0.8)


class PythonMemoryModelScene(TempleSceneBase):
    def construct(self):
        title = Text("Python Variables: Names Bound to Heap Objects", font_size=28, color="#c9a24d").to_edge(UP)
        name_a = VGroup(Rectangle(width=1.4, height=0.7, color="#c9a24d"), Text("a", font_size=24, color="#f2eadc")).shift(LEFT * 3 + UP * 0.6)
        name_b = VGroup(Rectangle(width=1.4, height=0.7, color="#c9a24d"), Text("b", font_size=24, color="#f2eadc")).shift(LEFT * 3 + DOWN * 0.8)
        obj = VGroup(RoundedRectangle(width=2.1, height=1.1, color="#6fa68e", fill_opacity=0.2), Text("list [1, 2]", font_size=22, color="#f2eadc")).shift(RIGHT * 2)
        arr1 = Arrow(name_a.get_right(), obj.get_left() + UP * 0.2, color="#6fa68e")
        arr2 = Arrow(name_b.get_right(), obj.get_left() + DOWN * 0.2, color="#d96b43")
        self.play(Write(title), FadeIn(name_a), FadeIn(name_b), FadeIn(obj))
        self.play(GrowArrow(arr1), GrowArrow(arr2))
        self.wait(0.8)


class CppPointersRAIIScene(TempleSceneBase):
    def construct(self):
        title = Text("C++ Stack Scope & RAII Deterministic Cleanup", font_size=28, color="#c9a24d").to_edge(UP)
        stack = VGroup(Rectangle(width=2.8, height=1.6, color="#c9a24d"), Text("unique_ptr<T>", font_size=22, color="#f2eadc")).shift(LEFT * 2.8)
        heap = VGroup(RoundedRectangle(width=2.4, height=1.4, color="#6fa68e", fill_opacity=0.2), Text("Heap Buffer", font_size=22, color="#f2eadc")).shift(RIGHT * 2.6)
        arr = Arrow(stack.get_right(), heap.get_left(), color="#6fa68e")
        self.play(Write(title), FadeIn(stack), FadeIn(heap), GrowArrow(arr))
        self.play(heap[0].animate.set_color("#d96b43"), FadeOut(arr), run_time=0.9)
        self.wait(0.7)


class LinearRegressionScene(TempleSceneBase):
    def construct(self):
        title = Text("Ordinary Least Squares: Minimizing Squared Residuals", font_size=27, color="#c9a24d").to_edge(UP)
        axes = Axes((0, 6, 1), (0, 6, 1), width=7.5, height=4.5).shift(DOWN * 0.4)
        pts = [(1, 1.4), (2, 2.1), (3, 3.4), (4, 3.8), (5, 5.1)]
        dots = VGroup(*[Dot(axes.c2p(x, y), color="#f2eadc", radius=0.08) for x, y in pts])
        line = axes.get_graph(lambda x: 0.9 * x + 0.45, color="#c9a24d")
        res = VGroup(*[Line(axes.c2p(x, y), axes.c2p(x, 0.9 * x + 0.45), color="#d96b43") for x, y in pts])
        self.play(Write(title), ShowCreation(axes), FadeIn(dots))
        self.play(ShowCreation(line), ShowCreation(res), run_time=1.2)
        self.wait(0.8)


class DecisionTreeSplitScene(TempleSceneBase):
    def construct(self):
        title = Text("Decision Tree & Gradient Boosted Residuals", font_size=28, color="#c9a24d").to_edge(UP)
        root = VGroup(Rectangle(width=2.4, height=0.8, color="#c9a24d"), Text("x[0] <= 0.5", font_size=20, color="#f2eadc")).shift(UP * 1.3)
        left = VGroup(Rectangle(width=1.9, height=0.75, color="#6fa68e", fill_opacity=0.2), Text("Leaf +0.8", font_size=20, color="#f2eadc")).shift(LEFT * 2.3 + DOWN * 0.6)
        right = VGroup(Rectangle(width=1.9, height=0.75, color="#d96b43", fill_opacity=0.2), Text("Leaf -0.6", font_size=20, color="#f2eadc")).shift(RIGHT * 2.3 + DOWN * 0.6)
        e1 = Line(root.get_bottom(), left.get_top(), color="#c9a24d")
        e2 = Line(root.get_bottom(), right.get_top(), color="#c9a24d")
        self.play(Write(title), FadeIn(root), ShowCreation(e1), ShowCreation(e2), FadeIn(left), FadeIn(right))
        self.wait(0.9)


class MarkowitzFrontierScene(TempleSceneBase):
    def construct(self):
        title = Text("Markowitz Efficient Frontier & Sharpe Tangency", font_size=28, color="#c9a24d").to_edge(UP)
        axes = Axes((0, 0.35, 0.05), (0, 0.20, 0.05), width=8.0, height=4.5).shift(DOWN * 0.4)
        frontier = axes.get_graph(lambda v: 0.03 + 0.48 * np.sqrt(max(v - 0.04, 0.0)), x_range=[0.04, 0.32], color="#6fa68e")
        cml = axes.get_graph(lambda v: 0.02 + 0.52 * v, x_range=[0.0, 0.32], color="#d96b43")
        self.play(Write(title), ShowCreation(axes))
        self.play(ShowCreation(frontier), run_time=1.0)
        self.play(ShowCreation(cml), run_time=0.9)
        self.wait(0.8)


class WalkForwardBacktestScene(TempleSceneBase):
    def construct(self):
        title = Text("Purged Walk-Forward Validation (Zero Lookahead)", font_size=27, color="#c9a24d").to_edge(UP)
        folds = VGroup()
        for f in range(3):
            row = VGroup(
                Rectangle(width=2.2 + f * 0.9, height=0.55, color="#6fa68e", fill_opacity=0.35),
                Rectangle(width=0.35, height=0.55, color="#d96b43", fill_opacity=0.5),
                Rectangle(width=1.2, height=0.55, color="#c9a24d", fill_opacity=0.35),
            ).arrange(RIGHT, buff=0.08)
            folds.add(row)
        folds.arrange(DOWN, buff=0.45, aligned_edge=LEFT).shift(LEFT * 0.8)
        self.play(Write(title), FadeIn(folds, lag_ratio=0.3))
        self.wait(0.9)


class ConvolutionFilterScene(TempleSceneBase):
    def construct(self):
        title = Text("2D Convolution Kernel Sliding Over Feature Map", font_size=27, color="#c9a24d").to_edge(UP)
        grid = VGroup(*[Square(side_length=0.65, color="#c9a24d", fill_opacity=0.08) for _ in range(16)]).arrange_in_grid(4, 4, buff=0.06)
        kernel = SurroundingRectangle(VGroup(grid[0], grid[1], grid[4], grid[5]), color="#d96b43", buff=0.03)
        self.play(Write(title), FadeIn(grid), ShowCreation(kernel))
        self.play(kernel.animate.shift(RIGHT * 0.71), run_time=0.5)
        self.play(kernel.animate.shift(RIGHT * 0.71), run_time=0.5)
        self.play(kernel.animate.shift(DOWN * 0.71 + LEFT * 1.42), run_time=0.6)
        self.wait(0.7)


class DriftPSIScene(TempleSceneBase):
    def construct(self):
        title = Text("Population Stability Index (PSI) & Feature Drift", font_size=27, color="#c9a24d").to_edge(UP)
        axes = Axes((-3, 4, 1), (0, 0.5, 0.1), width=8.5, height=4.2).shift(DOWN * 0.4)
        base = axes.get_graph(lambda x: 0.4 * np.exp(-0.5 * x ** 2), color="#6fa68e")
        shifted = axes.get_graph(lambda x: 0.4 * np.exp(-0.5 * (x - 1.1) ** 2), color="#d96b43")
        self.play(Write(title), ShowCreation(axes))
        self.play(ShowCreation(base), run_time=0.9)
        self.play(TransformFromCopy(base, shifted), run_time=1.0)
        self.wait(0.8)


class SVDDimensionScene(TempleSceneBase):
    def construct(self):
        title = Text("SVD: U Sigma V^T Ellipsoid Axes", font_size=30, color="#c9a24d").to_edge(UP)
        circ = Circle(radius=1.4, color="#6fa68e")
        v1 = Vector([1.4, 0], color="#c9a24d")
        v2 = Vector([0, 1.4], color="#d96b43")
        self.play(Write(title), ShowCreation(circ), GrowArrow(v1), GrowArrow(v2))
        mat = [[1.6, 0.4], [0.2, 0.65]]
        self.play(ApplyMatrix(mat, circ), ApplyMatrix(mat, v1), ApplyMatrix(mat, v2), run_time=1.6)
        self.wait(0.8)


class LatencyTailScene(TempleSceneBase):
    def construct(self):
        title = Text("Serving Tail Latency: P50 vs P99 Queueing", font_size=28, color="#c9a24d").to_edge(UP)
        axes = Axes((0, 10, 2), (0, 1, 0.2), width=8.5, height=4.2).shift(DOWN * 0.4)
        dist = axes.get_graph(lambda x: np.exp(-0.55 * x), color="#6fa68e")
        p99 = DashedLine(axes.c2p(7.5, 0), axes.c2p(7.5, 0.8), color="#d96b43")
        lbl = Text("P99 Tail", font_size=22, color="#d96b43").next_to(p99, UP)
        self.play(Write(title), ShowCreation(axes), ShowCreation(dist))
        self.play(ShowCreation(p99), FadeIn(lbl))
        self.wait(0.8)
