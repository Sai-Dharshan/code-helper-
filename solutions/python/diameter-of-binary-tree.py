"""Diameter of Binary Tree (LeetCode 543). One class per approach."""
from typing import Optional

from structures import TreeNode


# @approach height-per-node
class Solution__HeightPerNode:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        def height(node: Optional[TreeNode]) -> int:
            return 0 if not node else 1 + max(height(node.left), height(node.right))

        if not root:
            return 0
        through_root = height(root.left) + height(root.right)  # edges on the path via root
        return max(through_root, self.diameterOfBinaryTree(root.left), self.diameterOfBinaryTree(root.right))
# @end


# @approach single-dfs
class Solution__SingleDfs:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        best = 0

        def height(node: Optional[TreeNode]) -> int:
            nonlocal best
            if not node:
                return 0
            left, right = height(node.left), height(node.right)
            best = max(best, left + right)  # longest path that turns at this node
            return 1 + max(left, right)

        height(root)
        return best
# @end
