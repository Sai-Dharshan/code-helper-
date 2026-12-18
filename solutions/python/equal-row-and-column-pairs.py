"""Equal Row and Column Pairs (LeetCode 2352). One class per approach."""
from collections import Counter
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def equalPairs(self, grid: List[List[int]]) -> int:
        n = len(grid)
        count = 0
        for r in range(n):
            for c in range(n):
                if all(grid[r][k] == grid[k][c] for k in range(n)):
                    count += 1
        return count
# @end


# @approach hash-rows
class Solution__HashRows:
    def equalPairs(self, grid: List[List[int]]) -> int:
        rows = Counter(tuple(row) for row in grid)
        return sum(rows[tuple(col)] for col in zip(*grid))
# @end
