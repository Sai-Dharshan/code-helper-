import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "candy"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)


def test_all_approaches_present():
    assert set(APPROACHES) == {"brute-force", "two-pass", "slope-counting"}


def test_long_descent_is_quadratic_but_correct():
    n = 400
    assert APPROACHES["brute-force"]().candy(list(range(n, 0, -1))) == n * (n + 1) // 2


def test_max_shape_fast_approaches():
    n = 20_000
    up_down = list(range(n // 2)) + list(range(n // 2, 0, -1))
    assert APPROACHES["slope-counting"]().candy(up_down) == APPROACHES["two-pass"]().candy(up_down)


def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.randint(0, 4) for _ in range(r.randint(1, 12))]], seed=135)
