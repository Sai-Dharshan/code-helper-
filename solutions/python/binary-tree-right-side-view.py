"""Binary Tree Right Side View (LeetCode 199). One class per approach."""
from collections import deque
from typing import List, Optional

from structures import TreeNode


# @approach bfs-last-of-level
class Solution__BfsLastOfLevel:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        if not root:
            return []
        view = []
        queue = deque([root])
        while queue:
            size = len(queue)
            for i in range(size):
                node = queue.popleft()
                if i == size - 1:
                    view.append(node.val)  # the rightmost node of this level
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
        return view
# @end


# @approach dfs-right-first
class Solution__DfsRightFirst:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        view: List[int] = []

        def dfs(node: Optional[TreeNode], depth: int) -> None:
            if not node:
                return
            if depth == len(view):
                view.append(node.val)  # first node seen at this depth is the rightmost
            dfs(node.right, depth + 1)
            dfs(node.left, depth + 1)

        dfs(root, 0)
        return view
# @end
