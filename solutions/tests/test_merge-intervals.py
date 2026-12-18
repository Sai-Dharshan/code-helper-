import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "merge-intervals"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        out = []
        for _ in range(r.randint(1, 8)):
            a = r.randint(0, 20)
            out.append([a, a + r.randint(0, 5)])
        return [out]
    cross_check(SLUG, make, reference="repeat-merge")
