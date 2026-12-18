import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "thousand-separator"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [r.choice([r.randint(0, 9999), r.randint(0, 2**31 - 1)])], reference="built-in-format")
