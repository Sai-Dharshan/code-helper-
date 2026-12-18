import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "delete-node-in-a-bst"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    from tree_gen import random_bst_list

    def make(r):
        tree = random_bst_list(r)
        present = [v for v in tree if v is not None]
        key = r.choice(present) if present and r.random() < 0.8 else 1000
        return [tree, key]
    cross_check(SLUG, make, reference="rebuild-from-inorder")
