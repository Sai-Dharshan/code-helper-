import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "validate-binary-search-tree"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    from tree_gen import random_bst_list, random_tree_list
    cross_check(SLUG, lambda r: [random_bst_list(r) if r.random() < 0.5 else random_tree_list(r, 8, -5, 5) or [0]], reference="subtree-extremes")
