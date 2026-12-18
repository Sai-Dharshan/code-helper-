"""Min Stack (LeetCode 155). One class per approach."""
from typing import List, Tuple


# @approach scan-on-get-min
class MinStack__ScanOnGetMin:
    def __init__(self):
        self.items: List[int] = []

    def push(self, val: int) -> None:
        self.items.append(val)

    def pop(self) -> None:
        self.items.pop()

    def top(self) -> int:
        return self.items[-1]

    def getMin(self) -> int:
        return min(self.items)  # O(n): fails the O(1) requirement
# @end


# @approach pair-stack
class MinStack__PairStack:
    def __init__(self):
        self.items: List[Tuple[int, int]] = []  # (value, minimum of everything up to here)

    def push(self, val: int) -> None:
        current_min = min(val, self.items[-1][1]) if self.items else val
        self.items.append((val, current_min))

    def pop(self) -> None:
        self.items.pop()

    def top(self) -> int:
        return self.items[-1][0]

    def getMin(self) -> int:
        return self.items[-1][1]
# @end


# @approach two-stacks
class MinStack__TwoStacks:
    def __init__(self):
        self.items: List[int] = []
        self.mins: List[int] = []  # only values that were a new minimum (or tied it)

    def push(self, val: int) -> None:
        self.items.append(val)
        if not self.mins or val <= self.mins[-1]:
            self.mins.append(val)

    def pop(self) -> None:
        if self.items.pop() == self.mins[-1]:
            self.mins.pop()

    def top(self) -> int:
        return self.items[-1]

    def getMin(self) -> int:
        return self.mins[-1]
# @end
