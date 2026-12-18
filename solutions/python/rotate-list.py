"""Rotate List (LeetCode 61). One class per approach."""
from typing import Optional

from structures import ListNode


# @approach one-step-at-a-time
class Solution__OneStepAtATime:
    def rotateRight(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        if not head or not head.next:
            return head
        n = 0
        node = head
        while node:
            n, node = n + 1, node.next
        for _ in range(k % n):  # rotating n times is a no-op
            prev, tail = None, head
            while tail.next:
                prev, tail = tail, tail.next
            prev.next = None  # detach the tail...
            tail.next = head  # ...and put it in front
            head = tail
        return head
# @end


# @approach close-the-ring
class Solution__CloseTheRing:
    def rotateRight(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        if not head or not head.next:
            return head
        n, tail = 1, head
        while tail.next:
            n, tail = n + 1, tail.next
        k %= n
        if k == 0:
            return head
        tail.next = head  # close the ring
        new_tail = head
        for _ in range(n - k - 1):
            new_tail = new_tail.next
        new_head = new_tail.next
        new_tail.next = None  # cut it open at the new tail
        return new_head
# @end
