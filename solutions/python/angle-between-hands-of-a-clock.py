"""Angle Between Hands of a Clock (LeetCode 1344). One class per approach."""


# @approach simulate
class Solution__Simulate:
    def angleClock(self, hour: int, minutes: int) -> float:
        hour_hand = minute_hand = 0.0  # both hands start at 12:00
        for _ in range((hour % 12) * 60 + minutes):
            minute_hand = (minute_hand + 6) % 360
            hour_hand += 0.5
        diff = abs(hour_hand - minute_hand)
        return min(diff, 360 - diff)
# @end


# @approach formula
class Solution__Formula:
    def angleClock(self, hour: int, minutes: int) -> float:
        hour_angle = 30 * (hour % 12) + 0.5 * minutes
        minute_angle = 6 * minutes
        diff = abs(hour_angle - minute_angle)
        return min(diff, 360 - diff)
# @end
