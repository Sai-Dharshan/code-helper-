import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "binary-tree-inorder-traversal"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    from tree_gen import random_tree_list
    cross_check(SLUG, lambda r: [random_tree_list(r)], reference="recursive")


def test_morris_restores_the_tree():
    from structures import build_tree, tree_to_list
    shape = [1, 2, 3, 4, 5, None, 8, None, None, 6, 7, 9]
    root = build_tree(shape)
    APPROACHES["morris"]().inorderTraversal(root)
    assert tree_to_list(root) == shape  # every temporary thread was removed
