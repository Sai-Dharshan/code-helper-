"""Number of Visible People in a Queue (LeetCode 1944). One class per approach."""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def canSeePersonsCount(self, heights: List[int]) -> List[int]:
        n = len(heights)
        answer = [0] * n
        for i in range(n):
            tallest_between = 0
            for j in range(i + 1, n):
                if heights[j] > tallest_between:  # nobody in between blocks j
                    answer[i] += 1
                tallest_between = max(tallest_between, heights[j])
                if heights[j] > heights[i]:  # j blocks everyone behind it
                    break
        return answer
# @end


# @approach monotonic-stack
class Solution__MonotonicStack:
    def canSeePersonsCount(self, heights: List[int]) -> List[int]:
        n = len(heights)
        answer = [0] * n
        stack: List[int] = []  # heights to the right, decreasing from bottom to top
        for i in range(n - 1, -1, -1):
            while stack and stack[-1] < heights[i]:
                stack.pop()  # i sees this shorter person, who is hidden from everyone further left
                answer[i] += 1
            if stack:
                answer[i] += 1  # the first taller person is also visible
            stack.append(heights[i])
        return answer
# @end
