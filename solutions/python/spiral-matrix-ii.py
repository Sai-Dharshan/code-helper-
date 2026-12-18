"""Spiral Matrix II (LeetCode 59). One class per approach."""
from typing import List


# @approach direction-turns
class Solution__DirectionTurns:
    def generateMatrix(self, n: int) -> List[List[int]]:
        grid = [[0] * n for _ in range(n)]
        dr, dc = [0, 1, 0, -1], [1, 0, -1, 0]  # right, down, left, up
        r = c = d = 0
        for value in range(1, n * n + 1):
            grid[r][c] = value
            nr, nc = r + dr[d], c + dc[d]
            if not (0 <= nr < n and 0 <= nc < n) or grid[nr][nc]:  # wall or already filled
                d = (d + 1) % 4
                nr, nc = r + dr[d], c + dc[d]
            r, c = nr, nc
        return grid
# @end


# @approach layer-boundaries
class Solution__LayerBoundaries:
    def generateMatrix(self, n: int) -> List[List[int]]:
        grid = [[0] * n for _ in range(n)]
        top, bottom, left, right = 0, n - 1, 0, n - 1
        value = 1
        while top <= bottom:
            for c in range(left, right + 1):
                grid[top][c] = value
                value += 1
            for r in range(top + 1, bottom + 1):
                grid[r][right] = value
                value += 1
            if top < bottom:  # the centre cell of an odd n has no way back
                for c in range(right - 1, left - 1, -1):
                    grid[bottom][c] = value
                    value += 1
                for r in range(bottom - 1, top, -1):
                    grid[r][left] = value
                    value += 1
            top, bottom, left, right = top + 1, bottom - 1, left + 1, right - 1
        return grid
# @end
