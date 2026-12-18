import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "search-in-rotated-sorted-array"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        nums = sorted(r.sample(range(-20, 20), r.randint(1, 10)))
        k = r.randint(0, len(nums) - 1)
        return [nums[k:] + nums[:k], r.randint(-21, 21)]
    cross_check(SLUG, make, reference="linear-scan")
