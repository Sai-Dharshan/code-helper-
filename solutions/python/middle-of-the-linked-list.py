"""Middle of the Linked List (LeetCode 876). One class per approach."""
from typing import Optional

from structures import ListNode


# @approach count-then-walk
class Solution__CountThenWalk:
    def middleNode(self, head: Optional[ListNode]) -> Optional[ListNode]:
        n, node = 0, head
        while node:
            n, node = n + 1, node.next
        node = head
        for _ in range(n // 2):  # the second middle for even n
            node = node.next
        return node
# @end


# @approach fast-slow
class Solution__FastSlow:
    def middleNode(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
        return slow
# @end
