import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "linked-list-cycle"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        n = r.randint(0, 10)
        return [[[r.randint(1, 3) for _ in range(n)], r.randint(-1, n - 1) if n else -1]]
    cross_check(SLUG, make, reference="hash-set")
