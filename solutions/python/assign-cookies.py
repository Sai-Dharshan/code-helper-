"""Assign Cookies (LeetCode 455). One class per approach."""
from typing import List


# @approach smallest-fit-scan
class Solution__SmallestFitScan:
    def findContentChildren(self, g: List[int], s: List[int]) -> int:
        cookies = sorted(s)
        used = [False] * len(cookies)
        content = 0
        for greed in sorted(g):  # least greedy children first
            for i, size in enumerate(cookies):
                if not used[i] and size >= greed:  # the smallest cookie that still works
                    used[i] = True
                    content += 1
                    break
        return content
# @end


# @approach two-pointers
class Solution__TwoPointers:
    def findContentChildren(self, g: List[int], s: List[int]) -> int:
        g, s = sorted(g), sorted(s)
        child = 0
        for size in s:  # hand out cookies from smallest to largest
            if child < len(g) and size >= g[child]:
                child += 1  # this cookie satisfies the least greedy child left
        return child
# @end
