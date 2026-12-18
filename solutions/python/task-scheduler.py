"""Task Scheduler (LeetCode 621). One class per approach."""
import heapq
from collections import Counter, deque
from typing import List


# @approach heap-simulation
class Solution__HeapSimulation:
    def leastInterval(self, tasks: List[str], n: int) -> int:
        heap = [-count for count in Counter(tasks).values()]  # max-heap of remaining counts
        heapq.heapify(heap)
        cooling: deque = deque()  # (time it becomes available, -remaining)
        time = 0
        while heap or cooling:
            time += 1
            if heap:
                remaining = heapq.heappop(heap) + 1  # run the most frequent available task
                if remaining:
                    cooling.append((time + n, remaining))
            if cooling and cooling[0][0] == time:
                heapq.heappush(heap, cooling.popleft()[1])
        return time
# @end


# @approach frame-formula
class Solution__FrameFormula:
    def leastInterval(self, tasks: List[str], n: int) -> int:
        counts = Counter(tasks).values()
        top = max(counts)
        tied = sum(1 for c in counts if c == top)  # tasks sharing the top frequency
        frames = (top - 1) * (n + 1) + tied  # top-1 full frames, plus the final partial frame
        return max(frames, len(tasks))  # many distinct tasks can fill every idle slot
# @end
