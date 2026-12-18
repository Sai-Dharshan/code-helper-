import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "valid-number"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: ["".join(r.choice("0123+-.eE") for _ in range(r.randint(1, 7)))], reference="regex")


def test_agrees_with_float_parser():
    import random
    rng = random.Random(65)
    for _ in range(2000):
        s = "".join(rng.choice("01+-.e") for _ in range(rng.randint(1, 6)))
        try:
            float(s)
            ok = "inf" not in s and "nan" not in s and "_" not in s
        except ValueError:
            ok = False
        for cls in APPROACHES.values():
            assert cls().isNumber(s) == ok, (s, ok)
