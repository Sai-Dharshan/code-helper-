"""Search in a Binary Search Tree (LeetCode 700). One class per approach."""
from typing import Optional

from structures import TreeNode


# @approach recursive
class Solution__Recursive:
    def searchBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        if not root or root.val == val:
            return root
        return self.searchBST(root.left if val < root.val else root.right, val)
# @end


# @approach iterative
class Solution__Iterative:
    def searchBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        node = root
        while node and node.val != val:
            node = node.left if val < node.val else node.right  # discard the other subtree
        return node
# @end
