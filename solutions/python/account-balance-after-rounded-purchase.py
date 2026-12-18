"""Account Balance After Rounded Purchase (LeetCode 2806). One class per approach."""


# @approach check-neighbours
class Solution__CheckNeighbours:
    def accountBalanceAfterPurchase(self, purchaseAmount: int) -> int:
        lower = purchaseAmount // 10 * 10
        upper = lower + 10
        # ties go to the larger multiple
        rounded = lower if purchaseAmount - lower < upper - purchaseAmount else upper
        return 100 - rounded
# @end


# @approach add-five
class Solution__AddFive:
    def accountBalanceAfterPurchase(self, purchaseAmount: int) -> int:
        return 100 - (purchaseAmount + 5) // 10 * 10
# @end
