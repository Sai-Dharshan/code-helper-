import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "kth-smallest-element-in-a-bst"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    from tree_gen import random_bst_list

    def make(r):
        tree = random_bst_list(r, 12) or [0]
        n = sum(v is not None for v in tree)
        return [tree, r.randint(1, n)]
    cross_check(SLUG, make, reference="inorder-list")
