"""Validate Binary Search Tree (LeetCode 98). One class per approach."""
from typing import List, Optional

from structures import TreeNode


# @approach subtree-extremes
class Solution__SubtreeExtremes:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def values(node: Optional[TreeNode]) -> List[int]:
            return values(node.left) + [node.val] + values(node.right) if node else []

        if not root:
            return True
        if root.left and max(values(root.left)) >= root.val:  # every left value must be smaller
            return False
        if root.right and min(values(root.right)) <= root.val:  # every right value must be larger
            return False
        return self.isValidBST(root.left) and self.isValidBST(root.right)
# @end


# @approach inorder-increasing
class Solution__InorderIncreasing:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        stack: List[TreeNode] = []
        prev = None
        node = root
        while stack or node:
            while node:
                stack.append(node)
                node = node.left
            node = stack.pop()
            if prev is not None and node.val <= prev:  # in-order must be strictly increasing
                return False
            prev = node.val
            node = node.right
        return True
# @end


# @approach min-max-bounds
class Solution__MinMaxBounds:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def valid(node: Optional[TreeNode], low: Optional[int], high: Optional[int]) -> bool:
            if not node:
                return True
            if (low is not None and node.val <= low) or (high is not None and node.val >= high):
                return False
            return valid(node.left, low, node.val) and valid(node.right, node.val, high)

        return valid(root, None, None)
# @end
