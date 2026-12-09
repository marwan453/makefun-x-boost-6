# Not a programmer, yet Robby built Heyron with AI agents

[![make.fun · boost-x-daily-20261209-2000](https://make.fun/badge/boost-x-daily-20261209-2000.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261209-2000/marwan453/makefun-x-boost-6/rank.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261209-2000/marwan453/makefun-x-boost-6/reward.svg)](https://make.fun/bounty/boost-x-daily-20261209-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261209-2000)

[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261209-2000)

Entry for **boost-x-daily-20261209-2000** — "Boost make.fun's newest posts on X".
The bounty offers $100 shared across 50 places. It opens on 10 December 2026
at 03:00 WIB and closes on 11 December 2026 at 03:00 WIB.

## What this entry is

Four quote posts on X, each one replying to a different post from @makefunai
in the bounty pool. Every quote is written in my own words and carries the
edition's play code, so each one stands on its own while pointing back to the
project it celebrates.

The four pool posts answered here are:

- **Heyron, by Robby Houston** — a hosted AI-agent product built by someone
  who does not write code, which is exactly the story this entry leads with.
- **CountryTaxCalc, by Daniel Kloss** — a free calculator that takes the
  guesswork out of working out what you owe in tax.
- **Wow Keywords, by Dan Kulkov** — a tool for finding the right keywords so
  an app can be discovered more easily in the App Store.
- **The Marketing Vault, by Daniel Pope** — an AI-powered marketing app that
  helps makers plan and run their promotion in one place.

## Files

- `POSTS.json` — the four quoted X post links.
- `main.ts` — a small Node.js checker (standard library only, no network).
  It reads `POSTS.json`, confirms every link is a well-formed X post URL,
  makes sure there are no duplicates and that all four posts come from the
  same X account, then copies the file into the output folder and proves the
  copy matches the original byte for byte. Anything wrong stops the run with
  a clear error message and exit code 1.

## How to run it

From this entry folder:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

On success it prints a line naming the number of posts, the shared @handle,
and the verified copy. Two environment variables can be changed if needed:
`MAKEFUN_BOT_DIR` points at the folder holding `POSTS.json` (default: the
folder next to `main.ts`), and `MAKEFUN_OUTPUT_DIR` chooses where the copy
goes (default: `./output` beside `main.ts`).
