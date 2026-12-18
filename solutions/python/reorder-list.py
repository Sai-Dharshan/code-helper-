"""Reorder List (LeetCode 143). One class per approach. Each reorders the list in place."""
from typing import Optional

from structures import ListNode


# @approach array-two-pointers
class Solution__ArrayTwoPointers:
    def reorderList(self, head: Optional[ListNode]) -> None:
        nodes = []
        node = head
        while node:
            nodes.append(node)
            node = node.next
        i, j = 0, len(nodes) - 1
        while i < j:
            nodes[i].next = nodes[j]  # front -> back
            i += 1
            if i == j:
                break
            nodes[j].next = nodes[i]  # back -> next front
            j -= 1
        if nodes:
            nodes[i].next = None  # the middle node becomes the tail
# @end


# @approach stack-weave
class Solution__StackWeave:
    def reorderList(self, head: Optional[ListNode]) -> None:
        stack = []
        node = head
        while node:
            stack.append(node)
            node = node.next
        node = head
        for _ in range(len(stack) // 2):
            last = stack.pop()  # nodes come off the stack back-to-front
            nxt = node.next
            node.next = last
            last.next = nxt
            node = nxt
        if node:
            node.next = None
# @end


# @approach reverse-and-merge
class Solution__ReverseAndMerge:
    def reorderList(self, head: Optional[ListNode]) -> None:
        if not head or not head.next:
            return
        # 1. find the middle (slow ends at the end of the first half)
        slow, fast = head, head
        while fast.next and fast.next.next:
            slow, fast = slow.next, fast.next.next
        # 2. reverse the second half
        prev, cur = None, slow.next
        slow.next = None
        while cur:
            nxt = cur.next
            cur.next = prev
            prev, cur = cur, nxt
        # 3. weave the two halves together
        first, second = head, prev
        while second:
            first_next, second_next = first.next, second.next
            first.next = second
            second.next = first_next
            first, second = first_next, second_next
# @end
