"""Spiral Matrix (LeetCode 54). One class per approach."""
from typing import List


# @approach visited-simulation
class Solution__VisitedSimulation:
    def spiralOrder(self, matrix: List[List[int]]) -> List[int]:
        m, n = len(matrix), len(matrix[0])
        seen = [[False] * n for _ in range(m)]
        dirs = [(0, 1), (1, 0), (0, -1), (-1, 0)]  # right, down, left, up
        r = c = d = 0
        result = []
        for _ in range(m * n):
            result.append(matrix[r][c])
            seen[r][c] = True
            nr, nc = r + dirs[d][0], c + dirs[d][1]
            if not (0 <= nr < m and 0 <= nc < n) or seen[nr][nc]:
                d = (d + 1) % 4  # blocked: turn clockwise
                nr, nc = r + dirs[d][0], c + dirs[d][1]
            r, c = nr, nc
        return result
# @end


# @approach layer-boundaries
class Solution__LayerBoundaries:
    def spiralOrder(self, matrix: List[List[int]]) -> List[int]:
        top, bottom = 0, len(matrix) - 1
        left, right = 0, len(matrix[0]) - 1
        result = []
        while top <= bottom and left <= right:
            for c in range(left, right + 1):
                result.append(matrix[top][c])
            for r in range(top + 1, bottom + 1):
                result.append(matrix[r][right])
            if top < bottom and left < right:  # a single row or column has no way back
                for c in range(right - 1, left, -1):
                    result.append(matrix[bottom][c])
                for r in range(bottom, top, -1):
                    result.append(matrix[r][left])
            top, bottom, left, right = top + 1, bottom - 1, left + 1, right - 1
        return result
# @end
