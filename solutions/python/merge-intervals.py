"""Merge Intervals (LeetCode 56). One class per approach."""
from typing import List


# @approach repeat-merge
class Solution__RepeatMerge:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        items = [list(iv) for iv in intervals]
        merged_any = True
        while merged_any:
            merged_any = False
            for i in range(len(items)):
                for j in range(i + 1, len(items)):
                    a, b = items[i], items[j]
                    if a[0] <= b[1] and b[0] <= a[1]:  # they overlap (or touch)
                        items[i] = [min(a[0], b[0]), max(a[1], b[1])]
                        items.pop(j)
                        merged_any = True
                        break
                if merged_any:
                    break
        return sorted(items)
# @end


# @approach sort-and-sweep
class Solution__SortAndSweep:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        merged: List[List[int]] = []
        for start, end in sorted(intervals):  # by start
            if merged and start <= merged[-1][1]:
                merged[-1][1] = max(merged[-1][1], end)  # extend the current block
            else:
                merged.append([start, end])
        return merged
# @end
