"""Count Total Number of Colored Cells (LeetCode 2579). One class per approach."""


# @approach grid-simulation
class Solution__GridSimulation:
    def coloredCells(self, n: int) -> int:
        size = 2 * n - 1
        grid = [[False] * size for _ in range(size)]
        grid[n - 1][n - 1] = True
        for _ in range(n - 1):
            grow = [
                (r, c)
                for r in range(size)
                for c in range(size)
                if not grid[r][c]
                and any(
                    0 <= r + dr < size and 0 <= c + dc < size and grid[r + dr][c + dc]
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1))
                )
            ]
            for r, c in grow:  # colour after the scan, so growth is one step per minute
                grid[r][c] = True
        return sum(map(sum, grid))
# @end


# @approach ring-by-ring
class Solution__RingByRing:
    def coloredCells(self, n: int) -> int:
        total = 1
        for minute in range(1, n):
            total += 4 * minute  # the new diamond ring has 4 * minute cells
        return total
# @end


# @approach closed-form
class Solution__ClosedForm:
    def coloredCells(self, n: int) -> int:
        return 2 * n * n - 2 * n + 1
# @end
