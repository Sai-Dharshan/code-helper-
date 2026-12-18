"""Lucky Numbers in a Matrix (LeetCode 1380). One class per approach."""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def luckyNumbers(self, matrix: List[List[int]]) -> List[int]:
        result = []
        for row in matrix:
            for c, value in enumerate(row):
                column = [matrix[r][c] for r in range(len(matrix))]
                if value == min(row) and value == max(column):
                    result.append(value)
        return result
# @end


# @approach row-min-col-max
class Solution__RowMinColMax:
    def luckyNumbers(self, matrix: List[List[int]]) -> List[int]:
        row_mins = {min(row) for row in matrix}
        col_maxes = {max(col) for col in zip(*matrix)}
        return list(row_mins & col_maxes)  # values are distinct, so a match is one cell
# @end


# @approach single-candidate
class Solution__SingleCandidate:
    def luckyNumbers(self, matrix: List[List[int]]) -> List[int]:
        m, n = len(matrix), len(matrix[0])
        best_row_min = max(min(row) for row in matrix)
        smallest_col_max = min(max(matrix[r][c] for r in range(m)) for c in range(n))
        return [best_row_min] if best_row_min == smallest_col_max else []
# @end
