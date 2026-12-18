import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "reverse-integer"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [r.choice([r.randint(-999, 999), r.randint(-2**31, 2**31 - 1)])], reference="string-reversal")
