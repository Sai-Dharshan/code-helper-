"""Kth Smallest Element in a BST (LeetCode 230). One class per approach."""
from typing import List, Optional

from structures import TreeNode


# @approach inorder-list
class Solution__InorderList:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        values: List[int] = []

        def inorder(node: Optional[TreeNode]) -> None:
            if node:
                inorder(node.left)
                values.append(node.val)  # in-order visits a BST in sorted order
                inorder(node.right)

        inorder(root)
        return values[k - 1]
# @end


# @approach iterative-early-stop
class Solution__IterativeEarlyStop:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        stack: List[TreeNode] = []
        node = root
        while True:
            while node:  # go as far left as possible
                stack.append(node)
                node = node.left
            node = stack.pop()
            k -= 1
            if k == 0:
                return node.val  # stop as soon as the k-th value is visited
            node = node.right
# @end
