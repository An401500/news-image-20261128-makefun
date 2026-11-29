[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/An401500/news-image-20261128-makefun/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/An401500/news-image-20261128-makefun/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)

# The World Today — Saturday, 28 November 2026

A one-page newspaper front that sums up the world's news of Saturday,
28 November 2026. The image is the entry; the program only checks it
and copies it to the output directory.

## What the front page shows

- **Lead story — Kunar, Afghanistan.** An explosion at a depot storing
  mining explosives beside a middle school in Asadabad killed at least
  seven people, most of them pupils, and injured about 100. Officials
  blamed negligence at the depot, not an attack.
- **Three figures in black:** 7+ killed in the Kunar blast; 1,246
  Ukrainian drones Russia says it shot down overnight, a record claim;
  33 Chinese warplanes sent around Taiwan as the island voted.
- **Taiwan votes.** Local elections across 22 cities and counties, plus
  a referendum on reversing the nuclear-free energy policy. The
  opposition Kuomintang held Taipei and New Taipei while the ruling
  party gained seats elsewhere.
- **Ukraine.** Kyiv says its Blysk laser shot down a Russian
  jet-powered Geran drone, the first such combat intercept, while
  cautioning the system is still experimental.
- **Victoria, Australia.** The Liberal–National Coalition swept the
  state election, ending 12 years of Labor rule; Jess Wilson, 36,
  becomes the state's 51st premier, the first woman elected to the job.
- **Canada.** The Supreme Court largely upheld Quebec's ban on
  religious symbols for public servants.
- **Sport.** In the second Test, India crumbled to 116 for 6 against
  New Zealand as Kyle Jamieson and Jacob Duffy ran through the batting.
- **In brief.** The WHO warns the measles fight is faltering ("it is
  back"); Saudi defences intercepted a Houthi missile aimed at Riyadh;
  Kenyan cult leader Paul Mackenzie was convicted over 123 deaths; a
  tribunal rejected Argentina's bid to halt Falklands oil drilling.

Sources are named in the footer: AP / Reuters, The Hindu, SCMP / AFP,
ABC News, Xinhua, AAP. Casualty figures are given as first reported;
the footer notes some tolls may be revised.

## How the program works

`main.ts` (Node 22, standard library only) reads `entry.png` from the
repository, verifies it is a complete PNG — the 8-byte signature, a
first chunk of IHDR with length 13 describing a 1024×1024, 8-bit,
RGB/RGBA image, a valid CRC-32 on every chunk, and an empty IEND
chunk ending exactly at the last byte — then copies it to
`$MAKEFUN_OUTPUT_DIR` (default `/output`) and checks the copy
byte-for-byte by length and SHA-256, printing the byte count and the
hash. It uses no network, no timestamps and no randomness, so repeated
runs produce identical output.

Run it with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
