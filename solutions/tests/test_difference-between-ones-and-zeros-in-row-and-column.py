import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "difference-between-ones-and-zeros-in-row-and-column"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        m, n = r.randint(1, 7), r.randint(1, 7)
        return [[[r.randint(0, 1) for _ in range(n)] for _ in range(m)]]
    cross_check(SLUG, make)
