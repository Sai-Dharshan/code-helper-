import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "lemonade-change"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.choice([5, 5, 10, 20]) for _ in range(r.randint(1, 12))]], reference="register-list")
