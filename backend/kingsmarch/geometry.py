import math


def point_in_polygon(x, y, polygon):
    """Ray-casting point-in-polygon test. polygon is a list of (x, y)."""
    inside = False
    j = len(polygon) - 1
    for i in range(len(polygon)):
        xi, yi = polygon[i]
        xj, yj = polygon[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def distance(ax, ay, bx, by):
    return math.hypot(ax - bx, ay - by)
