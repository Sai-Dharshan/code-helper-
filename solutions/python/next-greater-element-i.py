"""Next Greater Element I (LeetCode 496). One class per approach."""
from typing import Dict, List


# @approach brute-force
class Solution__BruteForce:
    def nextGreaterElement(self, nums1: List[int], nums2: List[int]) -> List[int]:
        answer = []
        for x in nums1:
            j = nums2.index(x)
            greater = -1
            for y in nums2[j + 1 :]:
                if y > x:
                    greater = y
                    break
            answer.append(greater)
        return answer
# @end


# @approach monotonic-stack
class Solution__MonotonicStack:
    def nextGreaterElement(self, nums1: List[int], nums2: List[int]) -> List[int]:
        next_greater: Dict[int, int] = {}
        stack: List[int] = []  # values still waiting for a greater one, decreasing
        for y in nums2:
            while stack and stack[-1] < y:
                next_greater[stack.pop()] = y
            stack.append(y)
        return [next_greater.get(x, -1) for x in nums1]
# @end
