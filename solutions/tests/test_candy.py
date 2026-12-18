import copy
import random

import pytest

from solution_loader import approach_classes, case_params, load_cases

SLUG = "candy"
APPROACHES = approach_classes(SLUG)
METHOD = load_cases(SLUG)["method"]


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    args = copy.deepcopy(case["args"])
    assert getattr(APPROACHES[approach](), METHOD)(*args) == case["expected"]


def test_all_approaches_present():
    assert set(APPROACHES) == {"brute-force", "two-pass", "slope-counting"}


def test_long_descent_is_quadratic_but_correct():
    n = 400
    ratings = list(range(n, 0, -1))
    assert APPROACHES["brute-force"]().candy(ratings) == n * (n + 1) // 2


def test_max_shape_fast_approaches():
    n = 20_000
    up_down = list(range(n // 2)) + list(range(n // 2, 0, -1))
    expected = APPROACHES["two-pass"]().candy(up_down)
    assert APPROACHES["slope-counting"]().candy(up_down) == expected


def test_randomized_cross_check():
    rng = random.Random(135)
    brute = APPROACHES["brute-force"]()
    for _ in range(200):
        n = rng.randint(1, 12)
        ratings = [rng.randint(0, 4) for _ in range(n)]
        expected = brute.candy(list(ratings))
        for aid, cls in APPROACHES.items():
            assert cls().candy(list(ratings)) == expected, (aid, ratings)
