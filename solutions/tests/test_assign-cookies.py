import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "assign-cookies"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.randint(1, 6) for _ in range(r.randint(1, 8))], [r.randint(1, 6) for _ in range(r.randint(0, 8))]], reference="smallest-fit-scan")


def test_matches_exhaustive_assignment():
    import itertools
    import random
    rng = random.Random(455)
    for _ in range(100):
        g = [rng.randint(1, 4) for _ in range(rng.randint(1, 4))]
        s = [rng.randint(1, 4) for _ in range(rng.randint(0, 4))]
        best = 0
        k = min(len(s), len(g))
        for cookies in itertools.combinations(range(len(s)), k):  # which cookies to hand out
            for children in itertools.permutations(range(len(g)), k):  # and to whom
                best = max(best, sum(1 for ck, ch in zip(cookies, children) if s[ck] >= g[ch]))
        for cls in APPROACHES.values():
            assert cls().findContentChildren(list(g), list(s)) == best
