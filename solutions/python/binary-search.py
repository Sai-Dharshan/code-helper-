"""Binary Search (LeetCode 704). One class per approach."""
from typing import List


# @approach linear-scan
class Solution__LinearScan:
    def search(self, nums: List[int], target: int) -> int:
        for i, x in enumerate(nums):
            if x == target:
                return i
        return -1
# @end


# @approach binary-search
class Solution__BinarySearch:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:  # search space is [lo, hi]
            mid = lo + (hi - lo) // 2  # avoids overflow in fixed-width languages
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1
# @end
