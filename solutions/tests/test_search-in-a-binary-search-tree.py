import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "search-in-a-binary-search-tree"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    from tree_gen import random_bst_list
    cross_check(SLUG, lambda r: [random_bst_list(r) or [0], r.randint(-100, 100)], reference="recursive")
