"""Rotate Image (LeetCode 48). One class per approach. Each rotates `matrix` in place."""
from typing import List


# @approach extra-matrix
class Solution__ExtraMatrix:
    def rotate(self, matrix: List[List[int]]) -> None:
        n = len(matrix)
        rotated = [[matrix[n - 1 - c][r] for c in range(n)] for r in range(n)]
        for r in range(n):
            matrix[r][:] = rotated[r]  # copy back so the caller's matrix changes
# @end


# @approach transpose-reflect
class Solution__TransposeReflect:
    def rotate(self, matrix: List[List[int]]) -> None:
        n = len(matrix)
        for r in range(n):  # transpose: swap across the main diagonal
            for c in range(r + 1, n):
                matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
        for row in matrix:  # then mirror each row
            row.reverse()
# @end


# @approach four-way-swap
class Solution__FourWaySwap:
    def rotate(self, matrix: List[List[int]]) -> None:
        n = len(matrix)
        for layer in range(n // 2):
            first, last = layer, n - 1 - layer
            for i in range(first, last):
                offset = i - first
                top = matrix[first][i]
                matrix[first][i] = matrix[last - offset][first]  # left   -> top
                matrix[last - offset][first] = matrix[last][last - offset]  # bottom -> left
                matrix[last][last - offset] = matrix[i][last]  # right  -> bottom
                matrix[i][last] = top  # top    -> right
# @end
