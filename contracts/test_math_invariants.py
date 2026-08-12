#!/usr/bin/env python3
"""Independent integer-math regression checks for Rpill curve calibration/fee math.
This is not a replacement for EVM tests; it catches arithmetic regressions before forge test.
"""
from random import Random

BPS = 10_000
TOTAL = 1_000_000_000 * 10**18
DEX = 140_625_000 * 10**18
PLATFORM = 120
MAX_CREATOR = 80
MIGRATION_FDV_USD_E18 = 40_000 * 10**18
ETH_USD_E18 = 1_875 * 10**18


def muldiv(x, y, d):
    return x * y // d


def muldiv_ceil(x, y, d):
    return (x * y + d - 1) // d


def calibrate(curve_tokens, eth_usd_e18=ETH_USD_E18):
    vts = muldiv(curve_tokens, curve_tokens, curve_tokens - DEX)
    vte = vts - curve_tokens
    final_price_usd = muldiv(MIGRATION_FDV_USD_E18, 10**18, TOTAL)
    final_price_eth = muldiv(final_price_usd, 10**18, eth_usd_e18)
    vee = muldiv(final_price_eth, vte, 10**18)
    target = muldiv(final_price_eth, DEX, 10**18)
    ves = vee - target
    return vts, vte, ves, vee, target


def quote_buy(sold, gross, creator_fee=0, curve_tokens=TOTAL-DEX):
    vts, _, ves, vee, _ = calibrate(curve_tokens)
    k = vts * ves
    x = vts - sold
    y = k // x
    remaining_net = max(0, vee - y)
    fee = PLATFORM + creator_fee
    max_gross = 0 if remaining_net == 0 else muldiv_ceil(remaining_net, BPS, BPS-fee)
    net = muldiv(gross, BPS-fee, BPS)
    if net == 0 or net > remaining_net:
        return 0, net, max_gross
    nx = k // (y+net)
    out = x-nx
    remain_tokens = curve_tokens-sold
    return min(out, remain_tokens), net, max_gross


def main():
    fair_curve = TOTAL - DEX
    vts, vte, ves, vee, target = calibrate(fair_curve)
    assert target in range(3*10**18 - 100_000_000, 3*10**18 + 100_000_000)
    initial_price_eth = muldiv(ves, 10**18, vts)
    initial_price_usd = muldiv(initial_price_eth, ETH_USD_E18, 10**18)
    initial_mcap = muldiv(initial_price_usd, TOTAL, 10**18)
    expected = int(1_071.07438 * 10**18)
    assert abs(initial_mcap - expected) < 10**14, (initial_mcap, expected)

    # Crucial end-of-curve property: ceil gross cap must map to the exact remaining net wei.
    for creator_fee in (0, 1, 40, 80):
        fee = PLATFORM + creator_fee
        for remaining in [1, 2, 3, 10, 999, 10**9, 10**18, target]:
            g = muldiv_ceil(remaining, BPS, BPS-fee)
            net = muldiv(g, BPS-fee, BPS)
            assert net == remaining, (creator_fee, remaining, g, net)

    rng = Random(0x5250494C4C)
    sold = 0
    last_out = 0
    for _ in range(20_000):
        gross = rng.randrange(10**9, 10**17)
        out, net, cap = quote_buy(sold, gross)
        assert cap >= 0
        if out:
            assert net > 0
        # For same state, larger gross should not buy fewer tokens.
        bigger = min(gross + rng.randrange(0, 10**16), cap or gross)
        out2, _, _ = quote_buy(sold, bigger)
        if bigger >= gross and gross <= cap:
            assert out2 >= out
        last_out = out

    # Creator allocation leaves DEX reserve fixed and reduces only public curve inventory.
    creator_alloc = muldiv(TOTAL, 200, BPS)
    creator_curve = TOTAL - DEX - creator_alloc
    assert creator_alloc == 20_000_000 * 10**18
    assert creator_curve == 839_375_000 * 10**18
    assert muldiv(creator_alloc, 2_000, BPS) == 4_000_000 * 10**18
    assert creator_alloc - muldiv(creator_alloc, 2_000, BPS) == 16_000_000 * 10**18

    print('RPILL_MATH_INVARIANTS_PASS')
    print('fair_curve_tokens=', fair_curve)
    print('dex_reserve_tokens=', DEX)
    print('net_graduation_target_wei=', target)
    print('initial_market_cap_usd_e18=', initial_mcap)

if __name__ == '__main__':
    main()
