import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "angle-between-hands-of-a-clock"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_every_minute_of_the_dial():
    for h in range(1, 13):
        for m in range(60):
            cross = [cls().angleClock(h, m) for cls in APPROACHES.values()]
            assert max(cross) - min(cross) < 1e-9
            assert 0 <= cross[0] <= 180
