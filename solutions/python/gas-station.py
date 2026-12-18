"""Gas Station (LeetCode 134). One class per approach."""
from typing import List


# @approach try-every-start
class Solution__TryEveryStart:
    def canCompleteCircuit(self, gas: List[int], cost: List[int]) -> int:
        n = len(gas)
        for start in range(n):
            tank = 0
            for step in range(n):
                i = (start + step) % n
                tank += gas[i] - cost[i]
                if tank < 0:
                    break
            else:
                return start  # never ran dry
        return -1
# @end


# @approach one-pass
class Solution__OnePass:
    def canCompleteCircuit(self, gas: List[int], cost: List[int]) -> int:
        if sum(gas) < sum(cost):
            return -1  # not enough fuel overall
        tank = start = 0
        for i in range(len(gas)):
            tank += gas[i] - cost[i]
            if tank < 0:  # no station in [start, i] can be the answer
                start, tank = i + 1, 0
        return start
# @end
