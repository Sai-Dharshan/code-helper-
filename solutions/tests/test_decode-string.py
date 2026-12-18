import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "decode-string"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        def gen(depth):
            parts = []
            for _ in range(r.randint(1, 3)):
                if depth < 3 and r.random() < 0.4:
                    parts.append(f"{r.randint(1, 12)}[{gen(depth + 1)}]")
                else:
                    parts.append(r.choice("abc"))
            return "".join(parts)
        return [gen(0)]
    cross_check(SLUG, make, reference="stack")
