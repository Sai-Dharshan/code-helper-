"""Largest Local Values in a Matrix (LeetCode 2373). One class per approach."""
from typing import List


# @approach scan-windows
class Solution__ScanWindows:
    def largestLocal(self, grid: List[List[int]]) -> List[List[int]]:
        n = len(grid)
        result = [[0] * (n - 2) for _ in range(n - 2)]
        for i in range(n - 2):
            for j in range(n - 2):
                result[i][j] = max(grid[r][c] for r in range(i, i + 3) for c in range(j, j + 3))
        return result
# @end


# @approach separable
class Solution__Separable:
    def largestLocal(self, grid: List[List[int]]) -> List[List[int]]:
        n = len(grid)
        # pass 1: max of every 3 horizontal neighbours (n x (n-2))
        row_max = [[max(row[j], row[j + 1], row[j + 2]) for j in range(n - 2)] for row in grid]
        # pass 2: max of every 3 vertical neighbours of those
        return [
            [max(row_max[i][j], row_max[i + 1][j], row_max[i + 2][j]) for j in range(n - 2)]
            for i in range(n - 2)
        ]
# @end
