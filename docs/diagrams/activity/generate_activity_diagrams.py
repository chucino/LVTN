"""
Trình sinh 9 Sơ đồ hoạt động UML phân làn trách nhiệm (Swimlane Activity Diagrams)
cho hệ thống NextCode — bám sát ký hiệu Bảng 3.27 và phong cách trình bày học thuật.
Xuất đồng thời SVG vector sắc nét và PNG độ phân giải cao (scale 2x qua Chrome headless).
"""

from __future__ import annotations

import html
import math
import subprocess
import tempfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Literal

from PIL import Image

OUT_DIR = Path(__file__).resolve().parent
CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]

NodeKind = Literal["start", "end", "action", "decision", "merge", "fork", "join"]
Anchor = Literal["top", "bottom", "left", "right"]


@dataclass
class Node:
    id: str
    lane: int
    y: float
    kind: NodeKind
    lines: list[str] = field(default_factory=list)
    w: float | None = None
    h: float | None = None
    dx: float = 0.0
    span_lanes: tuple[int, int] | None = None


@dataclass
class Edge:
    src: str
    dst: str
    src_anchor: Anchor = "bottom"
    dst_anchor: Anchor = "top"
    label: str = ""
    via_x: float | None = None
    via_y: float | None = None
    waypoints: list[tuple[float, float]] | None = None
    label_pos: tuple[float, float] | None = None
    label_offset: tuple[float, float] = (0.0, 0.0)


@dataclass
class DiagramSpec:
    filename: str
    title: str
    lanes: list[str]
    lane_width: float
    body_height: float
    nodes: list[Node]
    edges: list[Edge]


HEADER_H = 44
PAD = 12
FONT_FAMILY = "'Times New Roman', Georgia, serif"

STROKE_MAIN = "#334155"
STROKE_LANE = "#b8c2cc"
FILL_HEADER = "#edf1f4"
TEXT_COLOR = "#0f172a"
TEXT_MUTED = "#1e293b"


def node_dims(node: Node, lane_width: float) -> tuple[float, float]:
    if node.kind == "start":
        return (20.0, 20.0)
    if node.kind == "end":
        return (24.0, 24.0)
    if node.kind == "merge":
        return (22.0, 22.0)
    if node.kind in ("fork", "join"):
        if node.span_lanes:
            s, e = node.span_lanes
            w = (e - s + 1) * lane_width * 0.74
        else:
            w = node.w or (lane_width * 0.72)
        return (w, 6.0)
    if node.kind == "decision":
        w = node.w or min(lane_width - 28, 196.0)
        h = node.h or (60.0 + max(0, len(node.lines) - 2) * 16.0)
        return (w, h)
    w = node.w or (lane_width - 42)
    line_count = max(1, len(node.lines))
    h = node.h or (22.0 + line_count * 19.0)
    return (w, h)


def node_center(node: Node, lane_width: float) -> tuple[float, float]:
    if node.span_lanes:
        s, e = node.span_lanes
        cx = PAD + ((s + e + 1) / 2.0) * lane_width + node.dx
    else:
        cx = PAD + (node.lane + 0.5) * lane_width + node.dx
    cy = PAD + HEADER_H + node.y
    return (cx, cy)


def anchor_point(
    node: Node, anchor: Anchor, lane_width: float, offset_x: float = 0.0
) -> tuple[float, float]:
    cx, cy = node_center(node, lane_width)
    w, h = node_dims(node, lane_width)
    if anchor == "top":
        return (cx + offset_x, cy - h / 2.0)
    if anchor == "bottom":
        return (cx + offset_x, cy + h / 2.0)
    if anchor == "left":
        return (cx - w / 2.0, cy)
    if anchor == "right":
        return (cx + w / 2.0, cy)
    return (cx, cy)


def dedupe_points(pts: list[tuple[float, float]]) -> list[tuple[float, float]]:
    out: list[tuple[float, float]] = []
    for p in pts:
        if not out or math.hypot(p[0] - out[-1][0], p[1] - out[-1][1]) > 0.5:
            out.append(p)
    cleaned: list[tuple[float, float]] = []
    for p in out:
        while len(cleaned) >= 2:
            a, b = cleaned[-2], cleaned[-1]
            same_x = abs(a[0] - b[0]) < 0.5 and abs(b[0] - p[0]) < 0.5
            same_y = abs(a[1] - b[1]) < 0.5 and abs(b[1] - p[1]) < 0.5
            if same_x or same_y:
                cleaned.pop()
            else:
                break
        cleaned.append(p)
    return cleaned


def route_orthogonal(
    p1: tuple[float, float],
    a1: Anchor,
    p2: tuple[float, float],
    a2: Anchor,
    via_x: float | None = None,
    via_y: float | None = None,
    waypoints: list[tuple[float, float]] | None = None,
) -> list[tuple[float, float]]:
    if waypoints:
        return dedupe_points([p1, *waypoints, p2])

    x1, y1 = p1
    x2, y2 = p2

    if abs(x1 - x2) < 1.0 and (
        (a1 == "bottom" and a2 == "top") or (a1 == "top" and a2 == "bottom")
    ):
        return [p1, p2]
    if abs(y1 - y2) < 1.0 and (
        (a1 == "right" and a2 == "left") or (a1 == "left" and a2 == "right")
    ):
        return [p1, p2]

    if via_x is not None:
        if a1 in ("left", "right") and a2 in ("left", "right"):
            return dedupe_points([(x1, y1), (via_x, y1), (via_x, y2), (x2, y2)])
        if a1 == "bottom" and a2 in ("left", "right"):
            stub_y = via_y if via_y is not None else y1 + 16.0
            return dedupe_points(
                [(x1, y1), (x1, stub_y), (via_x, stub_y), (via_x, y2), (x2, y2)]
            )
        if a1 in ("left", "right") and a2 == "top":
            stub_y = via_y if via_y is not None else y2 - 16.0
            return dedupe_points(
                [(x1, y1), (via_x, y1), (via_x, stub_y), (x2, stub_y), (x2, y2)]
            )
        if a1 == "bottom" and a2 == "top":
            sy1 = y1 + 14.0
            sy2 = y2 - 14.0
            return dedupe_points(
                [(x1, y1), (x1, sy1), (via_x, sy1), (via_x, sy2), (x2, sy2), (x2, y2)]
            )

    if a1 in ("left", "right") and a2 == "top":
        return dedupe_points([(x1, y1), (x2, y1), (x2, y2)])
    if a1 == "bottom" and a2 in ("left", "right"):
        return dedupe_points([(x1, y1), (x1, y2), (x2, y2)])
    if a1 == "bottom" and a2 == "top":
        mid_y = via_y if via_y is not None else (y1 + y2) / 2.0
        return dedupe_points([(x1, y1), (x1, mid_y), (x2, mid_y), (x2, y2)])
    if a1 in ("left", "right") and a2 in ("left", "right"):
        mid_x = via_x if via_x is not None else (x1 + x2) / 2.0
        return dedupe_points([(x1, y1), (mid_x, y1), (mid_x, y2), (x2, y2)])
    if a1 == "top" and a2 in ("left", "right"):
        return dedupe_points([(x1, y1), (x1, y2), (x2, y2)])
    if a1 in ("left", "right") and a2 == "bottom":
        return dedupe_points([(x1, y1), (x2, y1), (x2, y2)])

    mid_y = (y1 + y2) / 2.0
    return dedupe_points([(x1, y1), (x1, mid_y), (x2, mid_y), (x2, y2)])


def default_label_position(
    pts: list[tuple[float, float]], src_anchor: Anchor
) -> tuple[float, float, str]:
    if len(pts) < 2:
        return (pts[0][0], pts[0][1] - 8, "middle")
    p0, p1 = pts[0], pts[1]
    if abs(p0[1] - p1[1]) < 1.0:
        seg_len = abs(p1[0] - p0[0])
        if seg_len >= 52:
            mx = (p0[0] + p1[0]) / 2.0
            return (mx, p0[1] - 7.0, "middle")
        if p1[0] > p0[0]:
            return (p0[0] + 10.0, p0[1] - 7.0, "start")
        return (p0[0] - 10.0, p0[1] - 7.0, "end")
    if src_anchor == "bottom":
        return (p0[0] + 8.0, p0[1] + 15.0, "start")
    if src_anchor == "top":
        return (p0[0] + 8.0, p0[1] - 7.0, "start")
    return ((p0[0] + p1[0]) / 2.0 + 8.0, (p0[1] + p1[1]) / 2.0, "start")


def render_svg(spec: DiagramSpec) -> str:
    n_lanes = len(spec.lanes)
    total_w = PAD * 2 + n_lanes * spec.lane_width
    total_h = PAD * 2 + HEADER_H + spec.body_height
    node_map = {n.id: n for n in spec.nodes}

    parts: list[str] = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{int(total_w)}" height="{int(total_h)}" '
        f'viewBox="0 0 {total_w:.1f} {total_h:.1f}" style="background:#ffffff">',
        "<defs>",
        '  <marker id="arrow" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="6.8" markerHeight="6.8" orient="auto-start-reverse">',
        f'    <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="{STROKE_MAIN}" />',
        "  </marker>",
        "</defs>",
        f'<rect x="0" y="0" width="{total_w:.1f}" height="{total_h:.1f}" fill="#ffffff" />',
        f'<rect x="{PAD}" y="{PAD}" width="{n_lanes * spec.lane_width:.1f}" height="{HEADER_H}" fill="{FILL_HEADER}" />',
        f'<rect x="{PAD}" y="{PAD}" width="{n_lanes * spec.lane_width:.1f}" height="{HEADER_H + spec.body_height:.1f}" '
        f'fill="none" stroke="{STROKE_LANE}" stroke-width="1.2" />',
        f'<line x1="{PAD}" y1="{PAD + HEADER_H}" x2="{PAD + n_lanes * spec.lane_width:.1f}" y2="{PAD + HEADER_H}" '
        f'stroke="{STROKE_LANE}" stroke-width="1.2" />',
    ]

    for idx, lane_title in enumerate(spec.lanes):
        if idx > 0:
            lx = PAD + idx * spec.lane_width
            parts.append(
                f'<line x1="{lx:.1f}" y1="{PAD}" x2="{lx:.1f}" y2="{PAD + HEADER_H + spec.body_height:.1f}" '
                f'stroke="{STROKE_LANE}" stroke-width="1.15" />'
            )
        tx = PAD + (idx + 0.5) * spec.lane_width
        ty = PAD + HEADER_H / 2.0 + 5.5
        parts.append(
            f'<text x="{tx:.1f}" y="{ty:.1f}" text-anchor="middle" '
            f'font-family="{FONT_FAMILY}" font-size="16" font-weight="700" fill="{TEXT_COLOR}">'
            f"{html.escape(lane_title)}</text>"
        )

    edge_labels_svg: list[str] = []
    for edge in spec.edges:
        src_node = node_map[edge.src]
        dst_node = node_map[edge.dst]

        src_offset = 0.0
        dst_offset = 0.0
        if src_node.kind in ("fork", "join") and edge.src_anchor in ("top", "bottom"):
            scx, _ = node_center(src_node, spec.lane_width)
            dcx, _ = node_center(dst_node, spec.lane_width)
            sw, _ = node_dims(src_node, spec.lane_width)
            src_offset = max(-sw / 2.0 + 18, min(sw / 2.0 - 18, dcx - scx))
        if dst_node.kind in ("fork", "join") and edge.dst_anchor in ("top", "bottom"):
            scx, _ = node_center(src_node, spec.lane_width)
            dcx, _ = node_center(dst_node, spec.lane_width)
            dw, _ = node_dims(dst_node, spec.lane_width)
            dst_offset = max(-dw / 2.0 + 18, min(dw / 2.0 - 18, scx - dcx))

        p1 = anchor_point(src_node, edge.src_anchor, spec.lane_width, src_offset)
        p2 = anchor_point(dst_node, edge.dst_anchor, spec.lane_width, dst_offset)

        via_y_abs = (PAD + HEADER_H + edge.via_y) if edge.via_y is not None else None
        via_x_abs = (PAD + edge.via_x) if edge.via_x is not None else None
        wp_abs = (
            [(PAD + x, PAD + HEADER_H + y) for (x, y) in edge.waypoints]
            if edge.waypoints
            else None
        )

        pts = route_orthogonal(
            p1, edge.src_anchor, p2, edge.dst_anchor, via_x_abs, via_y_abs, wp_abs
        )
        pts_str = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        parts.append(
            f'<polyline points="{pts_str}" fill="none" stroke="{STROKE_MAIN}" '
            f'stroke-width="1.3" stroke-linejoin="miter" marker-end="url(#arrow)" />'
        )

        if edge.label:
            if edge.label_pos is not None:
                lx = PAD + edge.label_pos[0]
                ly = PAD + HEADER_H + edge.label_pos[1]
                anchor_txt = "middle"
            else:
                lx, ly, anchor_txt = default_label_position(pts, edge.src_anchor)
                lx += edge.label_offset[0]
                ly += edge.label_offset[1]
            edge_labels_svg.append(
                f'<text x="{lx:.1f}" y="{ly:.1f}" text-anchor="{anchor_txt}" '
                f'font-family="{FONT_FAMILY}" font-size="13" fill="{TEXT_MUTED}" '
                f'stroke="#ffffff" stroke-width="4" paint-order="stroke">'
                f"{html.escape(edge.label)}</text>"
            )

    for node in spec.nodes:
        cx, cy = node_center(node, spec.lane_width)
        w, h = node_dims(node, spec.lane_width)

        if node.kind == "start":
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="9.5" fill="#0f172a" />')
        elif node.kind == "end":
            parts.append(
                f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="11.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.6" />'
            )
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="7.0" fill="#0f172a" />')
        elif node.kind == "merge":
            r = 10.5
            pts = f"{cx:.1f},{cy - r:.1f} {cx + r:.1f},{cy:.1f} {cx:.1f},{cy + r:.1f} {cx - r:.1f},{cy:.1f}"
            parts.append(
                f'<polygon points="{pts}" fill="#ffffff" stroke="{STROKE_MAIN}" stroke-width="1.25" />'
            )
        elif node.kind in ("fork", "join"):
            parts.append(
                f'<rect x="{cx - w / 2.0:.1f}" y="{cy - h / 2.0:.1f}" width="{w:.1f}" height="{h:.1f}" '
                f'rx="2" ry="2" fill="#0f172a" />'
            )
        elif node.kind == "decision":
            pts = (
                f"{cx:.1f},{cy - h / 2.0:.1f} "
                f"{cx + w / 2.0:.1f},{cy:.1f} "
                f"{cx:.1f},{cy + h / 2.0:.1f} "
                f"{cx - w / 2.0:.1f},{cy:.1f}"
            )
            parts.append(
                f'<polygon points="{pts}" fill="#ffffff" stroke="{STROKE_MAIN}" stroke-width="1.25" />'
            )
            line_h = 15.5
            start_y = cy - ((len(node.lines) - 1) * line_h) / 2.0 + 4.3
            for i, line in enumerate(node.lines):
                parts.append(
                    f'<text x="{cx:.1f}" y="{start_y + i * line_h:.1f}" text-anchor="middle" '
                    f'font-family="{FONT_FAMILY}" font-size="12.5" fill="{TEXT_COLOR}">'
                    f"{html.escape(line)}</text>"
                )
        else:
            parts.append(
                f'<rect x="{cx - w / 2.0:.1f}" y="{cy - h / 2.0:.1f}" width="{w:.1f}" height="{h:.1f}" '
                f'rx="10" ry="10" fill="#ffffff" stroke="{STROKE_MAIN}" stroke-width="1.25" />'
            )
            line_h = 18.5
            start_y = cy - ((len(node.lines) - 1) * line_h) / 2.0 + 4.8
            for i, line in enumerate(node.lines):
                parts.append(
                    f'<text x="{cx:.1f}" y="{start_y + i * line_h:.1f}" text-anchor="middle" '
                    f'font-family="{FONT_FAMILY}" font-size="14" fill="{TEXT_COLOR}">'
                    f"{html.escape(line)}</text>"
                )

    parts.extend(edge_labels_svg)
    parts.append("</svg>")
    return "\n".join(parts)


def find_browser() -> str:
    for path in CHROME_CANDIDATES:
        if Path(path).exists():
            return path
    raise RuntimeError("Không tìm thấy Chrome hoặc Edge để xuất PNG.")


def svg_to_png(svg_path: Path, png_path: Path, width: int, height: int) -> None:
    browser = find_browser()
    scale = 2
    win_w = width + 40
    win_h = height + 160
    with tempfile.NamedTemporaryFile(
        mode="w", suffix=".html", encoding="utf-8", delete=False
    ) as tmp:
        svg_text = svg_path.read_text(encoding="utf-8")
        tmp.write(
            f"<!doctype html><html><head><meta charset='utf-8'>"
            f"<style>html,body{{margin:0;padding:0;background:#fff;overflow:hidden;}}"
            f"svg{{display:block;}}</style></head><body>{svg_text}</body></html>"
        )
        html_path = Path(tmp.name)

    try:
        subprocess.run(
            [
                browser,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                f"--force-device-scale-factor={scale}",
                f"--window-size={win_w},{win_h}",
                f"--screenshot={png_path}",
                html_path.as_uri(),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        with Image.open(png_path) as img:
            cropped = img.crop(
                (0, 0, min(img.width, width * scale), min(img.height, height * scale))
            )
            cropped.save(png_path, optimize=True)
    finally:
        html_path.unlink(missing_ok=True)


# ==============================================================================
# ĐỊNH NGHĨA 9 SƠ ĐỒ HOẠT ĐỘNG UML PHÂN LÀN ĐÃ TINH CHỈNH (KHÔNG CHỒNG CHÉO)
# ==============================================================================

DIAGRAMS: list[DiagramSpec] = [
    # --------------------------------------------------------------------------
    # 3.4.1 - Hình 3.9: Đăng ký tài khoản và xác minh OTP
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="01_dang_ky_otp",
        title="Hình 3.9 Luồng đăng ký tài khoản và xác minh OTP",
        lanes=["Khách / Người dùng", "Giao diện", "Máy chủ & SMTP"],
        lane_width=280,
        body_height=740,
        nodes=[
            Node("start", 0, 26, "start"),
            Node("a1", 0, 90, "action", ["Mở trang đăng ký và", "nhập thông tin tài khoản"]),
            Node("a2", 1, 90, "action", ["Gửi yêu cầu đăng ký", "(POST /auth/register)"]),
            Node("a3", 2, 90, "action", ["Chuẩn hóa email, kiểm tra", "dữ liệu và tồn tại"]),
            Node("d1", 2, 184, "decision", ["Được phép", "đăng ký?"], w=156, h=58),
            Node("a4", 1, 184, "action", ["Hiển thị lỗi hoặc", "yêu cầu đăng nhập"]),
            Node("a5", 2, 278, "action", ["Băm mật khẩu (Argon2);", "lưu/cập nhật PENDING"]),
            Node("a6", 2, 358, "action", ["Tạo OTP 6 số, lưu bản băm", "và gửi email qua SMTP"]),
            Node("m_otp", 0, 358, "merge"),
            Node("a7", 0, 440, "action", ["Nhập mã OTP đăng ký", "nhận qua email"]),
            Node("a8", 1, 440, "action", ["Gửi mã xác minh OTP", "hoặc yêu cầu gửi lại"]),
            Node("d2", 2, 440, "decision", ["OTP hợp lệ, đúng mục đích,", "còn hạn và chưa dùng?"], w=232, h=74),
            Node("a9", 2, 544, "action", ["Ghi nhận sai; kiểm tra", "giới hạn thử / gửi lại"]),
            Node("d3", 1, 544, "decision", ["Còn lượt thử", "hoặc gửi lại?"], w=164, h=60),
            Node("a10", 2, 634, "action", ["Đánh dấu OTP đã dùng;", "chuyển tài khoản ACTIVE"]),
            Node("a11", 1, 634, "action", ["Thông báo xác minh", "thành công và mở phiên"]),
            Node("m_end", 1, 692, "merge"),
            Node("end", 1, 722, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "a2", "right", "left"),
            Edge("a2", "a3", "right", "left"),
            Edge("a3", "d1", "bottom", "top"),
            Edge("d1", "a4", "left", "right", "[Không]"),
            Edge("a4", "m_end", "left", "left", via_x=292, waypoints=[(292, 184), (292, 692)]),
            Edge("d1", "a5", "bottom", "top", "[Có]"),
            Edge("a5", "a6", "bottom", "top"),
            Edge("a6", "m_otp", "left", "right"),
            Edge("m_otp", "a7", "bottom", "top"),
            Edge("a7", "a8", "right", "left"),
            Edge("a8", "d2", "right", "left"),
            Edge("d2", "a9", "bottom", "top", "[Không]"),
            Edge("a9", "d3", "left", "right"),
            Edge("d3", "m_otp", "left", "left", "[Có]", via_x=16, label_pos=(214, 534)),
            Edge("d3", "m_end", "bottom", "left", "[Không]", waypoints=[(420, 588), (292, 588), (292, 692)], label_pos=(370, 580)),
            Edge("d2", "a10", "right", "right", "[Có]", via_x=826, label_pos=(802, 428)),
            Edge("a10", "a11", "left", "right"),
            Edge("a11", "m_end", "bottom", "top"),
            Edge("m_end", "end", "bottom", "top"),
        ],
    ),
    # --------------------------------------------------------------------------
    # 3.4.2 - Hình 3.11: Đăng nhập, làm mới phiên và kiểm soát truy cập
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="02_dang_nhap_phien",
        title="Hình 3.11 Luồng đăng nhập và làm mới phiên",
        lanes=["Người dùng", "Giao diện & Trình duyệt", "Máy chủ"],
        lane_width=280,
        body_height=795,
        nodes=[
            Node("start", 0, 26, "start"),
            Node("a1", 0, 90, "action", ["Nhập email, mật khẩu", "và bấm đăng nhập"]),
            Node("a2", 2, 90, "action", ["Kiểm tra trạng thái ACTIVE", "và đối chiếu Argon2"]),
            Node("d1", 2, 180, "decision", ["Tài khoản hợp lệ", "và đúng mật khẩu?"], w=196, h=64),
            Node("a3", 1, 180, "action", ["Hiển thị lỗi đăng nhập"]),
            Node("a4", 2, 268, "action", ["Cấp JWT; tạo và lưu băm", "Refresh Token (_id.secret)"]),
            Node("fork1", 1, 326, "fork", w=216),
            Node("a5a", 1, 382, "action", ["Giữ JWT", "trong bộ nhớ"], w=110, h=52, dx=-59),
            Node("a5b", 1, 382, "action", ["Lưu cookie", "HttpOnly"], w=106, h=52, dx=59),
            Node("join1", 1, 438, "join", w=216),
            Node("a6", 1, 514, "action", ["Gửi yêu cầu API nghiệp vụ", "kèm Bearer JWT"]),
            Node("d2", 1, 600, "decision", ["JWT hết hạn", "cần làm mới?"], w=164, h=58),
            Node("a7", 1, 688, "action", ["Axios gộp 1 yêu cầu", "POST /auth/refresh"]),
            Node("d3", 2, 688, "decision", ["Refresh token hợp lệ,", "chưa bị thu hồi?"], w=214, h=68),
            Node("a8", 2, 598, "action", ["Thu hồi mã cũ, cấp cặp mới;", "thử lại API ban đầu 1 lần"]),
            Node("a9", 2, 514, "action", ["Kiểm tra Guard vai trò", "và quyền trên dữ liệu"]),
            Node("a10", 2, 766, "action", ["Từ chối; nếu tái dùng mã:", "thu hồi toàn bộ phiên"], w=234),
            Node("m_end", 0, 688, "merge"),
            Node("end", 0, 754, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "a2", "right", "left"),
            Edge("a2", "d1", "bottom", "top"),
            Edge("d1", "a3", "left", "right", "[Không]"),
            Edge("a3", "m_end", "left", "top", via_x=140),
            Edge("d1", "a4", "bottom", "top", "[Có]"),
            Edge("a4", "fork1", "left", "top", via_y=298),
            Edge("fork1", "a5a", "bottom", "top"),
            Edge("fork1", "a5b", "bottom", "top"),
            Edge("a5a", "join1", "bottom", "top"),
            Edge("a5b", "join1", "bottom", "top"),
            Edge("join1", "a6", "bottom", "top"),
            Edge("a6", "d2", "bottom", "top"),
            Edge("d2", "a9", "right", "left", "[Không]", waypoints=[(544, 600), (544, 514)], label_pos=(524, 590)),
            Edge("d2", "a7", "bottom", "top", "[Có]"),
            Edge("a7", "d3", "right", "left"),
            Edge("d3", "a8", "top", "bottom", "[Có]", label_offset=(6, -6)),
            Edge("a8", "a9", "top", "bottom"),
            Edge("a9", "m_end", "right", "right", waypoints=[(826, 514), (826, 466), (262, 466), (262, 688)]),
            Edge("d3", "a10", "bottom", "top", "[Không]"),
            Edge("a10", "m_end", "left", "right", waypoints=[(244, 766), (244, 688)]),
            Edge("m_end", "end", "bottom", "top"),
        ],
    ),
    # --------------------------------------------------------------------------
    # 3.4.3 - Hình 3.13: Tra cứu khóa học và đăng ký học miễn phí
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="03_tra_cuu_dang_ky_mien_phi",
        title="Hình 3.13 Luồng tra cứu và đăng ký khóa miễn phí",
        lanes=["Khách / Học viên", "Giao diện", "Máy chủ"],
        lane_width=280,
        body_height=675,
        nodes=[
            Node("start", 0, 26, "start"),
            Node("a1", 0, 90, "action", ["Tìm kiếm, chọn bộ lọc", "và sắp xếp khóa học"]),
            Node("a2", 2, 90, "action", ["Lọc danh sách khóa học", "đã công bố (APPROVED)"]),
            Node("a3", 1, 166, "action", ["Hiển thị danh sách", "thẻ khóa học"]),
            Node("a4", 0, 238, "action", ["Chọn khóa học để", "xem trang chi tiết"]),
            Node("a5", 2, 238, "action", ["Trả mô tả, cấu trúc chương,", "bài học và đánh giá"]),
            Node("d1", 1, 326, "decision", ["Chọn đăng ký", "khóa miễn phí?"], w=164, h=58),
            Node("a6", 0, 326, "action", ["Xem giới thiệu, lộ trình", "và đánh giá khóa học"]),
            Node("a8", 2, 326, "action", ["Từ chối (Pro sang đơn hàng)", "hoặc giữ bản đăng ký cũ"]),
            Node("d2", 1, 428, "decision", ["Đã đăng nhập và", "vai trò STUDENT?"], w=186, h=62),
            Node("a7", 0, 428, "action", ["Chuyển đăng nhập hoặc", "báo không đúng vai trò"]),
            Node("d3", 2, 428, "decision", ["Khóa FREE, APPROVED", "và chưa đăng ký?"], w=216, h=68),
            Node("a9", 2, 530, "action", ["Tạo Enrollment, LessonProgress;", "mở khóa bài đầu tiên"]),
            Node("a10", 1, 530, "action", ["Mở phòng học trực tuyến", "tại bài đầu tiên"]),
            Node("m_end", 1, 600, "merge"),
            Node("end", 1, 646, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "a2", "right", "left"),
            Edge("a2", "a3", "bottom", "top", via_y=128),
            Edge("a3", "a4", "bottom", "top", via_y=202),
            Edge("a4", "a5", "right", "left"),
            Edge("a5", "d1", "bottom", "top", via_y=282),
            Edge("d1", "a6", "left", "right", "[Không]"),
            Edge("a6", "m_end", "left", "left", via_x=16, waypoints=[(16, 326), (16, 600)]),
            Edge("d1", "d2", "bottom", "top", "[Có]"),
            Edge("d2", "a7", "left", "right", "[Không]"),
            Edge("a7", "m_end", "bottom", "left", waypoints=[(140, 600)]),
            Edge("d2", "d3", "right", "left", "[Có]"),
            Edge("d3", "a8", "top", "bottom", "[Không / đã có]", label_offset=(6, -6)),
            Edge("a8", "m_end", "right", "right", via_x=826, waypoints=[(826, 326), (826, 600)]),
            Edge("d3", "a9", "bottom", "top", "[Có]"),
            Edge("a9", "a10", "left", "right"),
            Edge("a10", "m_end", "bottom", "top"),
            Edge("m_end", "end", "bottom", "top"),
        ],
    ),
    # --------------------------------------------------------------------------
    # 3.4.4 - Hình 3.16: Biên soạn, xét duyệt và công bố khóa học
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="04_bien_soan_xet_duyet",
        title="Hình 3.16 Luồng biên soạn và xét duyệt khóa học",
        lanes=["Giảng viên phụ trách", "Máy chủ", "Quản trị viên"],
        lane_width=280,
        body_height=740,
        nodes=[
            Node("start", 2, 26, "start"),
            Node("a1", 2, 86, "action", ["Tạo khóa nền (DRAFT),", "định giá và phân công GV"]),
            Node("m_edit", 0, 144, "merge"),
            Node("a2", 0, 208, "action", ["Biên soạn chương, bài học,", "tài liệu và câu trắc nghiệm"]),
            Node("a3", 1, 208, "action", ["Lưu nội dung; tính lại tổng", "chương, bài và thời lượng"]),
            Node("a4", 0, 294, "action", ["Gửi yêu cầu xét duyệt", "khóa học DRAFT"]),
            Node("a5", 1, 294, "action", ["Kiểm tra quyền, trạng thái", "và điều kiện sẵn sàng"]),
            Node("d1", 1, 382, "decision", ["Đủ điều kiện", "gửi duyệt?"], w=164, h=58),
            Node("a6", 0, 382, "action", ["Xem thông báo thiếu sót", "và chỉnh sửa bổ sung"]),
            Node("a7", 1, 470, "action", ["Chuyển trạng thái", "DRAFT → PENDING"]),
            Node("a8", 2, 470, "action", ["Xem nội dung khóa học", "và quyết định xét duyệt"]),
            Node("d2", 2, 562, "decision", ["Kết quả duyệt và", "kiểm tra readiness?"], w=206, h=66),
            Node("a9", 1, 562, "action", ["Lưu lý do từ chối;", "chuyển PENDING → DRAFT"]),
            Node("a10", 2, 654, "action", ["Chuyển PENDING → APPROVED", "và công bố công khai"]),
            Node("end", 2, 716, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "m_edit", "bottom", "top", via_y=120),
            Edge("m_edit", "a2", "bottom", "top"),
            Edge("a2", "a3", "right", "left"),
            Edge("a3", "a4", "bottom", "top", via_y=250),
            Edge("a4", "a5", "right", "left"),
            Edge("a5", "d1", "bottom", "top"),
            Edge("d1", "a6", "left", "right", "[Không]"),
            Edge("a6", "m_edit", "left", "left", via_x=16),
            Edge("d1", "a7", "bottom", "top", "[Có]"),
            Edge("a7", "a8", "right", "left"),
            Edge("a8", "d2", "bottom", "top"),
            Edge("d2", "a9", "left", "right", "[Từ chối]"),
            Edge("a9", "m_edit", "left", "left", via_x=16, waypoints=[(16, 562), (16, 144)]),
            Edge("d2", "a8", "right", "right", "[Chưa đạt]", via_x=826, label_pos=(800, 548)),
            Edge("d2", "a10", "bottom", "top", "[Duyệt, đạt]"),
            Edge("a10", "end", "bottom", "top"),
        ],
    ),
    # --------------------------------------------------------------------------
    # 3.4.5 - Hình 3.19: Mua khóa Pro và thanh toán có áp dụng mã
    # (Mọi hành động xử lý đơn/mã/Enrollment đều nằm chuẩn trong làn Máy chủ NextCode!)
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="05_thanh_toan_pro",
        title="Hình 3.19 Luồng thanh toán Pro, sử dụng mã và cấp quyền học",
        lanes=["Học viên", "Máy chủ NextCode", "Cổng payOS"],
        lane_width=285,
        body_height=880,
        nodes=[
            Node("start", 0, 26, "start"),
            Node("a1", 0, 86, "action", ["Chọn khóa Pro; nhập hoặc", "chọn mã giảm giá"]),
            Node("a2", 1, 86, "action", ["Xem trước giá, kiểm tra mã", "(chưa giữ lượt)"]),
            Node("a3", 0, 162, "action", ["Xác nhận tạo đơn hàng"]),
            Node("d1", 1, 200, "decision", ["Khóa APPROVED, giá", "và giữ lượt mã đạt?"], w=214, h=66),
            Node("a4", 0, 246, "action", ["Hiển thị lỗi từ chối", "(trả lượt nếu lỗi)"]),
            Node("a5", 1, 294, "action", ["Lưu đơn PENDING, snapshot;", "yêu cầu tạo thanh toán"]),
            Node("a6", 2, 294, "action", ["Tạo liên kết thanh toán", "và mã VietQR"]),
            Node("d2", 1, 382, "decision", ["Tạo liên kết và", "QR thành công?"], w=186, h=60),
            Node("a_fail", 0, 382, "action", ["Thông báo tạo QR lỗi;", "máy chủ đóng đơn, trả lượt"]),
            Node("a7", 0, 466, "action", ["Quét mã VietQR và", "chuyển khoản ngân hàng"]),
            Node("a8", 2, 466, "action", ["Gửi Webhook (HMAC-SHA256)", "hoặc trả kết quả đồng bộ"]),
            Node("d3", 1, 548, "decision", ["Xác minh chữ ký và", "khớp số tiền?"], w=196, h=62),
            Node("a9", 0, 548, "action", ["Đơn hủy / hết hạn 15 phút:", "đóng đơn, trả lượt RELEASED"]),
            Node("a10", 1, 636, "action", ["Lưu PaymentTransaction", "theo reference duy nhất"]),
            Node("d4", 1, 718, "decision", ["Không dùng mã hoặc", "consume lượt đạt?"], w=210, h=64),
            Node("a11", 0, 718, "action", ["Ghi paymentReviewReason", "để đối soát; chưa cấp quyền"]),
            Node("a12", 1, 804, "action", ["Đánh dấu USED; đơn COMPLETED", "và cấp quyền Enrollment"]),
            Node("m_end", 0, 804, "merge"),
            Node("end", 0, 854, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "a2", "right", "left"),
            Edge("a2", "a3", "bottom", "top", via_y=124),
            Edge("a3", "d1", "right", "top", via_y=154, waypoints=[(427.5, 162)]),
            Edge("d1", "a4", "left", "top", "[Không]", waypoints=[(142.5, 200)], label_pos=(272, 192)),
            Edge("a4", "m_end", "left", "left", via_x=16, waypoints=[(16, 246), (16, 804)]),
            Edge("d1", "a5", "bottom", "top", "[Có]"),
            Edge("a5", "a6", "right", "left"),
            Edge("a6", "d2", "bottom", "top", via_y=338),
            Edge("d2", "a_fail", "left", "right", "[Không]"),
            Edge("a_fail", "m_end", "left", "left", via_x=16, waypoints=[(16, 382), (16, 804)]),
            Edge("d2", "a7", "bottom", "top", "[Có]", via_y=424),
            Edge("a7", "a8", "right", "left"),
            Edge("a8", "d3", "bottom", "top", via_y=506),
            Edge("d3", "a9", "left", "right", "[Hủy / hết hạn]", label_pos=(284, 540)),
            Edge("a9", "m_end", "left", "left", via_x=16, waypoints=[(16, 548), (16, 804)]),
            Edge("d3", "a10", "bottom", "top", "[Có]"),
            Edge("a10", "d4", "bottom", "top"),
            Edge("d4", "a11", "left", "right", "[Lượt đã trả]", label_pos=(284, 710)),
            Edge("a11", "m_end", "bottom", "top"),
            Edge("d4", "a12", "bottom", "top", "[Có]"),
            Edge("a12", "m_end", "left", "right"),
            Edge("m_end", "end", "bottom", "top"),
        ],
    ),
    # --------------------------------------------------------------------------
    # 3.4.6 - Hình 3.21: Học tuần tự, làm trắc nghiệm và cấp chứng chỉ
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="06_hoc_tap_chung_chi",
        title="Hình 3.21 Luồng hoàn thành bài, cập nhật tiến độ và cấp chứng chỉ",
        lanes=["Học viên", "Giao diện phòng học", "Máy chủ"],
        lane_width=280,
        body_height=855,
        nodes=[
            Node("start", 0, 26, "start"),
            Node("a1", 0, 86, "action", ["Mở một bài học", "trong danh sách chương"]),
            Node("d1", 2, 114, "decision", ["Có Enrollment và", "bài đã mở?"], w=190, h=62),
            Node("a2", 1, 168, "action", ["Thông báo bài bị khóa", "hoặc ngoài quyền"]),
            Node("a3", 2, 198, "action", ["Trả nội dung bài học", "(ẩn đáp án nếu chưa đạt)"]),
            Node("m_read", 0, 250, "merge"),
            Node("a4", 0, 314, "action", ["Xem video hoặc đọc", "nội dung / tài liệu bài"]),
            Node("d2", 2, 314, "decision", ["Đạt ≥ 60% video", "hoặc đã đọc bài?"], w=196, h=64),
            Node("d3", 2, 408, "decision", ["Bài có câu hỏi", "trắc nghiệm?"], w=178, h=60),
            Node("m_quiz", 0, 408, "merge"),
            Node("a5", 0, 474, "action", ["Làm và nộp đủ đáp án", "trắc nghiệm"]),
            Node("a6", 2, 474, "action", ["Chấm điểm tại máy chủ", "và lưu QuizAttempt"]),
            Node("d4", 2, 564, "decision", ["1 câu: đúng 100%", "≥ 2 câu: đúng ≥ 70%?"], w=214, h=66),
            Node("a7", 1, 564, "action", ["Hiển thị điểm và", "cho phép làm lại"]),
            Node("m_done", 2, 636, "merge"),
            Node("a8", 2, 694, "action", ["Đánh dấu bài COMPLETED,", "mở bài kế và tính % tiến độ"]),
            Node("d5", 1, 694, "decision", ["Hoàn thành 100%", "và tổng bài > 0?"], w=194, h=62),
            Node("a9", 2, 778, "action", ["Enrollment COMPLETED;", "cấp Certificate (nếu chưa có)"]),
            Node("a10", 1, 778, "action", ["Xem, tải PDF ngang và", "tra cứu mã công khai"]),
            Node("m_end", 0, 778, "merge"),
            Node("end", 0, 828, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "d1", "right", "top", waypoints=[(700, 86)]),
            Edge("d1", "a2", "left", "top", "[Không]", waypoints=[(420, 114)], label_pos=(520, 106)),
            Edge("a2", "m_end", "left", "top", via_x=292, waypoints=[(292, 168), (292, 738), (140, 738)]),
            Edge("d1", "a3", "bottom", "top", "[Có]"),
            Edge("a3", "m_read", "bottom", "top", via_y=232),
            Edge("m_read", "a4", "bottom", "top"),
            Edge("a4", "d2", "right", "left"),
            Edge("d2", "m_read", "top", "right", "[Chưa]", waypoints=[(700, 250)], label_pos=(668, 242)),
            Edge("d2", "d3", "bottom", "top", "[Đạt]"),
            Edge("d3", "m_done", "right", "right", "[Không]", via_x=826, label_pos=(800, 398)),
            Edge("d3", "m_quiz", "left", "right", "[Có]"),
            Edge("m_quiz", "a5", "bottom", "top"),
            Edge("a5", "a6", "right", "left"),
            Edge("a6", "d4", "bottom", "top"),
            Edge("d4", "a7", "left", "right", "[Chưa đạt]"),
            Edge("a7", "m_quiz", "left", "left", via_x=16, waypoints=[(16, 564), (16, 408)]),
            Edge("d4", "m_done", "bottom", "top", "[Đạt]"),
            Edge("m_done", "a8", "bottom", "top"),
            Edge("a8", "d5", "left", "right"),
            Edge("d5", "a1", "left", "left", "[Chưa]", via_x=16, waypoints=[(16, 694), (16, 86)], label_pos=(236, 686)),
            Edge("d5", "a9", "bottom", "top", "[Có]", via_y=738, waypoints=[(420, 738), (700, 738)]),
            Edge("a9", "a10", "left", "right"),
            Edge("a10", "m_end", "left", "right"),
            Edge("m_end", "end", "bottom", "top"),
        ],
    ),
    # --------------------------------------------------------------------------
    # 3.4.7 - Hình 3.23: Hỏi đáp, đánh giá và xử lý báo cáo vi phạm (4 làn + Fork/Join)
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="07_bao_cao_kiem_duyet",
        title="Hình 3.23 Luồng tiếp nhận báo cáo và kiểm duyệt hai tuyến",
        lanes=["Người báo cáo", "Máy chủ", "Giảng viên", "Quản trị viên"],
        lane_width=242,
        body_height=840,
        nodes=[
            Node("start", 0, 26, "start"),
            Node("a1", 0, 90, "action", ["Gửi báo cáo bình luận", "hoặc đánh giá vi phạm"], w=202),
            Node("a2", 1, 90, "action", ["Kiểm tra quyền; lưu", "Report trạng thái PENDING"], w=204),
            Node("d1", 1, 184, "decision", ["Thuộc tuyến GV?", "(khóa dạy, < 3 vi phạm)"], w=210, h=68),
            Node("a3", 2, 260, "action", ["Xem báo cáo thuộc", "khóa được phân công"], w=196),
            Node("d2", 2, 348, "decision", ["Quyết định", "Tuyến 1?"], w=156, h=58),
            Node("a4", 1, 348, "action", ["Bác bỏ hoặc xóa/ẩn", "nội dung và nhắc nhở"], w=202),
            Node("a5", 2, 434, "action", ["Chuyển ESCALATED", "lên quản trị viên"], w=196),
            Node("m_adm", 3, 434, "merge"),
            Node("a6", 3, 502, "action", ["Xem nội dung, lịch sử", "và mức độ vi phạm"], w=202),
            Node("d3", 3, 588, "decision", ["Xác nhận", "vi phạm?"], w=152, h=56),
            Node("a7", 2, 588, "action", ["Máy chủ đánh dấu", "DISMISSED (bác bỏ)"], w=196),
            Node("a8", 3, 668, "action", ["Áp chế tài lũy tiến;", "chống cộng lặp vi phạm"], w=204),
            Node("m_sync", 1, 636, "merge"),
            Node("fork1", 1, 686, "fork", w=212),
            Node("a9a", 1, 738, "action", ["Cập nhật nhóm", "Report cùng gốc"], w=106, h=50, dx=-56),
            Node("a9b", 1, 738, "action", ["Ghi lịch sử và", "gửi thông báo"], w=100, h=50, dx=56),
            Node("join1", 1, 788, "join", w=212),
            Node("end", 1, 820, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "a2", "right", "left"),
            Edge("a2", "d1", "bottom", "top"),
            Edge("d1", "m_adm", "right", "top", "[Không]", waypoints=[(847, 184)], label_pos=(604, 176)),
            Edge("d1", "a3", "bottom", "top", "[Có]", via_y=226, label_offset=(6, -4)),
            Edge("a3", "d2", "bottom", "top"),
            Edge("d2", "a4", "left", "right", "[Bác bỏ / nhắc nhở]", label_pos=(494, 336)),
            Edge("a4", "m_sync", "bottom", "top"),
            Edge("d2", "a5", "bottom", "top", "[Chuyển cấp]"),
            Edge("a5", "m_adm", "right", "left"),
            Edge("m_adm", "a6", "bottom", "top"),
            Edge("a6", "d3", "bottom", "top"),
            Edge("d3", "a7", "left", "right", "[Không]"),
            Edge("a7", "m_sync", "bottom", "right", waypoints=[(605, 636)]),
            Edge("d3", "a8", "bottom", "top", "[Có]"),
            Edge("a8", "m_sync", "left", "right", waypoints=[(496, 668), (496, 636)]),
            Edge("m_sync", "fork1", "bottom", "top"),
            Edge("fork1", "a9a", "bottom", "top"),
            Edge("fork1", "a9b", "bottom", "top"),
            Edge("a9a", "join1", "bottom", "top"),
            Edge("a9b", "join1", "bottom", "top"),
            Edge("join1", "end", "bottom", "top"),
        ],
    ),
    # --------------------------------------------------------------------------
    # 3.4.8 - Hình 3.24: Quản lý chương trình, phát hành và giữ lượt mã giảm giá
    # (Cả nhánh USED và RELEASED đặt trong làn Máy chủ để đảm bảo đúng trách nhiệm!)
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="08_quan_ly_ma_giam_gia",
        title="Hình 3.24 Luồng phát hành, giữ, sử dụng và trả lượt mã",
        lanes=["Quản trị viên (ADMIN)", "Máy chủ", "Học viên"],
        lane_width=285,
        body_height=800,
        nodes=[
            Node("start", 0, 26, "start"),
            Node("a1", 0, 88, "action", ["Tạo chương trình (chính sách,", "thời hạn, perUserLimit)"]),
            Node("a2", 1, 88, "action", ["Kiểm tra chính sách và", "lưu CouponCampaign"]),
            Node("a3", 0, 174, "action", ["Phát hành mã con (đơn/lô)", "và đặt usageLimit từng mã"]),
            Node("a4", 1, 174, "action", ["Khóa chính sách (policyLocked);", "lưu CouponCode"]),
            Node("a5", 2, 260, "action", ["Nhập hoặc chọn mã khi", "xem trước đơn khóa Pro"]),
            Node("a6", 1, 260, "action", ["Chuẩn hóa mã, kiểm tra hiệu lực,", "khóa áp dụng và hạn mức"]),
            Node("a7", 2, 344, "action", ["Xác nhận tạo đơn hàng"]),
            Node("a8", 1, 344, "action", ["Tìm couponSlot, userSlot trống;", "chèn CouponRedemption"]),
            Node("d1", 1, 434, "decision", ["Giữ lượt đồng thời", "thành công?"], w=194, h=62),
            Node("a9", 2, 434, "action", ["Nhận thông báo từ chối", "do hết lượt / vượt hạn mức"]),
            Node("a10", 1, 522, "action", ["Ghi nhận RESERVED", "(active = true) theo đơn"]),
            Node("d2", 1, 608, "decision", ["Kết quả thanh toán", "đơn hàng?"], w=194, h=62),
            Node("a11", 1, 696, "action", ["Chuyển USED;", "tiếp tục chiếm slot"], w=128, h=58, dx=-69),
            Node("a12", 1, 696, "action", ["Chuyển RELEASED;", "trả slot, giữ lịch sử"], w=128, h=58, dx=69),
            Node("m_end", 1, 750, "merge"),
            Node("end", 1, 782, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "a2", "right", "left"),
            Edge("a2", "a3", "bottom", "top", via_y=130),
            Edge("a3", "a4", "right", "left"),
            Edge("a4", "a5", "bottom", "top", via_y=216),
            Edge("a5", "a6", "left", "right"),
            Edge("a6", "a7", "bottom", "top", via_y=302),
            Edge("a7", "a8", "left", "right"),
            Edge("a8", "d1", "bottom", "top"),
            Edge("d1", "a9", "right", "left", "[Không]"),
            Edge("a9", "m_end", "right", "right", via_x=838, waypoints=[(838, 434), (838, 750)]),
            Edge("d1", "a10", "bottom", "top", "[Có]"),
            Edge("a10", "d2", "bottom", "top"),
            Edge("d2", "a11", "left", "top", "[Thanh toán đạt]", waypoints=[(358.5, 608)], label_pos=(288, 598)),
            Edge("a11", "m_end", "bottom", "left", waypoints=[(358.5, 750)]),
            Edge("d2", "a12", "right", "top", "[Hủy / hết hạn]", waypoints=[(496.5, 608)], label_pos=(562, 598)),
            Edge("a12", "m_end", "bottom", "right", waypoints=[(496.5, 750)]),
            Edge("m_end", "end", "bottom", "top"),
        ],
    ),
    # --------------------------------------------------------------------------
    # 3.4.9 - Hình 3.26: Tra cứu bằng chatbot và kiểm chứng nguồn
    # --------------------------------------------------------------------------
    DiagramSpec(
        filename="09_chatbot",
        title="Hình 3.26 Luồng chatbot tra cứu theo quyền và kiểm chứng bằng chứng",
        lanes=["Người dùng", "Máy chủ & Guard", "Đồ thị LangGraph & AI"],
        lane_width=280,
        body_height=825,
        nodes=[
            Node("start", 0, 26, "start"),
            Node("a1", 0, 88, "action", ["Gửi prompt và conversationId", "(POST /api/v1/chat/stream)"]),
            Node("a2", 1, 88, "action", ["Xác minh Bearer/cookie, ACTIVE,", "vai trò và giới hạn tốc độ"]),
            Node("d1", 1, 178, "decision", ["Danh tính và", "phiên hợp lệ?"], w=172, h=60),
            Node("a3", 0, 178, "action", ["Nhận lỗi từ chối yêu cầu", "(Bearer sai không thành khách)"]),
            Node("d2", 1, 272, "decision", ["Câu chào / giới thiệu", "xử lý trực tiếp?"], w=206, h=64),
            Node("a4", 0, 272, "action", ["Nhận nội dung cố định", "kèm nguồn hệ thống"]),
            Node("a5", 2, 272, "action", ["Bước scope: kiểm tra phạm vi", "NextCode và chỉ đọc"]),
            Node("d3", 2, 362, "decision", ["Trong phạm vi", "và được phép?"], w=176, h=60),
            Node("a6", 1, 362, "action", ["Từ chối yêu cầu ngoài phạm vi", "hoặc thay đổi dữ liệu"]),
            Node("a7", 2, 450, "action", ["Bước retrieve: gọi lookup_nextcode;", "kiểm tra quyền trước khi đọc"]),
            Node("a8", 2, 534, "action", ["Bước verify: chọn mã bằng chứng", "từ kết quả đã truy xuất"]),
            Node("a9", 1, 534, "action", ["Đọc lại dữ liệu thực tế,", "đối chiếu quyền và bằng chứng"]),
            Node("d4", 1, 624, "decision", ["Bằng chứng", "còn hợp lệ?"], w=166, h=60),
            Node("a10", 2, 624, "action", ["Trả kết quả thiếu nguồn", "phù hợp để máy chủ báo"]),
            Node("a11", 1, 710, "action", ["formatAnswer; phát SSE kèm nguồn,", "thẻ liên kết; lưu ngữ cảnh 24h"]),
            Node("a12", 0, 710, "action", ["Hiển thị câu trả lời, nguồn", "và thẻ điều hướng"]),
            Node("m_end", 0, 766, "merge"),
            Node("end", 0, 800, "end"),
        ],
        edges=[
            Edge("start", "a1", "bottom", "top"),
            Edge("a1", "a2", "right", "left"),
            Edge("a2", "d1", "bottom", "top"),
            Edge("d1", "a3", "left", "right", "[Không]"),
            Edge("a3", "m_end", "left", "left", via_x=16, waypoints=[(16, 178), (16, 766)]),
            Edge("d1", "d2", "bottom", "top", "[Có]"),
            Edge("d2", "a4", "left", "right", "[Có]"),
            Edge("a4", "m_end", "left", "left", via_x=16, waypoints=[(16, 272), (16, 766)]),
            Edge("d2", "a5", "right", "left", "[Không]"),
            Edge("a5", "d3", "bottom", "top"),
            Edge("d3", "a6", "left", "right", "[Không]"),
            Edge("a6", "m_end", "left", "left", via_x=290, waypoints=[(290, 362), (290, 446), (16, 446), (16, 766)]),
            Edge("d3", "a7", "bottom", "top", "[Có]"),
            Edge("a7", "a8", "bottom", "top"),
            Edge("a8", "a9", "left", "right"),
            Edge("a9", "d4", "bottom", "top"),
            Edge("d4", "a10", "right", "left", "[Không]"),
            Edge("a10", "m_end", "bottom", "right", waypoints=[(700, 766)]),
            Edge("d4", "a11", "bottom", "top", "[Có]"),
            Edge("a11", "a12", "left", "right"),
            Edge("a12", "m_end", "bottom", "top"),
            Edge("m_end", "end", "bottom", "top"),
        ],
    ),
]


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for spec in DIAGRAMS:
        svg_str = render_svg(spec)
        svg_path = OUT_DIR / f"{spec.filename}.svg"
        png_path = OUT_DIR / f"{spec.filename}.png"
        svg_path.write_text(svg_str, encoding="utf-8")
        total_w = int(PAD * 2 + len(spec.lanes) * spec.lane_width)
        total_h = int(PAD * 2 + HEADER_H + spec.body_height)
        svg_to_png(svg_path, png_path, total_w, total_h)
        print(f"Rendered {spec.filename}.svg & .png ({total_w}x{total_h})")


if __name__ == "__main__":
    main()
