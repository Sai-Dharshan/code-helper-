import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "intersection-of-two-arrays"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.randint(0, 6) for _ in range(r.randint(1, 8))], [r.randint(0, 6) for _ in range(r.randint(1, 8))]])
