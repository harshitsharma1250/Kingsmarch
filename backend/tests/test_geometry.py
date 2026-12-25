import pytest

from kingsmarch.geometry import distance, point_in_polygon

SQUARE = [(0, 0), (10, 0), (10, 10), (0, 10)]
# An L shape: the notch at the top right is outside.
L_SHAPE = [(0, 0), (10, 0), (10, 5), (5, 5), (5, 10), (0, 10)]


@pytest.mark.parametrize("x,y,expected", [(5, 5, True), (0.5, 9.5, True), (-1, 5, False), (5, 11, False), (11, 11, False)])
def test_square(x, y, expected):
    assert point_in_polygon(x, y, SQUARE) is expected


@pytest.mark.parametrize("x,y,expected", [(2, 8, True), (8, 2, True), (8, 8, False), (6, 6, False)])
def test_concave_polygon(x, y, expected):
    assert point_in_polygon(x, y, L_SHAPE) is expected


def test_distance():
    assert distance(0, 0, 3, 4) == 5
    assert distance(2, 2, 2, 2) == 0
