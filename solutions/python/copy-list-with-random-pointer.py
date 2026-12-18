"""Copy List with Random Pointer (LeetCode 138). One class per approach."""
from typing import Optional

from structures import Node


# @approach hash-map
class Solution__HashMap:
    def copyRandomList(self, head: Optional[Node]) -> Optional[Node]:
        copies = {None: None}
        node = head
        while node:  # pass 1: one copy per original
            copies[node] = Node(node.val)
            node = node.next
        node = head
        while node:  # pass 2: wire next and random through the map
            copies[node].next = copies[node.next]
            copies[node].random = copies[node.random]
            node = node.next
        return copies[head]
# @end


# @approach interleave
class Solution__Interleave:
    def copyRandomList(self, head: Optional[Node]) -> Optional[Node]:
        if not head:
            return None
        node = head
        while node:  # 1. A -> A' -> B -> B' -> ...
            node.next = Node(node.val, node.next)
            node = node.next.next
        node = head
        while node:  # 2. the copy of X.random is X.random.next
            node.next.random = node.random.next if node.random else None
            node = node.next.next
        node, copy_head = head, head.next
        while node:  # 3. unzip the two lists
            copy = node.next
            node.next = copy.next
            copy.next = copy.next.next if copy.next else None
            node = node.next
        return copy_head
# @end
