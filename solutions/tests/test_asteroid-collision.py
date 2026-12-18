import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "asteroid-collision"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.choice([-1, 1]) * r.randint(1, 5) for _ in range(r.randint(2, 10))]], reference="simulate-pairs")
