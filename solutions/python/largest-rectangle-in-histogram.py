"""Largest Rectangle in Histogram (LeetCode 84). One class per approach."""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def largestRectangleArea(self, heights: List[int]) -> int:
        best = 0
        for left in range(len(heights)):
            lowest = heights[left]
            for right in range(left, len(heights)):
                lowest = min(lowest, heights[right])  # height is limited by the shortest bar
                best = max(best, lowest * (right - left + 1))
        return best
# @end


# @approach nearest-smaller
class Solution__NearestSmaller:
    def largestRectangleArea(self, heights: List[int]) -> int:
        n = len(heights)
        left = [-1] * n  # index of the nearest smaller bar on the left
        right = [n] * n  # index of the nearest smaller bar on the right
        stack: List[int] = []
        for i in range(n):
            while stack and heights[stack[-1]] >= heights[i]:
                stack.pop()
            left[i] = stack[-1] if stack else -1
            stack.append(i)
        stack = []
        for i in range(n - 1, -1, -1):
            while stack and heights[stack[-1]] >= heights[i]:
                stack.pop()
            right[i] = stack[-1] if stack else n
            stack.append(i)
        return max(heights[i] * (right[i] - left[i] - 1) for i in range(n))
# @end


# @approach monotonic-stack
class Solution__MonotonicStack:
    def largestRectangleArea(self, heights: List[int]) -> int:
        stack = [-1]  # indexes of increasing heights; -1 is a sentinel left wall
        best = 0
        for i, h in enumerate(heights + [0]):  # trailing 0 flushes the stack
            while stack[-1] != -1 and heights[stack[-1]] >= h:
                height = heights[stack.pop()]
                width = i - stack[-1] - 1  # between the new top and i
                best = max(best, height * width)
            stack.append(i)
        return best
# @end
