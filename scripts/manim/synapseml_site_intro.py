r"""
SynapseML — Relaxed ~60s Zachary Huang-Style Intro Video (1080p ManimGL)
Engine: ManimGL (3Blue1Brown / https://github.com/3b1b/manim), NOT ManimCE.

Unhurried pacing tuned for natural conversational Hinglish voiceover:
- Beat 1 (0 - ~8.5s):   The real struggle (10 tabs, PDFs, confusion)
- Beat 2 (8.5 - ~17.5s): SynapseML & 3 tracks (AI/ML, Quant, CP)
- Beat 3 (17.5 - ~26s): 12 Schools (L1 Beginner -> L4 Research)
- Beat 4 (26 - ~36.5s): Custom track-specific routing paths
- Beat 5 (36.5 - ~46s): Real deep topics inside each track
- Beat 6 (46 - ~55s):   4-step learning loop (Intuition -> Visual -> Code -> 3D Temple)
- Beat 7 (55 - ~62s):   Clean gold-framed SynapseML finale
"""

from manimlib import *
import numpy as np


COL_BG = [0.031, 0.035, 0.051, 1.0]  # #08090d
COL_GRID = "#1D2436"
COL_BLUE = "#58C4DD"
COL_YELLOW = "#F7D154"
COL_GREEN = "#83C167"
COL_ORANGE = "#FC6255"
COL_PURPLE = "#B07EE8"
COL_GOLD = "#DFB95E"
COL_WHITE = "#F7F9FC"
COL_MUTED = "#8A95A8"
COL_LINK = "#3D4A66"


def make_grid(x_range=(-8.5, 8.5, 1.36), y_range=(-5.0, 5.0, 1.13)) -> VGroup:
    lines = VGroup()
    for x in np.arange(x_range[0], x_range[1] + 0.01, x_range[2]):
        lines.add(Line([x, y_range[0], 0], [x, y_range[1], 0],
                       stroke_color=COL_GRID, stroke_width=0.9, stroke_opacity=0.40))
    for y in np.arange(y_range[0], y_range[1] + 0.01, y_range[2]):
        lines.add(Line([x_range[0], y, 0], [x_range[1], y, 0],
                       stroke_color=COL_GRID, stroke_width=0.9, stroke_opacity=0.40))
    return lines


def make_packet(color: str = COL_WHITE, radius: float = 0.064) -> VGroup:
    return VGroup(
        Dot(radius=radius * 3.0, color=color, fill_opacity=0.14),
        Dot(radius=radius * 1.75, color=color, fill_opacity=0.38),
        Dot(radius=radius, color=COL_WHITE, fill_opacity=1.0),
    )


def make_ripple(center, color: str, radius: float = 0.55) -> Circle:
    return Circle(
        radius=radius,
        stroke_color=color,
        stroke_width=3.2,
        stroke_opacity=0.95,
        fill_opacity=0.0,
    ).move_to(center)


def pulse_anim(target, color: str, scale_up: float = 1.10, ripple_r: float = 0.72):
    ring = Circle(
        radius=0.14,
        stroke_color=color,
        stroke_width=3.0,
        stroke_opacity=0.9,
        fill_opacity=0.0,
    ).move_to(target.get_center())
    return ring, AnimationGroup(
        ring.animate.scale(ripple_r / 0.14).set_stroke(opacity=0.0),
        Indicate(target, scale_factor=scale_up, color=color),
        lag_ratio=0.0,
    )


def make_pill(text: str, color: str, w: float = 2.2, h: float = 0.62, font_size: int = 16,
              fill_opacity: float = 0.18, stroke_width: float = 2.5) -> VGroup:
    rect = RoundedRectangle(
        width=w, height=h, corner_radius=0.13,
        stroke_color=color, stroke_width=stroke_width,
        fill_color=color, fill_opacity=fill_opacity,
    )
    lbl = Text(text, font="Sans", font_size=font_size, color=COL_WHITE).move_to(rect.get_center())
    return VGroup(rect, lbl)


def make_user_icon(label_text: str = "You", color: str = COL_BLUE) -> VGroup:
    ring = Circle(radius=0.46, stroke_color=color, stroke_width=2.9, fill_color=color, fill_opacity=0.18)
    head = Circle(radius=0.125, stroke_color=color, stroke_width=2.2, fill_color=color, fill_opacity=0.40).shift(UP * 0.115)
    body = Arc(radius=0.21, start_angle=0.12 * PI, angle=0.76 * PI,
               stroke_color=color, stroke_width=2.5).shift(DOWN * 0.255)
    lbl = Text(label_text, font="Sans", font_size=15, color=COL_WHITE).next_to(ring, DOWN, buff=0.12)
    return VGroup(ring, head, body, lbl)


def make_topic_card(title: str, topics: list[str], color: str, w: float = 3.78) -> VGroup:
    header = make_pill(title, color, w, 0.62, 17, fill_opacity=0.26, stroke_width=2.8)
    items = VGroup(*[
        make_pill(t, color, w, 0.60, 14, fill_opacity=0.14, stroke_width=1.9)
        for t in topics
    ]).arrange(DOWN, buff=0.26)
    items.next_to(header, DOWN, buff=0.32)
    connectors = VGroup(*[
        Line(header.get_bottom() if i == 0 else items[i - 1].get_bottom(),
             items[i].get_top(),
             stroke_color=color, stroke_width=2.0, stroke_opacity=0.80)
        for i in range(len(items))
    ])
    return VGroup(header, connectors, items)


def make_icon_node(icon_type: str, title: str, sub: str, color: str, w: float = 2.75) -> VGroup:
    box = RoundedRectangle(
        width=w, height=1.18, corner_radius=0.15,
        stroke_color=color, stroke_width=2.7, fill_color=color, fill_opacity=0.18,
    )
    if icon_type == "math":
        glyph = Text("f(x)", font="Sans", font_size=20, color=color)
    elif icon_type == "play":
        glyph = Polygon([-0.15, 0.17, 0], [-0.15, -0.17, 0], [0.19, 0.0, 0],
                        stroke_color=color, stroke_width=2.2, fill_color=color, fill_opacity=0.60)
    elif icon_type == "code":
        glyph = Text("</>", font="Sans", font_size=19, color=color)
    else:
        roof = Line([-0.27, 0.19, 0], [0.27, 0.19, 0], stroke_color=color, stroke_width=3.2)
        beam = Line([-0.21, 0.09, 0], [0.21, 0.09, 0], stroke_color=color, stroke_width=2.1)
        p1 = Line([-0.13, 0.19, 0], [-0.13, -0.08, 0], stroke_color=color, stroke_width=2.3)
        p2 = Line([0.13, 0.19, 0], [0.13, -0.08, 0], stroke_color=color, stroke_width=2.3)
        glyph = VGroup(roof, beam, p1, p2)

    glyph.move_to(box.get_top() + DOWN * 0.31)
    t1 = Text(title, font="Sans", font_size=16, color=COL_WHITE).move_to(box.get_center() + DOWN * 0.05)
    t2 = Text(sub, font="Sans", font_size=12, color=COL_MUTED).move_to(box.get_bottom() + UP * 0.22)
    return VGroup(box, glyph, t1, t2)


def make_hud(step_text: str, step_color: str, right_text: str, right_color: str) -> tuple[VGroup, Text]:
    dot = Dot(radius=0.072, color=step_color)
    lbl = Text(step_text, font="Sans", font_size=16, color=COL_WHITE)
    left = VGroup(dot, lbl).arrange(RIGHT, buff=0.14).move_to([-6.65, 3.55, 0], aligned_edge=LEFT)
    right = Text(right_text, font="Sans", font_size=15, color=right_color).move_to([6.65, 3.55, 0], aligned_edge=RIGHT)
    return left, right


class SynapseMLSiteIntro(Scene):
    def construct(self):
        self.camera.background_rgba = COL_BG
        frame = self.camera.frame
        frame.reorient(0, 0)

        self.add(make_grid())
        hud_line = Line([-6.8, 3.22, 0], [6.8, 3.22, 0], stroke_color="#252E44", stroke_width=1.5)
        hud_left, hud_right = make_hud("01 · THE STRUGGLE", COL_ORANGE, "SynapseML", COL_GOLD)

        prog_bg = Line([-6.65, -3.62, 0], [6.65, -3.62, 0], stroke_color="#1F273A", stroke_width=3.2)
        prog_fill = Line([-6.65, -3.62, 0], [-6.1, -3.62, 0], stroke_color=COL_ORANGE, stroke_width=3.4)
        self.add(prog_bg)

        def set_progress(frac: float, color: str = COL_GOLD):
            x_end = -6.65 + (13.3 * frac)
            return Line([-6.65, -3.62, 0], [x_end, -3.62, 0], stroke_color=color, stroke_width=3.4)

        # ==================================================================
        # BEAT 1 (0 -> ~9.0s): The real struggle (unhurried)
        # ==================================================================
        self.play(
            ShowCreation(hud_line),
            FadeIn(hud_left),
            FadeIn(hud_right),
            ShowCreation(prog_fill),
            run_time=1.0,
        )

        learner = make_user_icon("You", COL_BLUE).move_to([-4.65, 0.15, 0])
        scattered = VGroup(
            make_pill("10 YouTube Tabs", COL_MUTED, 2.75, 0.56, 14).move_to([0.35, 1.50, 0]),
            make_pill("Random PDFs", COL_MUTED, 2.75, 0.56, 14).move_to([0.35, 0.60, 0]),
            make_pill("Zero Roadmap", COL_ORANGE, 2.75, 0.56, 14).move_to([0.35, -0.30, 0]),
            make_pill("Full Confusion", COL_ORANGE, 2.75, 0.56, 14).move_to([0.35, -1.20, 0]),
        )
        tangle = VGroup(*[
            Line(learner[0].get_right(), s.get_left(), stroke_color=COL_LINK, stroke_width=1.9)
            for s in scattered
        ])

        self.play(GrowFromCenter(learner), run_time=0.9)
        self.play(
            ShowCreation(tangle, lag_ratio=0.18),
            LaggedStartMap(GrowFromCenter, scattered, lag_ratio=0.18),
            run_time=2.2,
        )

        pk_chaos = [make_packet(COL_ORANGE, 0.060) for _ in range(4)]
        self.play(
            *[MoveAlongPath(pk_chaos[i], tangle[i]) for i in range(4)],
            frame.animate.scale(0.97),
            run_time=1.4,
            rate_func=smooth,
        )
        self.remove(*pk_chaos)
        self.wait(2.8)  # Comfortable listening hold

        # ==================================================================
        # BEAT 2 (~8.3 -> ~17.5s): SynapseML & 3 Tracks
        # ==================================================================
        l2, r2 = make_hud("02 · ONE CLEAN PLACE", COL_GOLD, "3 Mastery Tracks", COL_WHITE)
        router = make_pill("SynapseML", COL_GOLD, 2.85, 1.0, 21, fill_opacity=0.24, stroke_width=3.0).move_to([-0.95, 0.15, 0])
        r_arrow = Arrow(learner[0].get_right(), router.get_left(), buff=0.08, stroke_color=COL_BLUE, stroke_width=2.9)

        self.play(
            Transform(hud_left, l2),
            Transform(hud_right, r2),
            Transform(prog_fill, set_progress(0.20, COL_GOLD)),
            FadeOut(tangle),
            ReplacementTransform(scattered, router),
            ShowCreation(r_arrow),
            frame.animate.scale(1.0 / 0.97),
            run_time=1.6,
        )

        ring_r, pulse_r = pulse_anim(router, COL_GOLD, 1.09, 1.15)
        self.add(ring_r)
        tr_ml = make_pill("AI / ML Track", COL_GREEN, 2.80, 0.74, 16).move_to([3.55, 1.48, 0])
        tr_q = make_pill("Quant Finance", COL_YELLOW, 2.80, 0.74, 16).move_to([3.55, 0.15, 0])
        tr_cp = make_pill("Competitive Prog.", COL_BLUE, 2.80, 0.74, 16).move_to([3.55, -1.18, 0])
        tracks = VGroup(tr_ml, tr_q, tr_cp)
        tr_lines = VGroup(
            Line(router.get_right(), tr_ml.get_left(), stroke_color=COL_GREEN, stroke_width=2.5),
            Line(router.get_right(), tr_q.get_left(), stroke_color=COL_YELLOW, stroke_width=2.5),
            Line(router.get_right(), tr_cp.get_left(), stroke_color=COL_BLUE, stroke_width=2.5),
        )

        self.play(
            pulse_r,
            ShowCreation(tr_lines, lag_ratio=0.16),
            LaggedStartMap(GrowFromCenter, tracks, lag_ratio=0.16),
            run_time=1.8,
        )
        self.remove(ring_r)

        for _ in range(2):
            p0 = make_packet(COL_WHITE, 0.072)
            self.play(MoveAlongPath(p0, r_arrow), run_time=0.65, rate_func=linear)
            self.remove(p0)
            p_tr = [make_packet(c, 0.068) for c in [COL_GREEN, COL_YELLOW, COL_BLUE]]
            self.play(*[MoveAlongPath(p_tr[i], tr_lines[i]) for i in range(3)], run_time=0.80, rate_func=linear)
            self.remove(*p_tr)
            rings = [make_ripple(t.get_center(), c, 0.18) for t, c in zip(tracks, [COL_GREEN, COL_YELLOW, COL_BLUE])]
            self.add(*rings)
            self.play(*[r.animate.scale(4.5).set_stroke(opacity=0.0) for r in rings], run_time=0.55)
            self.remove(*rings)
        self.wait(1.8)

        # ==================================================================
        # BEAT 3 (~17.5 -> ~26.2s): The 12 Schools (L1 -> L4)
        # ==================================================================
        l3, r3 = make_hud("03 · 12-SCHOOL ROADMAP", COL_BLUE, "L1 Zero → L4 Research", COL_GREEN)
        self.play(
            Transform(hud_left, l3),
            Transform(hud_right, r3),
            Transform(prog_fill, set_progress(0.40, COL_BLUE)),
            FadeOut(VGroup(learner, r_arrow, tr_lines)),
            router.animate.scale(0.68).move_to([-4.95, 0.35, 0]),
            tracks.animate.scale(0.68).move_to([4.95, 0.35, 0]),
            run_time=1.25,
        )

        school_specs = [
            ("01 Math", COL_GOLD), ("02 Python", COL_GREEN), ("03 C++", COL_BLUE), ("04 DSA", COL_BLUE),
            ("05 CP", COL_BLUE), ("06 Data Sci", COL_GREEN), ("07 ML", COL_GREEN), ("08 Deep L.", COL_PURPLE),
            ("09 Quant", COL_YELLOW), ("10 Agents", COL_PURPLE), ("11 Testing", COL_ORANGE), ("12 Deploy", COL_ORANGE),
        ]
        schools = VGroup(*[make_pill(name, col, 1.72, 0.62, 13, fill_opacity=0.22) for name, col in school_specs])
        schools.arrange_in_grid(3, 4, h_buff=0.22, v_buff=0.30).move_to([0.0, 0.38, 0])

        in_edges = VGroup(*[
            Line(router.get_right(), schools[r * 4].get_left(),
                 stroke_color=COL_GOLD, stroke_width=1.7, stroke_opacity=0.7)
            for r in range(3)
        ])
        out_edges = VGroup(*[
            Line(schools[r * 4 + 3].get_right(), tracks[r].get_left(),
                 stroke_color=c, stroke_width=1.7, stroke_opacity=0.7)
            for r, c in enumerate([COL_GREEN, COL_YELLOW, COL_BLUE])
        ])

        self.play(LaggedStartMap(GrowFromCenter, schools, lag_ratio=0.08), run_time=2.4)
        self.play(ShowCreation(in_edges), ShowCreation(out_edges), run_time=1.1)

        lvl_bar = VGroup(
            make_pill("L1 Beginner", COL_BLUE, 1.92, 0.48, 13),
            make_pill("L2 Core", COL_GREEN, 1.92, 0.48, 13),
            make_pill("L3 Advanced", COL_YELLOW, 1.92, 0.48, 13),
            make_pill("L4 Research", COL_ORANGE, 1.92, 0.48, 13),
        ).arrange(RIGHT, buff=0.34).move_to([0.0, -2.05, 0])
        lvl_arrows = VGroup(*[
            Arrow(lvl_bar[i].get_right(), lvl_bar[i + 1].get_left(), buff=0.04,
                  stroke_color=COL_MUTED, stroke_width=1.9)
            for i in range(3)
        ])
        self.play(
            LaggedStartMap(GrowFromCenter, lvl_bar, lag_ratio=0.14),
            ShowCreation(lvl_arrows, lag_ratio=0.20),
            run_time=1.9,
        )
        self.wait(2.1)

        # ==================================================================
        # BEAT 4 (~26.2 -> ~36.8s): Track-Specific Paths (Relaxed Traces)
        # ==================================================================
        l4, r4 = make_hud("04 · YOUR OWN PATH", COL_YELLOW, "3 Custom Routes", COL_YELLOW)
        self.play(
            Transform(hud_left, l4),
            Transform(hud_right, r4),
            Transform(prog_fill, set_progress(0.56, COL_YELLOW)),
            frame.animate.scale(0.96),
            run_time=0.8,
        )

        def trace_route(indices: list[int], color: str, label_txt: str):
            pts = [router.get_right()] + [schools[idx].get_center() for idx in indices]
            route_lines = VGroup(*[
                Line(pts[i], pts[i + 1], stroke_color=color, stroke_width=3.5, stroke_opacity=0.88)
                for i in range(len(pts) - 1)
            ])
            tag = make_pill(label_txt, color, 5.1, 0.50, 13, fill_opacity=0.25).move_to([0.0, 2.38, 0])
            pkt = make_packet(color, 0.088)
            self.play(GrowFromCenter(tag), ShowCreation(route_lines), run_time=0.85)
            self.bring_to_front(schools, pkt)
            for seg, idx in zip(route_lines, indices):
                self.play(
                    MoveAlongPath(pkt, seg),
                    Indicate(schools[idx], scale_factor=1.08, color=color),
                    run_time=0.34,
                    rate_func=linear,
                )
            self.wait(0.35)
            self.play(FadeOut(route_lines), FadeOut(pkt), FadeOut(tag), run_time=0.4)

        trace_route([1, 0, 5, 6, 7, 9], COL_GREEN, "AI / ML: Python → Math → Data → ML → DL → Agents")
        trace_route([0, 1, 2, 8, 6, 10], COL_YELLOW, "Quant: Math → Python → C++ → Quant → ML → Test")
        trace_route([2, 3, 4, 0, 10], COL_BLUE, "CP: C++ → DSA → CP → Math → Testing")

        # ==================================================================
        # BEAT 5 (~36.8 -> ~46.5s): Real Deep Topics
        # ==================================================================
        l5, r5 = make_hud("05 · REAL DEPTH, NO FLUFF", COL_GREEN, "Theory + Practice", COL_WHITE)
        self.play(
            Transform(hud_left, l5),
            Transform(hud_right, r5),
            Transform(prog_fill, set_progress(0.72, COL_GREEN)),
            FadeOut(VGroup(schools, in_edges, out_edges, lvl_bar, lvl_arrows, router, tracks)),
            frame.animate.scale(1.0 / 0.96),
            run_time=1.1,
        )

        col_ml = make_topic_card(
            "AI / Machine Learning",
            ["Linear Algebra & Backprop", "Transformers & LLMs", "Multi-Agent Systems"],
            COL_GREEN,
        ).move_to([-4.25, -0.10, 0])
        col_q = make_topic_card(
            "Quantitative Finance",
            ["Options & Black-Scholes", "Stochastic Calculus", "Order Books & AMMs"],
            COL_YELLOW,
        ).move_to([0.0, -0.10, 0])
        col_cp = make_topic_card(
            "Competitive Programming",
            ["Dynamic Programming", "Graphs & Network Flow", "Segment & Fenwick Trees"],
            COL_BLUE,
        ).move_to([4.25, -0.10, 0])

        self.play(
            LaggedStartMap(GrowFromCenter, VGroup(col_ml, col_q, col_cp), lag_ratio=0.18),
            run_time=2.2,
        )

        for _ in range(2):
            pks = [make_packet(c, 0.072) for c in [COL_GREEN, COL_YELLOW, COL_BLUE]]
            down_lines = [
                Line(card[0].get_bottom(), card[2][-1].get_bottom())
                for card in (col_ml, col_q, col_cp)
            ]
            self.play(*[MoveAlongPath(pks[i], down_lines[i]) for i in range(3)], run_time=1.25, rate_func=linear)
            self.remove(*pks)
            rings = [
                make_ripple(card[2][-1].get_center(), c, 0.22)
                for card, c in zip((col_ml, col_q, col_cp), [COL_GREEN, COL_YELLOW, COL_BLUE])
            ]
            self.add(*rings)
            self.play(*[r.animate.scale(4.2).set_stroke(opacity=0.0) for r in rings], run_time=0.55)
            self.remove(*rings)
        self.wait(2.2)

        # ==================================================================
        # BEAT 6 (~46.5 -> ~55.5s): 4-Step Concept Loop
        # ==================================================================
        l6, r6 = make_hud("06 · HOW YOU LEARN", COL_PURPLE, "4-Step Loop", COL_GOLD)
        self.play(
            Transform(hud_left, l6),
            Transform(hud_right, r6),
            Transform(prog_fill, set_progress(0.88, COL_PURPLE)),
            FadeOut(VGroup(col_ml, col_q, col_cp)),
            run_time=1.0,
        )

        s1 = make_icon_node("math", "Intuition & Math", "Plain Language + Proofs", COL_BLUE).move_to([-4.75, 0.20, 0])
        s2 = make_icon_node("play", "Visual Animation", "Interactive ManimGL", COL_PURPLE).move_to([-1.58, 0.20, 0])
        s3 = make_icon_node("code", "Live Coding", "Run Python & C++", COL_GREEN).move_to([1.58, 0.20, 0])
        s4 = make_icon_node("temple", "3D Temple", "Forge the Katana", COL_GOLD).move_to([4.75, 0.20, 0])
        steps = VGroup(s1, s2, s3, s4)
        step_cols = [COL_BLUE, COL_PURPLE, COL_GREEN, COL_GOLD]

        step_arrows = VGroup(*[
            Arrow(steps[i].get_right(), steps[i + 1].get_left(), buff=0.06,
                  stroke_color=COL_WHITE, stroke_width=2.5)
            for i in range(3)
        ])

        self.play(
            LaggedStartMap(GrowFromCenter, steps, lag_ratio=0.18),
            ShowCreation(step_arrows, lag_ratio=0.22),
            run_time=2.2,
        )

        pkt = make_packet(COL_GOLD, 0.09)
        for i in range(3):
            self.play(MoveAlongPath(pkt, step_arrows[i]), run_time=0.62, rate_func=linear)
            ring, anim = pulse_anim(steps[i + 1], step_cols[i + 1], 1.09, 0.95)
            self.add(ring)
            self.play(anim, run_time=0.52)
            self.remove(ring)
        self.play(FadeOut(pkt), run_time=0.3)

        caption = make_pill(
            "Simple Intuition → Visual Math → Live Code → Mastery",
            COL_GOLD, 7.6, 0.56, 15, fill_opacity=0.15,
        ).move_to([0.0, -1.75, 0])
        self.play(GrowFromCenter(caption), run_time=1.0)
        self.wait(1.8)

        # ==================================================================
        # BEAT 7 (~55.5 -> ~63s): Grand Finale
        # ==================================================================
        l7, r7 = make_hud("SYNAPSEML", COL_GOLD, "Welcome In", COL_WHITE)
        self.play(
            Transform(hud_left, l7),
            Transform(hud_right, r7),
            Transform(prog_fill, set_progress(1.0, COL_GOLD)),
            FadeOut(VGroup(steps, step_arrows, caption)),
            run_time=1.0,
        )

        frame_box = RoundedRectangle(
            width=8.85, height=3.9, corner_radius=0.22,
            stroke_color=COL_GOLD, stroke_width=3.0, fill_color=COL_GOLD, fill_opacity=0.06,
        ).move_to([0, 0.0, 0])
        title = Text("SynapseML", font="Sans", font_size=70, color=COL_GOLD).move_to([0, 0.72, 0])
        subtitle = Text(
            "AI / ML  ·  Quantitative Finance  ·  Competitive Programming",
            font="Sans", font_size=21, color=COL_WHITE,
        ).next_to(title, DOWN, buff=0.38)
        footer = make_pill(
            "12 Schools  ·  Visual Math  ·  Live Code  ·  3D Temple",
            COL_BLUE, 6.2, 0.62, 18,
        ).next_to(subtitle, DOWN, buff=0.42)

        self.play(ShowCreation(frame_box), Write(title), run_time=1.6)
        self.play(GrowFromCenter(subtitle), GrowFromCenter(footer), run_time=1.1)

        comet1 = make_packet(COL_GOLD, 0.088)
        ring_end = make_ripple(ORIGIN, COL_GOLD, 0.35)
        self.add(ring_end)
        self.play(
            MoveAlongPath(comet1, frame_box),
            ring_end.animate.scale(14.0).set_stroke(opacity=0.0),
            run_time=3.0,
            rate_func=linear,
        )
        self.remove(ring_end)
        self.play(FadeOut(comet1), run_time=0.4)
        self.wait(2.2)
