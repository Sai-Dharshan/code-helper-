import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "search-insert-position"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [sorted(r.sample(range(-20, 20), r.randint(1, 10))), r.randint(-22, 22)], reference="linear-scan")
