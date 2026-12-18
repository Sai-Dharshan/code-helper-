"""Delete Node in a BST (LeetCode 450). One class per approach."""
from typing import List, Optional

from structures import TreeNode


# @approach rebuild-from-inorder
class Solution__RebuildFromInorder:
    def deleteNode(self, root: Optional[TreeNode], key: int) -> Optional[TreeNode]:
        values: List[int] = []

        def inorder(node: Optional[TreeNode]) -> None:
            if node:
                inorder(node.left)
                if node.val != key:
                    values.append(node.val)
                inorder(node.right)

        def build(lo: int, hi: int) -> Optional[TreeNode]:
            if lo > hi:
                return None
            mid = (lo + hi) // 2  # middle value as root keeps it balanced
            return TreeNode(values[mid], build(lo, mid - 1), build(mid + 1, hi))

        inorder(root)
        return build(0, len(values) - 1)
# @end


# @approach recursive-successor
class Solution__RecursiveSuccessor:
    def deleteNode(self, root: Optional[TreeNode], key: int) -> Optional[TreeNode]:
        if not root:
            return None
        if key < root.val:
            root.left = self.deleteNode(root.left, key)
        elif key > root.val:
            root.right = self.deleteNode(root.right, key)
        else:
            if not root.left:  # 0 or 1 child: splice the node out
                return root.right
            if not root.right:
                return root.left
            successor = root.right  # 2 children: copy the in-order successor up...
            while successor.left:
                successor = successor.left
            root.val = successor.val
            root.right = self.deleteNode(root.right, successor.val)  # ...and delete it below
        return root
# @end
