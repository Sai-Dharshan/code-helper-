"""Candy (LeetCode 135). One class per approach.

Each `# @approach <id>` ... `# @end` region is shown on the site verbatim,
except that `__Suffix` is stripped from class names (Solution__TwoPass ->
Solution), so the displayed code is paste-ready for LeetCode.
"""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def candy(self, ratings: List[int]) -> int:
        n = len(ratings)
        candies = [1] * n
        changed = True
        while changed:
            changed = False
            for i in range(n):
                if i > 0 and ratings[i] > ratings[i - 1] and candies[i] <= candies[i - 1]:
                    candies[i] = candies[i - 1] + 1
                    changed = True
                if i < n - 1 and ratings[i] > ratings[i + 1] and candies[i] <= candies[i + 1]:
                    candies[i] = candies[i + 1] + 1
                    changed = True
        return sum(candies)
# @end


# @approach two-pass
class Solution__TwoPass:
    def candy(self, ratings: List[int]) -> int:
        n = len(ratings)
        left = [1] * n
        for i in range(1, n):
            if ratings[i] > ratings[i - 1]:
                left[i] = left[i - 1] + 1

        right = [1] * n
        for i in range(n - 2, -1, -1):
            if ratings[i] > ratings[i + 1]:
                right[i] = right[i + 1] + 1

        return sum(max(l, r) for l, r in zip(left, right))
# @end


# @approach slope-counting
class Solution__SlopeCounting:
    def candy(self, ratings: List[int]) -> int:
        total = 1
        up = down = peak = 0
        for i in range(1, len(ratings)):
            if ratings[i] > ratings[i - 1]:
                up += 1
                peak = up
                down = 0
                total += up + 1
            elif ratings[i] == ratings[i - 1]:
                up = down = peak = 0
                total += 1
            else:
                up = 0
                down += 1
                # the peak only needs another candy once the descent outgrows it
                total += down + (0 if peak >= down else 1)
        return total
# @end
