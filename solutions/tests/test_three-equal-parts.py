import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "three-equal-parts"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.choice([0, 0, 1]) for _ in range(r.randint(3, 12))]])


def test_answer_really_splits_into_equal_values():
    import random
    rng = random.Random(927)
    fast = APPROACHES["align-ones"]()
    for _ in range(300):
        pattern = [1] + [rng.randint(0, 1) for _ in range(rng.randint(0, 4))]
        arr = []
        for _ in range(3):
            arr += [0] * rng.randint(0, 2) + pattern
        i, j = fast.threeEqualParts(arr)
        assert (i, j) != (-1, -1)
        to_int = lambda bits: int("".join(map(str, bits)) or "0", 2)  # noqa: E731
        assert to_int(arr[: i + 1]) == to_int(arr[i + 1 : j]) == to_int(arr[j:])
