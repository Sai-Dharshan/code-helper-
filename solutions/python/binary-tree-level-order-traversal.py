"""Binary Tree Level Order Traversal (LeetCode 102). One class per approach."""
from collections import deque
from typing import List, Optional

from structures import TreeNode


# @approach bfs-queue
class Solution__BfsQueue:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        if not root:
            return []
        levels: List[List[int]] = []
        queue = deque([root])
        while queue:
            level = []
            for _ in range(len(queue)):  # exactly the nodes of the current level
                node = queue.popleft()
                level.append(node.val)
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            levels.append(level)
        return levels
# @end


# @approach dfs-depth
class Solution__DfsDepth:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        levels: List[List[int]] = []

        def dfs(node: Optional[TreeNode], depth: int) -> None:
            if not node:
                return
            if depth == len(levels):
                levels.append([])  # first time we reach this depth
            levels[depth].append(node.val)
            dfs(node.left, depth + 1)  # left before right keeps each level in order
            dfs(node.right, depth + 1)

        dfs(root, 0)
        return levels
# @end
