import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "gas-station"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        n = r.randint(1, 8)
        return [[r.randint(0, 5) for _ in range(n)], [r.randint(0, 5) for _ in range(n)]]

    # several starts can work when the tank never dips below zero; LeetCode guarantees uniqueness,
    # so keep only inputs whose answer is unique (or -1)
    def make_unique(r):
        while True:
            gas, cost = make(r)
            n = len(gas)
            ok = [s for s in range(n) if all(sum(gas[(s + k) % n] - cost[(s + k) % n] for k in range(t + 1)) >= 0 for t in range(n))]
            if len(ok) <= 1:
                return [gas, cost]
    cross_check(SLUG, make_unique, reference="try-every-start")
