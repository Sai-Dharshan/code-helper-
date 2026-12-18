import pytest

from solution_loader import approach_classes, case_params, cross_check, run_case

SLUG = "account-balance-after-rounded-purchase"
APPROACHES = approach_classes(SLUG)


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    run_case(SLUG, approach, case)

def test_every_amount():
    for p in range(0, 101):
        expected = 100 - min(range(0, 101, 10), key=lambda m: (abs(m - p), -m))
        for cls in APPROACHES.values():
            assert cls().accountBalanceAfterPurchase(p) == expected, p
