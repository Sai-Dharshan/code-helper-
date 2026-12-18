import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "equal-row-and-column-pairs"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        n = r.randint(1, 5)
        return [[[r.randint(1, 2) for _ in range(n)] for _ in range(n)]]
    cross_check(SLUG, make)
