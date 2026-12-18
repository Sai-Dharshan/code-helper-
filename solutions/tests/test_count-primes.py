import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "count-primes"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [r.randint(0, 3000)], reference="trial-division")


def test_max_shape_sieves():
    for aid in ("sieve", "linear-sieve"):
        assert APPROACHES[aid]().countPrimes(5 * 10**6) == 348513
