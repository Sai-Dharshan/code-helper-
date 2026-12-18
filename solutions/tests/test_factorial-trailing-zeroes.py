import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "factorial-trailing-zeroes"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [r.randint(0, 10**4)], reference="count-each")


def test_against_real_factorials():
    import math
    for n in range(0, 300):
        s = str(math.factorial(n))
        expected = len(s) - len(s.rstrip("0"))
        for cls in APPROACHES.values():
            assert cls().trailingZeroes(n) == expected
