"""Partition Labels (LeetCode 763). One class per approach."""
from typing import List


# @approach rescan-last
class Solution__RescanLast:
    def partitionLabels(self, s: str) -> List[int]:
        sizes = []
        start = 0
        while start < len(s):
            end = s.rindex(s[start])  # the part must reach this letter's last copy
            i = start
            while i <= end:
                end = max(end, s.rindex(s[i]))  # rescans the string each time: O(n) per letter
                i += 1
            sizes.append(end - start + 1)
            start = end + 1
        return sizes
# @end


# @approach last-occurrence
class Solution__LastOccurrence:
    def partitionLabels(self, s: str) -> List[int]:
        last = {ch: i for i, ch in enumerate(s)}  # later indexes overwrite earlier ones
        sizes = []
        start = end = 0
        for i, ch in enumerate(s):
            end = max(end, last[ch])
            if i == end:  # every letter seen so far ends inside the current part
                sizes.append(end - start + 1)
                start = i + 1
        return sizes
# @end
