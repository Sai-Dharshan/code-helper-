"""Sort Colors (LeetCode 75). One class per approach. Each sorts `nums` in place."""
from typing import List


# @approach built-in-sort
class Solution__BuiltInSort:
    def sortColors(self, nums: List[int]) -> None:
        nums.sort()
# @end


# @approach counting
class Solution__Counting:
    def sortColors(self, nums: List[int]) -> None:
        counts = [0, 0, 0]
        for x in nums:
            counts[x] += 1
        i = 0
        for color in range(3):  # rewrite: all 0s, then 1s, then 2s
            for _ in range(counts[color]):
                nums[i] = color
                i += 1
# @end


# @approach dutch-flag
class Solution__DutchFlag:
    def sortColors(self, nums: List[int]) -> None:
        low, mid, high = 0, 0, len(nums) - 1
        # [0, low) = 0s, [low, mid) = 1s, (high, end] = 2s, [mid, high] = unknown
        while mid <= high:
            if nums[mid] == 0:
                nums[low], nums[mid] = nums[mid], nums[low]
                low += 1
                mid += 1
            elif nums[mid] == 1:
                mid += 1
            else:
                nums[mid], nums[high] = nums[high], nums[mid]
                high -= 1  # don't advance mid: the swapped-in value is unknown
# @end
