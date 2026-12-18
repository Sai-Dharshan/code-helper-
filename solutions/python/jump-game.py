"""Jump Game (LeetCode 55). One class per approach."""
from typing import List


# @approach dp-good-indexes
class Solution__DpGoodIndexes:
    def canJump(self, nums: List[int]) -> bool:
        n = len(nums)
        good = [False] * n  # good[i]: the last index is reachable from i
        good[-1] = True
        for i in range(n - 2, -1, -1):
            furthest = min(i + nums[i], n - 1)
            good[i] = any(good[j] for j in range(i + 1, furthest + 1))
        return good[0]
# @end


# @approach backward-goal
class Solution__BackwardGoal:
    def canJump(self, nums: List[int]) -> bool:
        goal = len(nums) - 1
        for i in range(len(nums) - 2, -1, -1):
            if i + nums[i] >= goal:
                goal = i  # reaching i is now enough
        return goal == 0
# @end


# @approach max-reach
class Solution__MaxReach:
    def canJump(self, nums: List[int]) -> bool:
        reach = 0
        for i, jump in enumerate(nums):
            if i > reach:  # stuck: index i is beyond anything reachable
                return False
            reach = max(reach, i + jump)
        return True
# @end
