"""Linked List Cycle (LeetCode 141). One class per approach."""
from typing import Optional

from structures import ListNode


# @approach hash-set
class Solution__HashSet:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        seen = set()
        node = head
        while node:
            if node in seen:  # identity, not value: values may repeat
                return True
            seen.add(node)
            node = node.next
        return False
# @end


# @approach floyd
class Solution__Floyd:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        slow = fast = head
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
            if slow is fast:
                return True
        return False
# @end
