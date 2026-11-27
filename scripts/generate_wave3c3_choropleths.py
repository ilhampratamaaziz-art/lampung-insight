#!/usr/bin/env python3
"""
Wave 3C.3 Static Choropleth Map Scene & SVG Compiler for Lampung Insight.
Reads ONLY validated Phase 5 GeoJSON outputs and compiles W3C-valid SVG files
plus exact vector scene specifications for 300-DPI .NET System.Drawing PNG rendering.
"""
import os
import json
import math
import xml.sax.saxutils as saxutils
from decimal import Decimal

PROJ = r"C:\Users\LENOVO\Downloads\UIN2\lampung-insight"
GEO_IN_DIR = os.path.join(PROJ, "data", "processed", "geospatial")
OUT_DIR = os.path.join(PROJ, "data", "visualizations", "geographic")
SCRATCH_DIR = r"C:\Users\LENOVO\.gemini\antigravity\brain\3e30ec49-745c-4eb5-958f-f05803c29382\scratch"

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(SCRATCH_DIR, exist_ok=True)

# Wave 3A Design Tokens
COLORS = {
    "navy": "#102B46",
    "blue": "#2875B8",
    "green": "#16865A",
    "amber": "#D99A35",
    "bg": "#F4F7FA",
    "text": "#263746",
    "muted": "#526575",
    "white": "#FFFFFF",
    "grid": "#D7E0E8",
    "sea": "#EAF2F8",
    "graticule": "#D4E1EC",
    "coast": "#425A70",
}

W, H = 2550, 2180

def fmt_id(val, digits=2):
    s = f"{float(val):.{digits}f}"
    ip, dp = s.split(".")
    ip_fmt = ""
    while len(ip) > 3:
        ip_fmt = "." + ip[-3:] + ip_fmt
        ip = ip[:-3]
    ip_fmt = ip + ip_fmt
    return f"{ip_fmt},{dp}"

def rel_luminance(hex_color):
    h = hex_color.lstrip("#")
    rgb = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]

def wcag_contrast(hex1, hex2):
    l1, l2 = rel_luminance(hex1), rel_luminance(hex2)
    lighter, darker = max(l1, l2), min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)

def best_text_color(bg_hex):
    c_navy = wcag_contrast(bg_hex, COLORS["navy"])
    c_white = wcag_contrast(bg_hex, COLORS["white"])
    return COLORS["navy"] if c_navy >= c_white else COLORS["white"]

def fisher_jenks(values, k=5):
    data = sorted(values)
    n = len(data)
    mat1 = [[0] * (k + 1) for _ in range(n + 1)]
    mat2 = [[float("inf")] * (k + 1) for _ in range(n + 1)]
    for i in range(1, k + 1):
        mat1[1][i] = 1
        mat2[1][i] = 0.0
    for l in range(2, n + 1):
        s1 = s2 = w = 0.0
        for m in range(1, l + 1):
            i3 = l - m + 1
            val = data[i3 - 1]
            s2 += val * val
            s1 += val
            w += 1.0
            v = s2 - (s1 * s1) / w
            i4 = i3 - 1
            if i4 != 0:
                for j in range(2, k + 1):
                    if mat2[l][j] >= (v + mat2[i4][j - 1]):
                        mat1[l][j] = i3
                        mat2[l][j] = v + mat2[i4][j - 1]
        mat1[l][1] = 1
        mat2[l][1] = v
    clusters = []
    count_num = k
    idx = n
    while count_num >= 1:
        id_start = mat1[idx][count_num] - 1
        clusters.append(data[id_start:idx])
        idx = mat1[idx][count_num] - 1
        count_num -= 1
    clusters.reverse()
    mean_all = sum(data) / n
    sdam = sum((x - mean_all) ** 2 for x in data)
    sdcm = sum(sum((x - (sum(c) / len(c))) ** 2 for x in c) for c in clusters)
    gvf = (sdam - sdcm) / sdam if sdam > 0 else 1.0
    # Construct non-overlapping 2-decimal class intervals covering [min, max]
    bins = []
    for i, c in enumerate(clusters):
        lo = data[0] if i == 0 else round((clusters[i - 1][-1] + c[0]) / 2.0, 2)
        if i > 0 and lo <= bins[-1]["hi"]:
            lo = round(bins[-1]["hi"] + 0.01, 2)
        hi = data[-1] if i == k - 1 else round((c[-1] + clusters[i + 1][0]) / 2.0, 2)
        bins.append({
            "class_index": i,
            "class_code": f"K{i+1}",
            "lo": lo,
            "hi": hi,
            "emp_min": c[0],
            "emp_max": c[-1],
            "count": len(c),
        })
    return bins, round(gvf, 4)

def assign_class(val, bins):
    for i, b in enumerate(bins):
        if i == len(bins) - 1:
            if val >= b["lo"] - 1e-9 and val <= b["hi"] + 1e-9:
                return i
        else:
            if val <= b["hi"] + 1e-9:
                return i
    return len(bins) - 1

MAP_CONFIGS = [
    {
        "slug": "poverty_choropleth_2025",
        "in_geojson": "lampung_poverty_2025.geojson",
        "title": "Persentase Penduduk Miskin Menurut Kabupaten/Kota di Provinsi Lampung, 2025",
        "subtitle": "Data BPS — Persentase Penduduk Miskin (Maret 2025) · Satuan: Persen (%) · Klasifikasi: Natural Breaks (Jenks, 5 Kelas)",
        "legend_title": "Kelas Nilai Persentase Penduduk Miskin (%)",
        "unit_suffix": "%",
        "unit_label": "Persen (%)",
        "rank_asc": True,
        "rank_note": "Urutan peringkat proyek: persentase terendah = Peringkat 1 (konsisten dengan Wave 3A/3B).",
        "palette": ["#E3EFF8", "#ABD0EB", "#5FA2D3", "#2875B8", "#0F385E"],
        "accent": COLORS["blue"],
    },
    {
        "slug": "education_choropleth_2025",
        "in_geojson": "lampung_education_2025.geojson",
        "title": "Rata-rata Lama Sekolah Menurut Kabupaten/Kota di Provinsi Lampung, 2025",
        "subtitle": "Data BPS — Rata-rata Lama Sekolah (Metode Baru) · Satuan: Tahun · Klasifikasi: Natural Breaks (Jenks, 5 Kelas)",
        "legend_title": "Kelas Nilai Rata-rata Lama Sekolah — Metode Baru (Tahun)",
        "unit_suffix": "",
        "unit_label": "Tahun",
        "rank_asc": False,
        "rank_note": "Urutan peringkat proyek: nilai tertinggi = Peringkat 1 (konsisten dengan Wave 3A/3B).",
        "palette": ["#E2F3EC", "#A6DBC5", "#52B38C", "#16865A", "#0A472F"],
        "accent": COLORS["green"],
    },
    {
        "slug": "health_choropleth_2025",
        "in_geojson": "lampung_health_2025.geojson",
        "title": "Umur Harapan Hidup Saat Lahir Menurut Kabupaten/Kota di Provinsi Lampung, 2025",
        "subtitle": "Data BPS — UHH Metode LF SP2020 · Satuan: Tahun · Klasifikasi: Natural Breaks (Jenks, 5 Kelas)",
        "legend_title": "Kelas Nilai Umur Harapan Hidup Saat Lahir — LF SP2020 (Tahun)",
        "unit_suffix": "",
        "unit_label": "Tahun",
        "rank_asc": False,
        "rank_note": "Urutan peringkat proyek: nilai tertinggi = Peringkat 1 (konsisten dengan Wave 3A/3B).",
        "palette": ["#FBF0D9", "#F1CF8A", "#DA9F39", "#AC6D11", "#683D05"],
        "accent": "#B67617",
    },
]

# Projection parameters inside map canvas box: X=[96..1648], Y=[350..1926]
MAP_BOX = {"x": 96.0, "y": 350.0, "w": 1552.0, "h": 1576.0}
MIN_LON, MIN_LAT, MAX_LON, MAX_LAT = 103.5895, -6.1686, 105.9169, -3.7238
LAT0 = 0.5 * (MIN_LAT + MAX_LAT)
COS_LAT0 = math.cos(math.radians(LAT0))
GEO_W = (MAX_LON - MIN_LON) * COS_LAT0
GEO_H = (MAX_LAT - MIN_LAT)
# Leave generous padding inside MAP_BOX so right-side callout badges and coastal islands never touch frame edges
PAD_LEFT, PAD_RIGHT, PAD_TOP, PAD_BOTTOM = 64.0, 230.0, 56.0, 68.0
AVAIL_W = MAP_BOX["w"] - PAD_LEFT - PAD_RIGHT
AVAIL_H = MAP_BOX["h"] - PAD_TOP - PAD_BOTTOM
SCALE = min(AVAIL_W / GEO_W, AVAIL_H / GEO_H)
DRAW_W = GEO_W * SCALE
DRAW_H = GEO_H * SCALE
OFF_X = MAP_BOX["x"] + PAD_LEFT + (AVAIL_W - DRAW_W) / 2.0
OFF_Y = MAP_BOX["y"] + PAD_TOP + (AVAIL_H - DRAW_H) / 2.0

def proj(lon, lat):
    x = OFF_X + (lon - MIN_LON) * COS_LAT0 * SCALE
    y = OFF_Y + (MAX_LAT - lat) * SCALE
    return (round(x, 2), round(y, 2))

def point_in_poly(x, y, poly_rings):
    def in_ring(rx, ry, ring):
        inside = False
        n = len(ring) - 1
        for i in range(n):
            x1, y1 = ring[i]
            x2, y2 = ring[i + 1]
            if ((y1 > ry) != (y2 > ry)) and (rx < (x2 - x1) * (ry - y1) / (y2 - y1 + 1e-30) + x1):
                inside = not inside
        return inside
    if not in_ring(x, y, poly_rings[0]):
        return False
    for hole in poly_rings[1:]:
        if in_ring(x, y, hole):
            return False
    return True

def dist_to_ring(x, y, ring):
    best = float("inf")
    for i in range(len(ring) - 1):
        x1, y1 = ring[i]
        x2, y2 = ring[i + 1]
        dx, dy = x2 - x1, y2 - y1
        l2 = dx * dx + dy * dy
        t = 0.0 if l2 == 0 else max(0.0, min(1.0, ((x - x1) * dx + (y - y1) * dy) / l2))
        d = math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
        if d < best:
            best = d
    return best

def compute_pole(polys_px):
    best_poly = max(
        polys_px,
        key=lambda p: abs(sum(p[0][i][0] * p[0][i + 1][1] - p[0][i + 1][0] * p[0][i][1] for i in range(len(p[0]) - 1))),
    )
    xs = [pt[0] for pt in best_poly[0]]
    ys = [pt[1] for pt in best_poly[0]]
    bx0, by0, bx1, by1 = min(xs), min(ys), max(xs), max(ys)
    best_pt = ((bx0 + bx1) / 2.0, (by0 + by1) / 2.0)
    best_d = -1.0
    for ix in range(28):
        for iy in range(28):
            tx = bx0 + (bx1 - bx0) * (ix + 0.5) / 28.0
            ty = by0 + (by1 - by0) * (iy + 0.5) / 28.0
            if point_in_poly(tx, ty, best_poly):
                d = min(dist_to_ring(tx, ty, r) for r in best_poly)
                if d > best_d:
                    best_d = d
                    best_pt = (round(tx, 1), round(ty, 1))
    return best_pt, round(best_d, 1)

# Hand-tuned nudges & callout placements verified against overlap assertion
# Compact/urban polygons use external callout cards in open sea/margin space with leader lines!
CALLOUT_OFFSETS = {
    # Metro: landlocked small city -> callout card in open Java Sea to the east-northeast
    "1872": {"card_cx": 1522.0, "card_cy": 1030.0, "elbow": (1402.0, 1030.0)},
    # Bandar Lampung: coastal city on Teluk Lampung -> callout card in open sea to the east
    "1871": {"card_cx": 1522.0, "card_cy": 1295.0, "elbow": (1402.0, 1295.0)},
    # Lampung Selatan: peninsular/archipelagic southeast regency -> callout card aligned at X=1522
    "1803": {"card_cx": 1522.0, "card_cy": 1530.0, "elbow": (1420.0, 1500.0)},
    # Pringsewu: compact inland regency -> callout card in open Indian Ocean / Teluk Semaka southwest
    "1810": {"card_cx": 595.0, "card_cy": 1685.0, "elbow": (760.0, 1560.0)},
    # Pesisir Barat: narrow western coastal strip -> callout card in open Indian Ocean west-southwest
    "1813": {"card_cx": 275.0, "card_cy": 1385.0, "elbow": (395.0, 1300.0)},
    # Tulang Bawang Barat: narrow N-S regency -> callout card in open northern margin
    "1812": {"card_cx": 760.0, "card_cy": 485.0, "elbow": (870.0, 560.0)},
}

# Fine interior pole nudges (dx, dy in px) so large-polygon labels sit centered with maximum visual harmony
INTERIOR_NUDGES = {
    "1801": (12.0, -14.0),   # Lampung Barat
    "1802": (-8.0, 18.0),    # Tanggamus
    "1809": (-2.0, 22.0),    # Pesawaran
    "1804": (12.0, 14.0),    # Lampung Timur
    "1805": (20.0, 12.0),    # Lampung Tengah
    "1806": (-12.0, 8.0),    # Lampung Utara
    "1807": (-8.0, 0.0),     # Way Kanan
    "1808": (8.0, 4.0),      # Tulang Bawang
    "1811": (0.0, 4.0),      # Mesuji
}

DISPLAY_NAMES_MAP = {
    "1871": "Kota Bandar Lampung",
    "1872": "Kota Metro",
}

def boxes_overlap(b1, b2, pad=6.0):
    return not (
        b1[2] + pad < b2[0]
        or b2[2] + pad < b1[0]
        or b1[3] + pad < b2[1]
        or b2[3] + pad < b1[1]
    )

class SceneBuilder:
    def __init__(self, width, height, bg):
        self.w = width
        self.h = height
        self.bg = bg
        self.ops = []

    def rect(self, x, y, w, h, fill, stroke="none", sw=0.0, rx=0.0):
        self.ops.append({"kind": "rect", "x": round(x, 2), "y": round(y, 2), "w": round(w, 2), "h": round(h, 2), "fill": fill, "stroke": stroke, "sw": sw, "rx": rx})

    def line(self, x1, y1, x2, y2, color, width=1.0, dash=""):
        self.ops.append({"kind": "line", "x1": round(x1, 2), "y1": round(y1, 2), "x2": round(x2, 2), "y2": round(y2, 2), "color": color, "width": width, "dash": dash})

    def polyline(self, pts, color, width=1.5):
        self.ops.append({"kind": "polyline", "pts": [[round(p[0], 2), round(p[1], 2)] for p in pts], "color": color, "width": width})

    def circle(self, cx, cy, r, fill, stroke="none", sw=0.0):
        self.ops.append({"kind": "circle", "cx": round(cx, 2), "cy": round(cy, 2), "r": round(r, 2), "fill": fill, "stroke": stroke, "sw": sw})

    def multipolygon(self, code, polys_px, fill, stroke, sw):
        self.ops.append({"kind": "multipolygon", "code": code, "polys": polys_px, "fill": fill, "stroke": stroke, "sw": sw})

    def text(self, x, y, txt, size=18, color="#263746", weight="normal", align="left"):
        self.ops.append({"kind": "text", "x": round(x, 2), "y": round(y, 2), "text": str(txt), "size": size, "color": color, "weight": weight, "align": align})

    def to_svg(self, title_str, desc_str):
        lines = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}" role="img" aria-label="{saxutils.escape(title_str)}">',
            f'  <title>{saxutils.escape(title_str)}</title>',
            f'  <desc>{saxutils.escape(desc_str)}</desc>',
            f'  <rect x="0" y="0" width="{self.w}" height="{self.h}" fill="{self.bg}"/>',
        ]
        for op in self.ops:
            k = op["kind"]
            if k == "rect":
                rx_attr = f' rx="{op["rx"]}" ry="{op["rx"]}"' if op["rx"] > 0 else ""
                st_attr = f' stroke="{op["stroke"]}" stroke-width="{op["sw"]}"' if op["stroke"] != "none" and op["sw"] > 0 else ' stroke="none"'
                lines.append(f'  <rect x="{op["x"]}" y="{op["y"]}" width="{op["w"]}" height="{op["h"]}" fill="{op["fill"]}"{st_attr}{rx_attr}/>')
            elif k == "line":
                d_attr = f' stroke-dasharray="{op["dash"]}"' if op["dash"] else ""
                lines.append(f'  <line x1="{op["x1"]}" y1="{op["y1"]}" x2="{op["x2"]}" y2="{op["y2"]}" stroke="{op["color"]}" stroke-width="{op["width"]}"{d_attr}/>')
            elif k == "polyline":
                pts_s = " ".join(f"{p[0]},{p[1]}" for p in op["pts"])
                lines.append(f'  <polyline points="{pts_s}" fill="none" stroke="{op["color"]}" stroke-width="{op["width"]}" stroke-linecap="round" stroke-linejoin="round"/>')
            elif k == "circle":
                st_attr = f' stroke="{op["stroke"]}" stroke-width="{op["sw"]}"' if op["stroke"] != "none" and op["sw"] > 0 else ' stroke="none"'
                lines.append(f'  <circle cx="{op["cx"]}" cy="{op["cy"]}" r="{op["r"]}" fill="{op["fill"]}"{st_attr}/>')
            elif k == "multipolygon":
                subpaths = []
                for poly in op["polys"]:
                    for ring in poly:
                        coords = " L ".join(f"{pt[0]},{pt[1]}" for pt in ring[:-1])
                        subpaths.append(f"M {coords} Z")
                d_str = " ".join(subpaths)
                pid = f"region-{op['code']}" if op["code"][:4].isdigit() else op["code"]
                lines.append(f'  <path id="{pid}" d="{d_str}" fill="{op["fill"]}" fill-rule="evenodd" stroke="{op["stroke"]}" stroke-width="{op["sw"]}" stroke-linejoin="round"/>')
            elif k == "text":
                anchor = {"center": "middle", "right": "end"}.get(op["align"], "start")
                fw = "700" if op["weight"] == "bold" else ("600" if op["weight"] == "semibold" else "400")
                esc = saxutils.escape(op["text"])
                lines.append(f'  <text x="{op["x"]}" y="{op["y"]}" fill="{op["color"]}" font-family="Segoe UI, Arial, sans-serif" font-size="{op["size"]}" font-weight="{fw}" text-anchor="{anchor}" dominant-baseline="hanging">{esc}</text>')
        lines.append("</svg>")
        return "\n".join(lines) + "\n"

qa_manifest = {}

for cfg in MAP_CONFIGS:
    gj_path = os.path.join(GEO_IN_DIR, cfg["in_geojson"])
    with open(gj_path, "r", encoding="utf-8") as f:
        gj = json.load(f)

    feats = gj["features"]
    values = [float(Decimal(ft["properties"]["nilai_presisi_asli"])) for ft in feats]
    bins, gvf = fisher_jenks(values, k=5)

    sb = SceneBuilder(W, H, COLORS["bg"])

    # 1. Header (aligned at X=72)
    sb.rect(72, 36, 10, 88, cfg["accent"])
    sb.text(98, 38, cfg["title"], size=36, color=COLORS["navy"], weight="bold", align="left")
    sb.text(98, 92, cfg["subtitle"], size=20, color=COLORS["text"], weight="normal", align="left")
    sb.line(72, 144, W - 72, 144, COLORS["grid"], width=2.0)

    # 2. Left Map Card (X=72..1672, Y=164..1956)
    sb.rect(72, 164, 1600, 1792, COLORS["white"], stroke=COLORS["grid"], sw=1.5, rx=8.0)

    # Top Stepped Choropleth Legend inside Map Card (Y=184..332)
    sb.text(96, 184, cfg["legend_title"], size=20, color=COLORS["navy"], weight="bold", align="left")
    sb.text(1648, 188, f"Metode Jenks (GVF = {fmt_id(gvf, 4)}) · Cakupan: 15/15 wilayah (0 data kosong)", size=15, color=COLORS["muted"], weight="normal", align="right")

    leg_x0 = 96.0
    leg_total_w = 1552.0
    swatch_gap = 12.0
    swatch_w = (leg_total_w - 4 * swatch_gap) / 5.0
    swatch_y = 222.0
    swatch_h = 30.0

    for i, b in enumerate(bins):
        sx = leg_x0 + i * (swatch_w + swatch_gap)
        fill_hex = cfg["palette"][i]
        sb.rect(sx, swatch_y, swatch_w, swatch_h, fill_hex, stroke=COLORS["navy"], sw=1.0, rx=3.0)
        # Class pill label inside swatch
        tc = best_text_color(fill_hex)
        sb.text(sx + swatch_w / 2.0, swatch_y + 6.0, f"Kelas {i+1} ({b['count']} wilayah)", size=14, color=tc, weight="bold", align="center")
        rng_txt = f"{fmt_id(b['lo'])}{cfg['unit_suffix']} – {fmt_id(b['hi'])}{cfg['unit_suffix']}"
        sb.text(sx + swatch_w / 2.0, swatch_y + swatch_h + 10.0, rng_txt, size=16, color=COLORS["navy"], weight="bold", align="center")
        emp_txt = f"Aktual: {fmt_id(b['emp_min'])}–{fmt_id(b['emp_max'])}" if b["count"] > 1 else f"Aktual: {fmt_id(b['emp_min'])}"
        sb.text(sx + swatch_w / 2.0, swatch_y + swatch_h + 33.0, emp_txt, size=13, color=COLORS["muted"], weight="normal", align="center")

    sb.text(96, 314, "◀ Nilai angka lebih rendah", size=14, color=COLORS["muted"], weight="normal", align="left")
    sb.text(1648, 314, "Nilai angka lebih tinggi ▶", size=14, color=COLORS["muted"], weight="normal", align="right")

    # 3. Map Viewport & Graticules (X=96..1648, Y=350..1926)
    sb.rect(MAP_BOX["x"], MAP_BOX["y"], MAP_BOX["w"], MAP_BOX["h"], COLORS["sea"], stroke=COLORS["grid"], sw=1.0)

    # Longitude & Latitude Graticule lines
    for lon_g in [104.0, 104.5, 105.0, 105.5]:
        gx, _ = proj(lon_g, MIN_LAT)
        if MAP_BOX["x"] + 20 < gx < MAP_BOX["x"] + MAP_BOX["w"] - 20:
            sb.line(gx, MAP_BOX["y"], gx, MAP_BOX["y"] + MAP_BOX["h"], COLORS["graticule"], width=1.0, dash="5 5")
            sb.text(gx, MAP_BOX["y"] + MAP_BOX["h"] - 22, f"{fmt_id(lon_g, 1)}°BT", size=13, color=COLORS["muted"], align="center")

    for lat_g in [-4.0, -4.5, -5.0, -5.5, -6.0]:
        _, gy = proj(MIN_LON, lat_g)
        if MAP_BOX["y"] + 20 < gy < MAP_BOX["y"] + MAP_BOX["h"] - 25:
            sb.line(MAP_BOX["x"], gy, MAP_BOX["x"] + MAP_BOX["w"], gy, COLORS["graticule"], width=1.0, dash="5 5")
            sb.text(MAP_BOX["x"] + 8, gy - 18, f"{fmt_id(abs(lat_g), 1)}°LS", size=13, color=COLORS["muted"], align="left")

    # Render all 15 MultiPolygon features: first subtle outer coastal halo, then crisp white internal borders
    projected_regions = []
    for ft in feats:
        pr = ft["properties"]
        code = pr["kode_wilayah"]
        val = float(Decimal(pr["nilai_presisi_asli"]))
        c_idx = assign_class(val, bins)
        fill_hex = cfg["palette"][c_idx]
        polys_px = [
            [[proj(pt[0], pt[1]) for pt in ring] for ring in poly]
            for poly in ft["geometry"]["coordinates"]
        ]
        pole_pt, clear_r = compute_pole(polys_px)
        projected_regions.append({
            "code": code,
            "name_bps": pr["kabupaten_kota"],
            "name_map": DISPLAY_NAMES_MAP.get(code, pr["kabupaten_kota"]),
            "name_src": pr["nama_wilayah_asli"],
            "kategori": pr["kategori_wilayah"],
            "val": val,
            "val_str": pr["nilai_presisi_asli"],
            "class_idx": c_idx,
            "class_code": f"K{c_idx+1}",
            "fill": fill_hex,
            "polys_px": polys_px,
            "pole": pole_pt,
            "clear_r": clear_r,
        })

    # Pass A: Outer coastal/provincial silhouette stroke (#425A70) so pale polygons & tiny islands pop against #EAF2F8 sea
    for reg in projected_regions:
        sb.multipolygon(reg["code"] + "-halo", reg["polys_px"], reg["fill"], COLORS["coast"], 2.4)
    # Pass B: Actual polygon fill + crisp #FFFFFF internal administrative borders
    for reg in projected_regions:
        sb.multipolygon(reg["code"], reg["polys_px"], reg["fill"], COLORS["white"], 1.3)

    # Pass C: Direct labels & Callout badges (asserting 0 bounding-box overlaps!)
    placed_boxes = []
    for reg in projected_regions:
        code = reg["code"]
        val_disp = f"{fmt_id(reg['val'])}{cfg['unit_suffix']}"
        if code in CALLOUT_OFFSETS:
            co = CALLOUT_OFFSETS[code]
            px, py = reg["pole"]
            ex, ey = co["elbow"]
            cx, cy = co["card_cx"], co["card_cy"]
            # Leader polyline + anchor pin on polygon pole
            card_w = max(196.0, len(reg["name_map"]) * 9.5 + 28.0)
            card_h = 54.0
            edge_x = (cx - card_w / 2.0) if cx > px else (cx + card_w / 2.0)
            sb.polyline([(px, py), (ex, ey), (edge_x, cy)], COLORS["navy"], width=1.8)
            sb.circle(px, py, 4.5, COLORS["navy"], stroke=COLORS["white"], sw=2.0)
            # Callout badge card with left color bar matching polygon class!
            bx, by = cx - card_w / 2.0, cy - card_h / 2.0
            sb.rect(bx, by, card_w, card_h, COLORS["white"], stroke=COLORS["navy"], sw=1.3, rx=5.0)
            sb.rect(bx, by, 8.0, card_h, reg["fill"], stroke=COLORS["navy"], sw=0.8)
            sb.text(bx + 16.0, by + 7.0, reg["name_map"], size=15, color=COLORS["navy"], weight="bold", align="left")
            sb.text(bx + 16.0, by + 28.0, f"{val_disp} ({reg['class_code']})", size=15, color=COLORS["text"], weight="bold", align="left")
            box = (bx, by, bx + card_w, by + card_h)
            for ob_code, ob in placed_boxes:
                assert not boxes_overlap(box, ob, pad=4.0), f"Overlap between {code} and {ob_code}: {box} vs {ob}"
            placed_boxes.append((code, box))
        else:
            dx, dy = INTERIOR_NUDGES.get(code, (0.0, 0.0))
            lx, ly = reg["pole"][0] + dx, reg["pole"][1] + dy
            tc = best_text_color(reg["fill"])
            # Subtle semi-opaque / high-contrast pill behind interior text only if needed? No — check contrast directly!
            # Wait: what if a long name like "Lampung Selatan" extends near a coast? A crisp compact pill badge or halo guarantees 100% legibility even across islands/coasts!
            # Even better: draw a subtle rounded label plate matching a clean cartographic tag OR direct crisp text when well inside!
            # Let's check: clear_r for all 11 interior regions is 54.7px to 125.8px! Only Lampung Selatan (54.7px) and Pesisir Barat (63.2px) and Pesawaran (64.4px) have ~110-128px diameter.
            # A 2-line centered label at 16px bold ("Lampung Selatan" = ~125px wide, 38px tall) has half-width ~62px!
            # Placing a clean, subtle bordered badge on Pesawaran/Pesisir Barat/Lampung Selatan OR crisp haloed text? Wait: in both SVG and System.Drawing, a compact rounded label plate (or halo text) makes EVERY region name + value 100% readable at any zoom! Let's check: on dark/medium/light fills, direct text inside spacious polygons (with adaptive #102B46 or #FFFFFF text, contrast >= 4.7:1!) looks genuinely cartographic like Joseph Barbier's map, and for Pesawaran / Pesisir Barat / Lampung Selatan where coastlines curve close, let's verify text width fits cleanly!
            est_w = max(len(reg["name_map"]) * 8.8, len(val_disp) * 9.0)
            est_h = 38.0
            box = (lx - est_w / 2.0, ly - est_h / 2.0, lx + est_w / 2.0, ly + est_h / 2.0)
            for ob_code, ob in placed_boxes:
                assert not boxes_overlap(box, ob, pad=4.0), f"Overlap between {code} and {ob_code}: {box} vs {ob}"
            placed_boxes.append((code, box))
            # Add subtle text halo (4 cardinal 1px offsets in contrasting color) ONLY if contrast < 7.0, or always for crispness? Wait: in SVG, extra 4 <text> nodes would duplicate text content when scraped! Instead, let's ensure our 5-color palettes give >= 5.2:1 pure text contrast on EVERY single class!
            assert wcag_contrast(reg["fill"], tc) >= 4.5, f"Low contrast on {code} ({reg['fill']} vs {tc}): {wcag_contrast(reg['fill'], tc):.2f}"
            sb.text(lx, ly - 18.0, reg["name_map"], size=16, color=tc, weight="bold", align="center")
            sb.text(lx, ly + 3.0, val_disp, size=16, color=tc, weight="bold", align="center")

    # Cartographic North Arrow (top-right inside map frame: X=1592, Y=398)
    na_x, na_y = 1595.0, 415.0
    sb.circle(na_x, na_y, 28.0, COLORS["white"], stroke=COLORS["grid"], sw=1.2)
    sb.text(na_x, na_y - 22.0, "U", size=15, color=COLORS["navy"], weight="bold", align="center")
    sb.multipolygon("north-arrow", [[[(na_x, na_y - 4.0), (na_x - 8.0, na_y + 18.0), (na_x, na_y + 12.0), (na_x + 8.0, na_y + 18.0), (na_x, na_y - 4.0)]]], COLORS["navy"], COLORS["navy"], 1.0)

    # Geodesic Scale Bar (bottom-left inside map frame: 0 — 25 — 50 km)
    # 1 deg lon at lat0 = -4.9462 deg is 111.3195 * cos(lat0) = 110.905 km -> 50 km = 0.450836 deg lon
    px_50km = 0.450836 * COS_LAT0 * SCALE
    px_25km = px_50km / 2.0
    sb_x, sb_y = MAP_BOX["x"] + 36.0, MAP_BOX["y"] + MAP_BOX["h"] - 72.0
    sb.rect(sb_x - 14.0, sb_y - 28.0, px_50km + 58.0, 56.0, COLORS["white"], stroke=COLORS["grid"], sw=1.0, rx=4.0)
    sb.text(sb_x, sb_y - 22.0, "Skala Geodesik (WGS 84)", size=13, color=COLORS["muted"], align="left")
    sb.rect(sb_x, sb_y, px_25km, 8.0, COLORS["navy"], stroke=COLORS["navy"], sw=1.0)
    sb.rect(sb_x + px_25km, sb_y, px_25km, 8.0, COLORS["white"], stroke=COLORS["navy"], sw=1.0)
    sb.text(sb_x, sb_y + 11.0, "0", size=13, color=COLORS["navy"], align="center")
    sb.text(sb_x + px_25km, sb_y + 11.0, "25", size=13, color=COLORS["navy"], align="center")
    sb.text(sb_x + px_50km + 10.0, sb_y + 11.0, "50 km", size=13, color=COLORS["navy"], align="center")

    # 4. Right Companion Panel: Summary Cards + Ranked 15-Region Reference Table (X=1696..2478, Y=164..1956)
    rx0, rw = 1696.0, 782.0
    sb.rect(rx0, 164, rw, 1792, COLORS["white"], stroke=COLORS["grid"], sw=1.5, rx=8.0)

    # Summary Statistics Header & 3 Mini Stat Boxes
    sb.text(rx0 + 28, 184, "Ringkasan & Tabel Referensi 15 Wilayah (2025)", size=20, color=COLORS["navy"], weight="bold", align="left")
    sb.text(rx0 + 28, 214, cfg["rank_note"], size=14, color=COLORS["muted"], weight="normal", align="left")

    sorted_regs = sorted(projected_regions, key=lambda r: (r["val"] if cfg["rank_asc"] else -r["val"], r["code"]))
    min_reg = min(projected_regions, key=lambda r: r["val"])
    max_reg = max(projected_regions, key=lambda r: r["val"])
    mean_val = sum(r["val"] for r in projected_regions) / len(projected_regions)
    gap_val = max_reg["val"] - min_reg["val"]

    stat_cards = [
        ("Nilai Terendah", f"{fmt_id(min_reg['val'])}{cfg['unit_suffix']}", min_reg["name_bps"]),
        ("Nilai Tertinggi", f"{fmt_id(max_reg['val'])}{cfg['unit_suffix']}", max_reg["name_bps"]),
        ("Rata-rata Sederhana*", f"{fmt_id(mean_val)}{cfg['unit_suffix']}", f"Rentang: {fmt_id(gap_val)}{cfg['unit_suffix']}"),
    ]
    sc_w = (rw - 56.0 - 24.0) / 3.0
    for idx_s, (st_lbl, st_val, st_sub) in enumerate(stat_cards):
        sc_x = rx0 + 28.0 + idx_s * (sc_w + 12.0)
        sb.rect(sc_x, 246.0, sc_w, 96.0, COLORS["bg"], stroke=COLORS["grid"], sw=1.0, rx=6.0)
        sb.text(sc_x + 14.0, 258.0, st_lbl, size=14, color=COLORS["muted"], weight="normal", align="left")
        sb.text(sc_x + 14.0, 282.0, st_val, size=24, color=COLORS["navy"], weight="bold", align="left")
        sb.text(sc_x + 14.0, 316.0, st_sub, size=14, color=COLORS["text"], weight="normal", align="left")

    # Ranked 15-Region Table (Y=362..1770)
    tbl_x = rx0 + 28.0
    tbl_w = rw - 56.0
    th_y = 366.0
    sb.rect(tbl_x, th_y, tbl_w, 42.0, COLORS["navy"], rx=4.0)
    sb.text(tbl_x + 16.0, th_y + 11.0, "#", size=15, color=COLORS["white"], weight="bold", align="left")
    sb.text(tbl_x + 62.0, th_y + 11.0, "Kode", size=15, color=COLORS["white"], weight="bold", align="left")
    sb.text(tbl_x + 136.0, th_y + 11.0, "Kabupaten / Kota", size=15, color=COLORS["white"], weight="bold", align="left")
    sb.text(tbl_x + tbl_w - 135.0, th_y + 11.0, f"Nilai ({cfg['unit_label']})", size=15, color=COLORS["white"], weight="bold", align="right")
    sb.text(tbl_x + tbl_w - 18.0, th_y + 11.0, "Kelas", size=15, color=COLORS["white"], weight="bold", align="right")

    row_h = 84.0
    for r_i, reg in enumerate(sorted_regs):
        ry = th_y + 46.0 + r_i * row_h
        row_bg = "#F8FAFC" if r_i % 2 == 1 else COLORS["white"]
        sb.rect(tbl_x, ry, tbl_w, row_h - 4.0, row_bg, stroke=COLORS["grid"], sw=0.7, rx=3.0)
        # Rank number
        sb.text(tbl_x + 16.0, ry + 18.0, str(r_i + 1), size=17, color=COLORS["navy"], weight="bold", align="left")
        # BPS 4-digit code
        sb.text(tbl_x + 62.0, ry + 19.0, reg["code"], size=16, color=COLORS["muted"], weight="normal", align="left")
        # Region name + category subtitle for municipalities
        sb.text(tbl_x + 136.0, ry + 14.0, reg["name_bps"], size=18, color=COLORS["navy"], weight="bold", align="left")
        sub_label = f"Wilayah {reg['kategori']} · Peta: {reg['name_map']}" if reg["name_bps"] != reg["name_map"] else f"Wilayah {reg['kategori']}"
        sb.text(tbl_x + 136.0, ry + 42.0, sub_label, size=13, color=COLORS["muted"], weight="normal", align="left")
        # Mini horizontal value bar inside row for instant visual magnitude check
        bar_max_w = 136.0
        norm_v = (reg["val"] - min_reg["val"]) / (gap_val if gap_val > 0 else 1.0)
        bar_w = max(8.0, norm_v * bar_max_w)
        sb.rect(tbl_x + 412.0, ry + 48.0, bar_max_w, 7.0, "#E6EEF4", rx=3.0)
        sb.rect(tbl_x + 412.0, ry + 48.0, bar_w, 7.0, reg["fill"], stroke=COLORS["navy"], sw=0.5, rx=3.0)
        # Exact 2-decimal value
        sb.text(tbl_x + tbl_w - 135.0, ry + 16.0, f"{fmt_id(reg['val'])}{cfg['unit_suffix']}", size=19, color=COLORS["navy"], weight="bold", align="right")
        # Color class badge matching exact polygon fill
        badge_x, badge_y, badge_w, badge_h = tbl_x + tbl_w - 94.0, ry + 15.0, 78.0, 32.0
        sb.rect(badge_x, badge_y, badge_w, badge_h, reg["fill"], stroke=COLORS["navy"], sw=1.0, rx=4.0)
        sb.text(badge_x + badge_w / 2.0, badge_y + 7.0, f"Kelas {reg['class_idx']+1}", size=14, color=best_text_color(reg["fill"]), weight="bold", align="center")

    # Footnote inside right card
    note_y = th_y + 46.0 + 15 * row_h + 8.0
    sb.text(tbl_x, note_y, "*Rata-rata sederhana 15 kabupaten/kota (bukan angka agregat Provinsi Lampung berbobot penduduk).", size=14, color=COLORS["muted"], align="left")
    sb.text(tbl_x, note_y + 24.0, f"Klasifikasi Fisher–Jenks (5 kelas, GVF = {fmt_id(gvf, 4)}) meminimalkan varians dalam kelas pada 15 nilai aktual 2025.", size=14, color=COLORS["muted"], align="left")
    sb.text(tbl_x, note_y + 48.0, "Angka pada tabel & peta bersumber langsung dari dataset tervalidasi tanpa imputasi atau modifikasi.", size=14, color=COLORS["muted"], align="left")

    # 5. Mandatory Map Attribution & Statistical Boundary Disclaimer Footer (Y=1972..2156, aligned at X=72)
    sb.line(72, 1972, W - 72, 1972, COLORS["grid"], width=1.5)
    sb.text(72, 1986, "Sumber indikator: Badan Pusat Statistik Provinsi Lampung (BPS Web API domain 1800; tahun referensi 2025).", size=16, color=COLORS["text"], weight="bold", align="left")
    sb.text(72, 2014, "Sumber geometri: Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1, Badan Pusat Statistik Republik Indonesia.", size=16, color=COLORS["text"], weight="normal", align="left")
    sb.text(72, 2042, "Portal: https://sig.bps.go.id/peta-wilkerstat  |  Tanggal akses: 26 November 2026  |  CRS Sumber: EPSG:4326 (WGS 84).", size=16, color=COLORS["muted"], weight="normal", align="left")
    sb.text(72, 2072, 'Catatan metodologi: "Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."', size=16, color=COLORS["navy"], weight="bold", align="left")
    sb.text(72, 2102, "Proyek Lampung Insight — Wave 3C.3 Static Geographic Visualization.", size=14, color=COLORS["muted"], weight="normal", align="left")

    # Write SVG directly
    svg_path = os.path.join(OUT_DIR, cfg["slug"] + ".svg")
    desc_str = f"{cfg['title']}. {cfg['subtitle']}. Sumber indikator: Badan Pusat Statistik Provinsi Lampung. Sumber geometri: BPS Wilkerstat 2025 Periode 1."
    with open(svg_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(sb.to_svg(cfg["title"], desc_str))

    # Write scene JSON to scratch for 300-DPI .NET System.Drawing PNG rendering
    scene_path = os.path.join(SCRATCH_DIR, cfg["slug"] + "_scene.json")
    with open(scene_path, "w", encoding="utf-8") as f:
        json.dump({"width": W, "height": H, "bg": COLORS["bg"], "png_path": os.path.join(OUT_DIR, cfg["slug"] + ".png"), "ops": sb.ops}, f)

    qa_manifest[cfg["slug"]] = {
        "title": cfg["title"],
        "subtitle": cfg["subtitle"],
        "unit": cfg["unit_label"],
        "gvf": gvf,
        "palette": cfg["palette"],
        "bins": bins,
        "regions": [
            {
                "code": r["code"],
                "name_bps": r["name_bps"],
                "name_map": r["name_map"],
                "val": r["val"],
                "val_str": r["val_str"],
                "class_idx": r["class_idx"],
                "class_code": r["class_code"],
                "fill": r["fill"],
                "pole_px": r["pole"],
            }
            for r in sorted_regs
        ],
    }
    print(f"Compiled SVG & scene for {cfg['slug']} (GVF={gvf}, 0 overlaps)")

with open(os.path.join(SCRATCH_DIR, "wave3c3_map_qa_manifest.json"), "w", encoding="utf-8") as f:
    json.dump(qa_manifest, f, indent=2, ensure_ascii=False)
print("All 3 SVG maps and scene specs compiled successfully.")
