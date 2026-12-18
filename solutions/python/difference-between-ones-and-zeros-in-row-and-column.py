"""Difference Between Ones and Zeros in Row and Column (LeetCode 2482). One class per approach."""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def onesMinusZeros(self, grid: List[List[int]]) -> List[List[int]]:
        m, n = len(grid), len(grid[0])
        diff = [[0] * n for _ in range(m)]
        for i in range(m):
            for j in range(n):
                ones_row = sum(grid[i])
                ones_col = sum(grid[r][j] for r in range(m))
                diff[i][j] = ones_row + ones_col - (n - ones_row) - (m - ones_col)
        return diff
# @end


# @approach precompute-counts
class Solution__PrecomputeCounts:
    def onesMinusZeros(self, grid: List[List[int]]) -> List[List[int]]:
        m, n = len(grid), len(grid[0])
        ones_row = [sum(row) for row in grid]
        ones_col = [sum(col) for col in zip(*grid)]
        # ones - zeros = ones - (len - ones) = 2*ones - len, for the row and for the column
        return [[2 * ones_row[i] + 2 * ones_col[j] - m - n for j in range(n)] for i in range(m)]
# @end
