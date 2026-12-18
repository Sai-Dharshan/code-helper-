import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "lucky-numbers-in-a-matrix"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        m, n = r.randint(1, 6), r.randint(1, 6)
        values = r.sample(range(1, 100), m * n)  # all distinct, as the problem promises
        return [[values[i * n:(i + 1) * n] for i in range(m)]]
    cross_check(SLUG, make)
