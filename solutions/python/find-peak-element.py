"""Find Peak Element (LeetCode 162). One class per approach."""
from typing import List


# @approach linear-scan
class Solution__LinearScan:
    def findPeakElement(self, nums: List[int]) -> int:
        for i in range(len(nums) - 1):
            if nums[i] > nums[i + 1]:  # everything before i was rising, so i is a peak
                return i
        return len(nums) - 1
# @end


# @approach binary-search
class Solution__BinarySearch:
    def findPeakElement(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < nums[mid + 1]:
                lo = mid + 1  # uphill to the right: a peak exists there
            else:
                hi = mid  # downhill: mid or something to its left is a peak
        return lo
# @end
