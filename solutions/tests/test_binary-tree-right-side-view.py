import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "binary-tree-right-side-view"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    from tree_gen import random_tree_list
    cross_check(SLUG, lambda r: [random_tree_list(r)], reference="bfs-last-of-level")
