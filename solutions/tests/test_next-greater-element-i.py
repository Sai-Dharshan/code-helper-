import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "next-greater-element-i"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        nums2 = r.sample(range(0, 30), r.randint(1, 10))
        return [r.sample(nums2, r.randint(1, len(nums2))), nums2]
    cross_check(SLUG, make)
