import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "rotate-image"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        n = r.randint(1, 8)
        return [[[r.randint(-1000, 1000) for _ in range(n)] for _ in range(n)]]
    cross_check(SLUG, make, reference="extra-matrix")


def test_four_rotations_is_identity():
    n = 20
    grid = [[r * n + c for c in range(n)] for r in range(n)]
    for cls in APPROACHES.values():
        m = [row[:] for row in grid]
        for _ in range(4):
            cls().rotate(m)
        assert m == grid
