"""
System Design Architecture Scaling Intro — 1 User to 1,000,000 Users
Engine: ManimGL (3Blue1Brown / https://github.com/3b1b/manim), NOT ManimCE.

Run with:
    manimgl scripts/manim/system_design_intro.py SystemDesignScaleIntro -w -m --video_dir public/manim

Coordinate System & Hierarchical Layout Math (16:9 frame: x in [-7.11, +7.11], y in [-4.0, +4.0]):
    - Header Banner:     y = +3.55  (leaves 0.45 units top breathing room)
    - Layer 1 (User):    y = +2.65, x =  0.00
    - Layer 2 (LB/API):  y = +0.90, x =  0.00   (gap dy = 1.75 below User)
    - Layer 3 (Servers): y = -0.85, x = -3.10, 0.00, +3.10  (gap dy = 1.75 below LB; uniform dx = 3.10)
    - Layer 4 (Storage): y = -2.65, x = -2.10 (DB), +2.10 (Cache) (gap dy = 1.80 below Servers)

Vertical spacing note:
    Each node height is roughly 0.8–1.0 units (~0.4–0.5 half-height), so a 1.75–1.80 center-to-center
    vertical spacing guarantees ~0.85 units of clear vertical edge space for arrows & moving packets.
"""

from manimlib import *
import numpy as np


# Exact color palette requested
COL_BG = [0.043, 0.047, 0.063, 1.0]  # Dark gray/black (#0b0c10)
COL_USER = "#58C4DD"                 # Blue
COL_LB = "#FFFF00"                   # Yellow
COL_SERVER = "#83C167"               # Green
COL_DB = "#FC6255"                   # Orange / Coral
COL_CACHE = "#9A72AC"                # Purple (Redis)
COL_PACKET_WHITE = "#FFFFFF"         # Bright white packet
COL_PACKET_RED = "#FF4B4B"           # Glowing red packet
COL_LINK = "#8A93A5"                 # Subtle neutral link stroke


def make_user_node(pos=np.array([0.0, 2.65, 0.0])) -> VGroup:
    """Circle icon + clean sans-serif label grouped in a VGroup."""
    circle = Circle(
        radius=0.46,
        stroke_color=COL_USER,
        stroke_width=3.0,
        fill_color=COL_USER,
        fill_opacity=0.20,
    )
    label = Text("User", font="Sans", font_size=22, color=COL_USER)
    label.move_to(circle.get_center())
    node = VGroup(circle, label).move_to(pos)
    return node


def make_lb_node(pos=np.array([0.0, 0.90, 0.0])) -> VGroup:
    """Rounded rectangle Load Balancer / API Gateway node."""
    box = RoundedRectangle(
        width=2.8,
        height=0.82,
        corner_radius=0.14,
        stroke_color=COL_LB,
        stroke_width=3.0,
        fill_color=COL_LB,
        fill_opacity=0.20,
    )
    label = Text("Load Balancer", font="Sans", font_size=20, color=COL_LB)
    label.move_to(box.get_center())
    return VGroup(box, label).move_to(pos)


def make_server_node(title: str, pos=np.array([0.0, -0.85, 0.0])) -> VGroup:
    """Square-ish App Server node with label inside."""
    box = RoundedRectangle(
        width=1.95,
        height=0.84,
        corner_radius=0.10,
        stroke_color=COL_SERVER,
        stroke_width=3.0,
        fill_color=COL_SERVER,
        fill_opacity=0.20,
    )
    label = Text(title, font="Sans", font_size=19, color=COL_SERVER)
    label.move_to(box.get_center())
    return VGroup(box, label).move_to(pos)


def make_database_node(pos=np.array([-2.10, -2.65, 0.0])) -> VGroup:
    """Clean 2D Cylinder database icon (top ellipse + body + bottom arc)."""
    w, h = 1.65, 0.90
    top_cap = Ellipse(
        width=w,
        height=0.28,
        stroke_color=COL_DB,
        stroke_width=3.0,
        fill_color=COL_DB,
        fill_opacity=0.25,
    ).shift(UP * (h * 0.35))
    body = Rectangle(
        width=w,
        height=h * 0.70,
        stroke_color=COL_DB,
        stroke_width=0.0,
        fill_color=COL_DB,
        fill_opacity=0.20,
    )
    left_edge = Line(
        top_cap.get_left(),
        top_cap.get_left() + DOWN * (h * 0.70),
        stroke_color=COL_DB,
        stroke_width=3.0,
    )
    right_edge = Line(
        top_cap.get_right(),
        top_cap.get_right() + DOWN * (h * 0.70),
        stroke_color=COL_DB,
        stroke_width=3.0,
    )
    bottom_cap = Ellipse(
        width=w,
        height=0.28,
        stroke_color=COL_DB,
        stroke_width=3.0,
        fill_color=COL_DB,
        fill_opacity=0.20,
    ).shift(DOWN * (h * 0.35))
    label = Text("Database", font="Sans", font_size=18, color=COL_DB)
    label.next_to(bottom_cap, DOWN, buff=0.14)
    return VGroup(body, bottom_cap, left_edge, right_edge, top_cap, label).move_to(pos)


def make_cache_node(pos=np.array([2.10, -2.65, 0.0])) -> VGroup:
    """Redis Cache node using a crisp rounded square + label below."""
    box = RoundedRectangle(
        width=1.65,
        height=0.88,
        corner_radius=0.14,
        stroke_color=COL_CACHE,
        stroke_width=3.0,
        fill_color=COL_CACHE,
        fill_opacity=0.20,
    )
    inner = Text("REDIS", font="Sans", font_size=20, color=COL_CACHE)
    inner.move_to(box.get_center())
    label = Text("Cache", font="Sans", font_size=18, color=COL_CACHE)
    label.next_to(box, DOWN, buff=0.14)
    return VGroup(box, inner, label).move_to(pos)


def make_packet(color=COL_PACKET_WHITE, radius=0.075) -> VGroup:
    """Glowing data packet = bright core dot + translucent outer halo."""
    halo = Dot(radius=radius * 2.2, color=color, fill_opacity=0.28)
    core = Dot(radius=radius, color=color, fill_opacity=1.0)
    return VGroup(halo, core)


class SystemDesignScaleIntro(Scene):
    def construct(self):
        # 2D orthographic view looking straight down the Z axis
        self.camera.background_rgba = COL_BG
        self.camera.frame.reorient(0, 0)

        # Header title & dynamic user-count badge
        title = Text(
            "System Design: Scaling 1 -> 1,000,000 Users",
            font="Sans",
            font_size=30,
            color="#FFFFFF",
        ).move_to(np.array([0.0, 3.55, 0.0]))

        STAGE_POS = np.array([-6.65, 2.85, 0.0])

        def make_stage(text: str, color: str) -> Text:
            return Text(text, font="Sans", font_size=18, color=color).move_to(
                STAGE_POS, aligned_edge=LEFT
            )

        stage_label = make_stage("1 User · Single Server", COL_USER)

        # Precomputed anchor coordinates (exact hierarchical layers)
        USER_POS = np.array([0.0, 2.65, 0.0])
        LB_POS = np.array([0.0, 0.90, 0.0])
        SRV_Y = -0.85
        SRV_POS_SINGLE = np.array([0.0, SRV_Y, 0.0])
        SRV_POSITIONS = [
            np.array([-3.10, SRV_Y, 0.0]),
            np.array([0.00, SRV_Y, 0.0]),
            np.array([3.10, SRV_Y, 0.0]),
        ]
        DB_POS = np.array([-2.10, -2.65, 0.0])
        CACHE_POS = np.array([2.10, -2.65, 0.0])

        # ------------------------------------------------------------------
        # STEP 1: Fade in single User and single App Server, draw direct line
        # ------------------------------------------------------------------
        user_node = make_user_node(USER_POS)
        single_server = make_server_node("App Server", SRV_POS_SINGLE)
        direct_line = Line(
            user_node.get_bottom(),
            single_server.get_top(),
            stroke_color=COL_LINK,
            stroke_width=2.6,
        )

        self.play(Write(title), FadeIn(stage_label), run_time=1.0)
        self.play(FadeIn(user_node), FadeIn(single_server), run_time=1.0)
        self.play(ShowCreation(direct_line), run_time=0.8)
        self.wait(0.4)

        # ------------------------------------------------------------------
        # STEP 2: Single glowing Data Packet moving User -> Server
        # ------------------------------------------------------------------
        pkt1 = make_packet(COL_PACKET_WHITE).move_to(direct_line.get_start())
        self.play(FadeIn(pkt1), run_time=0.25)
        self.play(MoveAlongPath(pkt1, direct_line), run_time=1.1, rate_func=smooth)
        self.play(FadeOut(pkt1), run_time=0.2)
        self.wait(0.3)

        # ------------------------------------------------------------------
        # STEP 3: Scale Up — Transform single server into VGroup of 3 servers
        # ------------------------------------------------------------------
        stage_3 = make_stage("10,000 Users · 3 Servers", COL_SERVER)

        server_1 = make_server_node("Server 1", SRV_POSITIONS[0])
        server_2 = make_server_node("Server 2", SRV_POSITIONS[1])
        server_3 = make_server_node("Server 3", SRV_POSITIONS[2])
        server_cluster = VGroup(server_1, server_2, server_3)

        self.play(
            Transform(stage_label, stage_3),
            FadeOut(direct_line),
            ReplacementTransform(single_server, server_cluster),
            run_time=1.4,
        )
        self.wait(0.4)

        # ------------------------------------------------------------------
        # STEP 4: Fade in Load Balancer & route User -> LB -> 3 App Servers
        # ------------------------------------------------------------------
        stage_4 = make_stage("100,000 Users · Load Balancer", COL_LB)

        lb_node = make_lb_node(LB_POS)
        line_user_lb = Line(
            user_node.get_bottom(),
            lb_node.get_top(),
            stroke_color=COL_USER,
            stroke_width=2.8,
        )
        lb_to_servers = VGroup(*[
            Line(
                lb_node.get_bottom(),
                srv.get_top(),
                stroke_color=COL_LB,
                stroke_width=2.4,
            )
            for srv in server_cluster
        ])

        self.play(
            Transform(stage_label, stage_4),
            FadeIn(lb_node),
            run_time=1.0,
        )
        self.play(
            ShowCreation(line_user_lb),
            ShowCreation(lb_to_servers, lag_ratio=0.2),
            run_time=1.1,
        )
        self.wait(0.4)

        # ------------------------------------------------------------------
        # STEP 5: Introduce Database & Cache (Redis) at the bottom layer
        # ------------------------------------------------------------------
        stage_5 = make_stage("500,000 Users · DB + Cache", COL_CACHE)

        db_node = make_database_node(DB_POS)
        cache_node = make_cache_node(CACHE_POS)

        # Route each server's bottom edge cleanly to the top edge of DB and Cache
        # db_node[4] is top_cap ellipse; cache_node[0] is rounded rectangle body
        server_to_db = VGroup(*[
            Line(
                srv.get_bottom(),
                db_node[4].get_top(),
                stroke_color=COL_DB,
                stroke_width=1.8,
                stroke_opacity=0.80,
            )
            for srv in server_cluster
        ])
        server_to_cache = VGroup(*[
            Line(
                srv.get_bottom(),
                cache_node[0].get_top(),
                stroke_color=COL_CACHE,
                stroke_width=1.8,
                stroke_opacity=0.80,
            )
            for srv in server_cluster
        ])

        self.play(
            Transform(stage_label, stage_5),
            FadeIn(db_node),
            FadeIn(cache_node),
            run_time=1.2,
        )
        self.play(
            ShowCreation(server_to_db, lag_ratio=0.15),
            ShowCreation(server_to_cache, lag_ratio=0.15),
            run_time=1.2,
        )
        self.wait(0.4)

        # ------------------------------------------------------------------
        # STEP 6: Continuous High-Traffic Flow (1,000,000 Users Simulation)
        # ------------------------------------------------------------------
        stage_6 = make_stage("1,000,000 Users · High Traffic", COL_PACKET_RED)
        self.play(Transform(stage_label, stage_6), run_time=0.6)

        # 3 rapid waves of overlapping packets flowing User -> LB -> Servers -> DB & Cache
        for wave in range(3):
            pkt_in = make_packet(COL_PACKET_WHITE, 0.08)
            self.play(MoveAlongPath(pkt_in, line_user_lb), run_time=0.45, rate_func=linear)
            self.remove(pkt_in)

            pkts_mid = [make_packet(COL_PACKET_WHITE, 0.07) for _ in range(3)]
            self.play(
                *[MoveAlongPath(pkts_mid[i], lb_to_servers[i]) for i in range(3)],
                run_time=0.50,
                rate_func=linear,
            )
            for p in pkts_mid:
                self.remove(p)

            # Alternate glowing red (DB writes) and bright white (Cache hits)
            pkts_db = [make_packet(COL_PACKET_RED, 0.068) for _ in range(3)]
            pkts_cache = [make_packet(COL_PACKET_WHITE, 0.068) for _ in range(3)]
            self.play(
                *[MoveAlongPath(pkts_db[i], server_to_db[i]) for i in range(3)],
                *[MoveAlongPath(pkts_cache[i], server_to_cache[i]) for i in range(3)],
                run_time=0.62,
                rate_func=linear,
            )
            for p in pkts_db + pkts_cache:
                self.remove(p)

        self.wait(1.0)
