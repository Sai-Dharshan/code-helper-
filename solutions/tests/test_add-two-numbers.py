import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "add-two-numbers"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_matches_integer_addition():
    import random
    from structures import build_list, to_array
    rng = random.Random(2)
    for _ in range(200):
        a, b = rng.randint(0, 10**30), rng.randint(0, 10**12)
        expected = [int(d) for d in reversed(str(a + b))]
        for cls in APPROACHES.values():
            l1 = build_list([int(d) for d in reversed(str(a))])
            l2 = build_list([int(d) for d in reversed(str(b))])
            assert to_array(cls().addTwoNumbers(l1, l2)) == expected
