import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "min-stack"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_random_operation_sequences_agree():
    import random
    rng = random.Random(155)
    for _ in range(200):
        stacks = {aid: cls() for aid, cls in APPROACHES.items()}
        size = 0
        for _ in range(30):
            op = rng.choice(["push", "push", "pop", "top", "getMin"]) if size else "push"
            arg = [rng.randint(-5, 5)] if op == "push" else []
            results = {aid: getattr(s, op)(*arg) for aid, s in stacks.items()}
            assert len(set(map(repr, results.values()))) == 1, (op, results)
            size += 1 if op == "push" else -1 if op == "pop" else 0
