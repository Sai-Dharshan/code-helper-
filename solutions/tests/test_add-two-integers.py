import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "add-two-integers"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [r.randint(-100, 100), r.randint(-100, 100)], reference="operator")


def test_bitwise_full_32_bit_range():
    import random
    rng = random.Random(2235)
    bitwise = APPROACHES["bitwise"]()
    for _ in range(200):
        a, b = rng.randint(-2**30, 2**30), rng.randint(-2**30, 2**30)
        assert bitwise.sum(a, b) == a + b
