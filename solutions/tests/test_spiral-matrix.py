import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "spiral-matrix"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        m, n = r.randint(1, 7), r.randint(1, 7)
        return [[[r.randint(-100, 100) for _ in range(n)] for _ in range(m)]]
    cross_check(SLUG, make, reference="visited-simulation")


def test_visits_every_cell_once():
    m, n = 10, 10
    grid = [[r * n + c for c in range(n)] for r in range(m)]
    for cls in APPROACHES.values():
        assert sorted(cls().spiralOrder(grid)) == list(range(m * n))
