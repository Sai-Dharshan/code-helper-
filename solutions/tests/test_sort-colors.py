import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "sort-colors"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.randint(0, 2) for _ in range(r.randint(1, 15))]], reference="built-in-sort")
