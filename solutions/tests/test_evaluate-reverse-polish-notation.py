import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "evaluate-reverse-polish-notation"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        def gen(depth):
            if depth > 3 or r.random() < 0.35:
                return [str(r.randint(-20, 20))]
            op = r.choice("+-*/")
            right = gen(depth + 1)
            if op == "/":
                right = [str(r.choice([-3, -2, -1, 1, 2, 3, 7]))]
            return gen(depth + 1) + right + [op]
        return [gen(0)]
    cross_check(SLUG, make, reference="stack")
