import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "apply-discount-to-prices"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        words = [r.choice(["$", "$$", "a", "1", "$" + str(r.randint(0, 999)), "$1a", "7$", "$" + str(r.randint(0, 10**10))]) for _ in range(r.randint(1, 6))]
        return [" ".join(words), r.randint(0, 100)]
    cross_check(SLUG, make, reference="split-words")
