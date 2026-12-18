import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "reverse-words-in-a-string"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        words = ["".join(r.choice("ab1Z") for _ in range(r.randint(1, 3))) for _ in range(r.randint(1, 5))]
        return ["".join(" " * r.randint(0 if i else 0, 3) + w for i, w in enumerate(words)) + " " * r.randint(0, 3)]
    cross_check(SLUG, make, reference="split-reverse")
