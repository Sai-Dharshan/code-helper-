"""Random tree generators shared by the tree tests."""
import random
from typing import List, Optional


def random_tree_list(rng: random.Random, max_nodes: int = 12, lo: int = -50, hi: int = 50) -> List[Optional[int]]:
    """A random binary tree in LeetCode level-order form."""
    n = rng.randint(0, max_nodes)
    if n == 0:
        return []
    out: List[Optional[int]] = [rng.randint(lo, hi)]
    slots, made = 1, 1
    while slots and made < n:
        for _ in range(2):
            if made < n and rng.random() < 0.7:
                out.append(rng.randint(lo, hi))
                made += 1
                slots += 1
            else:
                out.append(None)
        slots -= 1
    while out and out[-1] is None:
        out.pop()
    return out


def random_bst_list(rng: random.Random, max_nodes: int = 12) -> List[Optional[int]]:
    """A random BST (distinct values) in level-order form."""
    from structures import TreeNode, tree_to_list

    values = rng.sample(range(-100, 100), rng.randint(0, max_nodes))
    root = None
    for v in values:
        if root is None:
            root = TreeNode(v)
            continue
        node = root
        while True:
            if v < node.val:
                if node.left is None:
                    node.left = TreeNode(v)
                    break
                node = node.left
            else:
                if node.right is None:
                    node.right = TreeNode(v)
                    break
                node = node.right
    return tree_to_list(root)
