"""Remove Linked List Elements (LeetCode 203). One class per approach."""
from typing import Optional

from structures import ListNode


# @approach dummy-head
class Solution__DummyHead:
    def removeElements(self, head: Optional[ListNode], val: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)  # lets us delete the real head like any other node
        prev = dummy
        while prev.next:
            if prev.next.val == val:
                prev.next = prev.next.next  # unlink, but stay put: the new next may match too
            else:
                prev = prev.next
        return dummy.next
# @end


# @approach recursion
class Solution__Recursion:
    def removeElements(self, head: Optional[ListNode], val: int) -> Optional[ListNode]:
        if head is None:
            return None
        head.next = self.removeElements(head.next, val)
        return head.next if head.val == val else head
# @end
