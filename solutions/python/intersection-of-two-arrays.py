"""Intersection of Two Arrays (LeetCode 349). One class per approach."""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def intersection(self, nums1: List[int], nums2: List[int]) -> List[int]:
        result = []
        for x in nums1:
            if x in nums2 and x not in result:  # both are linear scans
                result.append(x)
        return result
# @end


# @approach hash-sets
class Solution__HashSets:
    def intersection(self, nums1: List[int], nums2: List[int]) -> List[int]:
        return list(set(nums1) & set(nums2))
# @end


# @approach sort-two-pointers
class Solution__SortTwoPointers:
    def intersection(self, nums1: List[int], nums2: List[int]) -> List[int]:
        a, b = sorted(nums1), sorted(nums2)
        i = j = 0
        result: List[int] = []
        while i < len(a) and j < len(b):
            if a[i] < b[j]:
                i += 1
            elif a[i] > b[j]:
                j += 1
            else:
                if not result or result[-1] != a[i]:  # sorted, so duplicates are adjacent
                    result.append(a[i])
                i += 1
                j += 1
        return result
# @end
