"""Shared data structures and builders for the solution tests.

These mirror the node classes LeetCode predefines, so solution regions can
use ListNode / TreeNode / Node exactly as they would on the site.
"""
from __future__ import annotations

from collections import deque
from typing import Iterable, List, Optional


class ListNode:
    def __init__(self, val: int = 0, next: Optional["ListNode"] = None):
        self.val = val
        self.next = next

    def __repr__(self) -> str:  # pragma: no cover - debugging aid
        return f"ListNode({self.val})"


class TreeNode:
    def __init__(self, val: int = 0, left: Optional["TreeNode"] = None, right: Optional["TreeNode"] = None):
        self.val = val
        self.left = left
        self.right = right

    def __repr__(self) -> str:  # pragma: no cover - debugging aid
        return f"TreeNode({self.val})"


class Node:
    """Node with a random pointer (Copy List with Random Pointer)."""

    def __init__(self, x: int, next: Optional["Node"] = None, random: Optional["Node"] = None):
        self.val = int(x)
        self.next = next
        self.random = random


# ---------------- linked lists ----------------

def build_list(values: Iterable[int]) -> Optional[ListNode]:
    dummy = tail = ListNode()
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next


def to_array(head: Optional[ListNode], limit: int = 100_000) -> List[int]:
    out: List[int] = []
    while head is not None:
        out.append(head.val)
        head = head.next
        if len(out) > limit:
            raise AssertionError("list is longer than limit: probably contains a cycle")
    return out


def build_cycle(values: List[int], pos: int) -> Optional[ListNode]:
    """Build a list whose tail points back to index `pos` (-1 = no cycle)."""
    head = build_list(values)
    if pos < 0 or head is None:
        return head
    nodes = []
    node = head
    while node:
        nodes.append(node)
        node = node.next
    nodes[-1].next = nodes[pos]
    return head


def build_random_list(pairs: List[List[Optional[int]]]) -> Optional[Node]:
    """[[val, random_index], ...] -> head (random_index may be None)."""
    nodes = [Node(v) for v, _ in pairs]
    for i, (_, r) in enumerate(pairs):
        if i + 1 < len(nodes):
            nodes[i].next = nodes[i + 1]
        nodes[i].random = nodes[r] if r is not None else None
    return nodes[0] if nodes else None


def random_list_to_pairs(head: Optional[Node]) -> List[List[Optional[int]]]:
    nodes = []
    node = head
    while node:
        nodes.append(node)
        node = node.next
    index = {id(n): i for i, n in enumerate(nodes)}
    return [[n.val, index[id(n.random)] if n.random else None] for n in nodes]


# ---------------- binary trees ----------------

def build_tree(values: List[Optional[int]]) -> Optional[TreeNode]:
    """Level-order list with None gaps, as LeetCode prints trees."""
    if not values or values[0] is None:
        return None
    it = iter(values)
    root = TreeNode(next(it))
    queue = deque([root])
    while queue:
        node = queue.popleft()
        for side in ("left", "right"):
            try:
                v = next(it)
            except StopIteration:
                return root
            if v is not None:
                child = TreeNode(v)
                setattr(node, side, child)
                queue.append(child)
    return root


def tree_to_list(root: Optional[TreeNode]) -> List[Optional[int]]:
    out: List[Optional[int]] = []
    queue = deque([root])
    while queue:
        node = queue.popleft()
        if node is None:
            out.append(None)
            continue
        out.append(node.val)
        queue.append(node.left)
        queue.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out
