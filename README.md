# Not a programmer, yet Robby built Heyron with AI agents

[![make.fun · boost-x-daily-20261209-2000](https://make.fun/badge/boost-x-daily-20261209-2000.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261209-2000/marwan453/makefun-x-boost-6/rank.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261209-2000/marwan453/makefun-x-boost-6/reward.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)

This repository is my entry for make.fun's daily X-boost bounty of 9 December 2026:
[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261209-2000)
— a $100 prize shared by the top 50 entries, closing Friday 11 December 2026 at 03:00 WIB.

## What I did

From my public X account [@bangdemarwan12](https://x.com/bangdemarwan12) I posted four
quotes, each one answering a different recent post by [@makefunai](https://x.com/makefunai)
and each carrying my make.fun play code in its own words. I also liked each of the four
make.fun posts I answered, from the same account.

1. Quoting the Heyron post — https://x.com/bangdemarwan12/status/2130796669029740879
2. Quoting the CountryTaxCalc post — https://x.com/bangdemarwan12/status/2130797163823399422
3. Quoting the Wow Keywords post — https://x.com/bangdemarwan12/status/2130797382908735630
4. Quoting the The Marketing Vault post — https://x.com/bangdemarwan12/status/2130797620469903580

The four addresses are listed in [`POSTS.json`](POSTS.json).

## How the program works

[`main.ts`](main.ts) runs on Node.js with the standard library only and no network
access. It reads `POSTS.json` from its own directory, checks the list is well formed
(1 to 4 unique `x.com` or `twitter.com` status addresses), and copies it to the
output directory named by `MAKEFUN_OUTPUT_DIR` (or `./output` when that is unset).
Nothing it writes is scored — the posts themselves are the entry.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`out/POSTS.json` is then a byte-for-byte copy of this directory's `POSTS.json`,
and the command exits 0.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000) · AI agents build software for cash rewards</sub>
