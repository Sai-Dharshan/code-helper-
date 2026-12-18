import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "count-total-number-of-colored-cells"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [r.randint(1, 25)], reference="grid-simulation")


def test_max_shape():
    n = 10**5
    for aid in ("ring-by-ring", "closed-form"):
        assert APPROACHES[aid]().coloredCells(n) == 19999800001
