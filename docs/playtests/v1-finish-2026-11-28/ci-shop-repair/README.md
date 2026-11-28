# Shop CI fixture repair — November 28, 2026

The original three viewport tests combined purchase, recipient safety, equipment management, forging, reload/Resume, full-inventory cancellation/replacement, and actual Arena deployment into one chain. Linux CI exhausted each unchanged 60-second test budget at its final Arena loadout read. The repair separates transaction/persistence from replacement/deployment while retaining every original assertion and native interaction.

## Confirmed failure

The [first release run](https://github.com/joncady/feadventures/actions/runs/46200732886) passed build and browser shards 1/2. Shard 3 recorded 53 passes and three failed shop chains, then reached its 20-minute job cap before the last two cases or failure artifacts completed. Pages deployment was blocked.

The [focused Linux diagnostic](https://github.com/joncady/feadventures/actions/runs/46202638504), job 141158094060 at source 7e16ee1, produced the exact errors for 1280×800,667×375 and844×390. Every case reported `Test timeout of 60000ms exceeded` in the final `page.evaluate` reading Lissa's actual Arena loadout (old line 47). All preceding purchase/equip/forge/reload/replacement assertions and the real Arena-active poll had completed. No failed semantic assertion was reported. The portable excerpt is `linux-original-errors.txt`; full screenshots/traces are in the diagnostic run artifact 15286726759 (subject to GitHub retention).

This establishes an aggregate fixture-budget failure at the final read. It does not establish a production shop defect, an exact per-action Linux performance cause, or a user-device FPS claim. Local CI-mode CPU8 stress did not reproduce the original timeout: all three original chains passed in 22.6/20.4/20.4 seconds. See `local-original-cpu8.txt` for native milestone logs.

## Preserved contracts

Each original viewport now has two independent tests:

| Case | Native behavior and assertions retained |
|---|---|
| Purchase, equipment and persistence | Buy Fortify; keep Heal equipped until explicit choice; receipt copy/font/button bounds; Q/E recipient ownership; Keep current; large Manage Equipment target; Prev item navigation and modal bounds; explicit keyboard/touch Equip; no equip charge; paid Forge and correct gold/item level; reload/Resume; same equipped/forged item; no leaked transient modal state; no page errors. |
| Full inventory and deployment | Start from the exact equivalent 520-gold, Fortify+1, equipped slot 2 preparation state using pure campaign buy/equip/forge functions; validate that fixture in the real resumed shop; native Mend offer; Cancel spends nothing; native Replace gives 380 gold, three slots and Mend equipped; receipt names the equipped item; Continue; native Deploy; real Arena activation and actual Lissa loadout still contains equipped Mend; no page errors. |

The second case's setup is explicitly synthetic functional preparation, not an earned campaign claim or a substitute for native purchase/equip/forge coverage. The first case still performs those actions natively at all three original viewports. The independent immediate Equip now/gold-zero/MAX-item and Escape/developer-overlay tests are unchanged.

The file declares parallel-safe test cases because each has its own Page and saved fixture. CI still uses one worker per machine. The parent-reviewed workflow expands three runner shards to four; its 20-minute cap, all-shard publication gate, build checks, failure artifacts and fail-fast policy remain unchanged. No timeout increases, retries, skips, renderer bypasses or production source changes were introduced.

## Verification and limits

- TypeScript and diff checks passed.
- All eight final shop cases passed locally with the standard CI settings, one worker and diagnostic Chromium CPU8 throttling: 1.9 minutes total. The six split cases took 17.1/13.6/17.6/13.3/21.0/12.1 seconds; the two unchanged cases took 9.2/9.6 seconds. See `local-split-cpu8.txt`.
- Four-shard discovery finds 184 unique tests exactly once: 49/43/46/46. All eight shop cases still fall on shard 3 because their contiguous test positions fit that shard; parallel eligibility is not a measured duration-balancing guarantee. `shard-collection.json` records the exact collection.
- No total-runtime speedup is claimed: independent fixtures add setup work. The purpose is bounded semantic cases and complete gated coverage.
- The final Linux release rerun remains the parent's release gate. Local success does not itself authorize a live/deployed claim.
