import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "find-peak-element"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_every_answer_is_a_peak():
    import random
    rng = random.Random(162)
    for _ in range(300):
        nums = [rng.randint(0, 6)]
        for _ in range(rng.randint(0, 12)):
            nums.append(rng.choice([v for v in range(7) if v != nums[-1]]))  # adjacent values differ
        for cls in APPROACHES.values():
            i = cls().findPeakElement(list(nums))
            left = nums[i - 1] if i > 0 else float("-inf")
            right = nums[i + 1] if i + 1 < len(nums) else float("-inf")
            assert left < nums[i] > right, (nums, i)
