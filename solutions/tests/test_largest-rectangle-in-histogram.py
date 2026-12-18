import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "largest-rectangle-in-histogram"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.randint(0, 6) for _ in range(r.randint(1, 12))]])


def test_max_shape_fast_approaches():
    heights = list(range(1, 10**5 + 1))
    expected = max(h * (10**5 - h + 1) for h in heights)
    for aid in ("nearest-smaller", "monotonic-stack"):
        assert APPROACHES[aid]().largestRectangleArea(heights) == expected
