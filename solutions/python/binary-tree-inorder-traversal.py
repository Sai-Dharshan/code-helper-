"""Binary Tree Inorder Traversal (LeetCode 94). One class per approach."""
from typing import List, Optional

from structures import TreeNode


# @approach recursive
class Solution__Recursive:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        out: List[int] = []

        def visit(node: Optional[TreeNode]) -> None:
            if node:
                visit(node.left)
                out.append(node.val)
                visit(node.right)

        visit(root)
        return out
# @end


# @approach iterative-stack
class Solution__IterativeStack:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        out: List[int] = []
        stack: List[TreeNode] = []
        node = root
        while stack or node:
            while node:  # push the whole left spine
                stack.append(node)
                node = node.left
            node = stack.pop()
            out.append(node.val)
            node = node.right
        return out
# @end


# @approach morris
class Solution__Morris:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        out: List[int] = []
        node = root
        while node:
            if not node.left:
                out.append(node.val)
                node = node.right
                continue
            pred = node.left  # rightmost node of the left subtree
            while pred.right and pred.right is not node:
                pred = pred.right
            if pred.right is None:
                pred.right = node  # thread: remember how to come back
                node = node.left
            else:
                pred.right = None  # second visit: remove the thread
                out.append(node.val)
                node = node.right
        return out
# @end
