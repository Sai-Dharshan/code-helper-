"""Search in Rotated Sorted Array (LeetCode 33). One class per approach."""
from typing import List


# @approach linear-scan
class Solution__LinearScan:
    def search(self, nums: List[int], target: int) -> int:
        for i, x in enumerate(nums):
            if x == target:
                return i
        return -1
# @end


# @approach pivot-then-search
class Solution__PivotThenSearch:
    def search(self, nums: List[int], target: int) -> int:
        # 1. index of the smallest element (the rotation point)
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] > nums[hi]:
                lo = mid + 1
            else:
                hi = mid
        pivot = lo
        # 2. pick the sorted half that could hold target, then binary search it
        lo, hi = (pivot, len(nums) - 1) if nums[pivot] <= target <= nums[-1] else (0, pivot - 1)
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1
# @end


# @approach one-pass-binary
class Solution__OnePassBinary:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[lo] <= nums[mid]:  # left half [lo, mid] is sorted
                if nums[lo] <= target < nums[mid]:
                    hi = mid - 1
                else:
                    lo = mid + 1
            else:  # right half [mid, hi] is sorted
                if nums[mid] < target <= nums[hi]:
                    lo = mid + 1
                else:
                    hi = mid - 1
        return -1
# @end
