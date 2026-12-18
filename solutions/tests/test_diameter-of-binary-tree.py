import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "diameter-of-binary-tree"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    from tree_gen import random_tree_list
    cross_check(SLUG, lambda r: [random_tree_list(r, 15) or [1]], reference="height-per-node")
