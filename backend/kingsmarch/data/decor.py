"""Decorative map glyphs. Positions use a fixed seed, so they never change between runs."""
import random

from ..geometry import distance, point_in_polygon
from .regions import REGIONS_BY_ID, RIVERS


def _scatter(polygon, count, seed, min_gap, avoid):
    """Pick up to `count` points well inside polygon, away from `avoid` [(x, y, r)]."""
    rng = random.Random(seed)
    xs = [p[0] for p in polygon]
    ys = [p[1] for p in polygon]
    points = []
    for _ in range(count * 300):
        if len(points) >= count:
            break
        x = rng.uniform(min(xs), max(xs))
        y = rng.uniform(min(ys), max(ys))
        probes = [(x, y), (x + 14, y), (x - 14, y), (x, y + 14), (x, y - 14)]
        if not all(point_in_polygon(px, py, polygon) for px, py in probes):
            continue
        if any(distance(x, y, ax, ay) < r for ax, ay, r in avoid):
            continue
        if any(distance(x, y, px, py) < min_gap for px, py in points):
            continue
        points.append((x, y))
    return [{"x": round(x, 1), "y": round(y, 1), "s": round(rng.uniform(0.8, 1.3), 2)} for x, y in points]


def build_decor():
    glyphs = []
    for kind, region_id, count, gap, seed in (("peak", "stonereach", 22, 40, 11),
                                              ("tree", "thornwood", 45, 30, 22)):
        region = REGIONS_BY_ID[region_id]
        avoid = [(*region["anchor"], 65), (*region["label"], 55), (780, 560, 45)]
        for g in _scatter(region["polygon"], count, seed, gap, avoid):
            glyphs.append({"kind": kind, **g})
    rivers = [{"id": r["id"], "points": [list(p) for p in r["points"]]} for r in RIVERS]
    return {"rivers": rivers, "glyphs": glyphs}


DECOR = build_decor()
