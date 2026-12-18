import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "largest-local-values-in-a-matrix"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        n = r.randint(3, 8)
        return [[[r.randint(1, 20) for _ in range(n)] for _ in range(n)]]
    cross_check(SLUG, make, reference="scan-windows")
