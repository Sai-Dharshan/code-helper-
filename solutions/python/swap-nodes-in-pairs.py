"""Swap Nodes in Pairs (LeetCode 24). One class per approach."""
from typing import Optional

from structures import ListNode


# @approach recursion
class Solution__Recursion:
    def swapPairs(self, head: Optional[ListNode]) -> Optional[ListNode]:
        if not head or not head.next:
            return head
        second = head.next
        head.next = self.swapPairs(second.next)  # the rest, already swapped
        second.next = head
        return second
# @end


# @approach iterative-dummy
class Solution__IterativeDummy:
    def swapPairs(self, head: Optional[ListNode]) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        prev = dummy
        while prev.next and prev.next.next:
            first, second = prev.next, prev.next.next
            first.next = second.next  # 1. first skips over second
            second.next = first  # 2. second points back at first
            prev.next = second  # 3. the previous pair now leads to second
            prev = first
        return dummy.next
# @end
