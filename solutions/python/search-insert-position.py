"""Search Insert Position (LeetCode 35). One class per approach."""
from typing import List


# @approach linear-scan
class Solution__LinearScan:
    def searchInsert(self, nums: List[int], target: int) -> int:
        for i, x in enumerate(nums):
            if x >= target:  # first element that is not smaller than target
                return i
        return len(nums)
# @end


# @approach binary-search
class Solution__BinarySearch:
    def searchInsert(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums)  # answer lies in [lo, hi]
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < target:
                lo = mid + 1  # mid is too small, so the answer is to its right
            else:
                hi = mid  # mid might be the answer
        return lo
# @end
