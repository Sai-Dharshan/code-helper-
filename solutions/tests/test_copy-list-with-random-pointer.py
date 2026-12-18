import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "copy-list-with-random-pointer"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    def make(r):
        n = r.randint(0, 8)
        return [[[r.randint(-5, 5), r.choice([None] + list(range(n)))] for _ in range(n)]]
    cross_check(SLUG, make, reference="hash-map")


def test_copy_is_deep_and_original_is_restored():
    from structures import build_random_list, random_list_to_pairs
    pairs = [[7, None], [13, 0], [11, 4], [10, 2], [1, 0]]
    for cls in APPROACHES.values():
        head = build_random_list(pairs)
        originals = set()
        node = head
        while node:
            originals.add(id(node))
            node = node.next
        copy = cls().copyRandomList(head)
        node = copy
        while node:
            assert id(node) not in originals
            assert node.random is None or id(node.random) not in originals
            node = node.next
        assert random_list_to_pairs(head) == pairs  # the input list is left as it was
