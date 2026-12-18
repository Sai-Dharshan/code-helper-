import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "missing-number"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        n = r.randint(1, 30)
        nums = list(range(n + 1))
        nums.remove(r.randint(0, n))
        r.shuffle(nums)
        return [nums]
    cross_check(SLUG, make, reference="sorting")
