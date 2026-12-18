"""Day of the Week (LeetCode 1185). One class per approach."""



# @approach count-days
class Solution__CountDays:
    def dayOfTheWeek(self, day: int, month: int, year: int) -> str:
        names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        month_days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

        def is_leap(y: int) -> bool:
            return y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)

        days = 0  # days since Friday, 1 January 1971
        for y in range(1971, year):
            days += 366 if is_leap(y) else 365
        for m in range(1, month):
            days += 29 if m == 2 and is_leap(year) else month_days[m - 1]
        days += day - 1
        return names[(5 + days) % 7]
# @end


# @approach sakamoto
class Solution__Sakamoto:
    def dayOfTheWeek(self, day: int, month: int, year: int) -> str:
        names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]
        if month < 3:
            year -= 1  # treat Jan and Feb as the end of the previous year
        return names[(year + year // 4 - year // 100 + year // 400 + offsets[month - 1] + day) % 7]
# @end
