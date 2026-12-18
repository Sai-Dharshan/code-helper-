"""Missing Number (LeetCode 268). One class per approach."""
from typing import List


# @approach sorting
class Solution__Sorting:
    def missingNumber(self, nums: List[int]) -> int:
        for i, x in enumerate(sorted(nums)):
            if x != i:  # the first index whose value is off
                return i
        return len(nums)
# @end


# @approach gauss-sum
class Solution__GaussSum:
    def missingNumber(self, nums: List[int]) -> int:
        n = len(nums)
        return n * (n + 1) // 2 - sum(nums)
# @end


# @approach xor
class Solution__Xor:
    def missingNumber(self, nums: List[int]) -> int:
        missing = len(nums)
        for i, x in enumerate(nums):
            missing ^= i ^ x  # every present number cancels with its index
        return missing
# @end
