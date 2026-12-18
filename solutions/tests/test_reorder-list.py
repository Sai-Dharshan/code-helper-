import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "reorder-list"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_randomized_cross_check():
    cross_check(SLUG, lambda r: [[r.randint(1, 9) for _ in range(r.randint(1, 12))]], reference="array-two-pointers")


def test_keeps_the_same_nodes():
    from structures import build_list
    for cls in APPROACHES.values():
        head = build_list(list(range(9)))
        before = []
        node = head
        while node:
            before.append(node)
            node = node.next
        cls().reorderList(head)
        after = []
        node = head
        while node:
            after.append(node)
            node = node.next
        assert sorted(map(id, before)) == sorted(map(id, after))  # relinked, not copied
