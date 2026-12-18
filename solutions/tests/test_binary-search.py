import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "binary-search"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [sorted(r.sample(range(-30, 30), r.randint(1, 12))), r.randint(-31, 31)], reference="linear-scan")
