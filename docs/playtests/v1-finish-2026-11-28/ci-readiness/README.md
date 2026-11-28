# CI shop-flow repair and four-shard gate

The first release run46200732886 did not deploy. Build and browser shards1/2 passed; shard3 reached its20-minute job cap after three new shop cases failed, leaving two cases unrun. Pages correctly stayed blocked.

The manual-only Linux diagnostic46202638504 preserved the three original shop flows and had **no deployment job**. All three reported the unchanged global60000ms test timeout at the final Arena-loadout read, after the native transaction/equip/forge/reload/replacement assertions and Arena-active check. Independent trace inspection found completed browser operations rather than an earlier failed assertion or a single hung import. The aggregate workflow exceeded its software-rendered Linux test budget; this is not a new gameplay defect claim.

## Reviewed repair

For each of1280/667/844 viewports, the former long case is split into two independent contracts:

- Native purchase, recipient isolation, Keep current, explicit Equip, paid Forge and reload/Resume persistence retain every original assertion.
- An explicitly synthetic functional fixture uses the pure purchase/equip/forge helpers to create the identical520gold/Fortify+1/equipped-slot2 state. Native Cancel, replacement confirmation/receipt, inventory/treasury and actual Arena-loadout checks retain every original assertion.

The file allows independent parallel test grouping, but each CI runner still has one worker. No gameplay source, test timeout, job timeout, skip, retry or assertion was weakened. Independent review approved the fixture equivalence and assertion preservation. The unchanged immediate-equip/MAX/no-gold and Escape-lifecycle cases remain.

All eight final shop cases passed local CI-mode CPU8 diagnostic stress, one worker: split-case times17.1/13.6/17.6/13.3/21.0/12.1seconds and unchanged cases9.2/9.6seconds. CPU throttling is diagnostic instrumentation, not a physical-device performance measurement. Linux execution remains a separate required gate.

## Capacity and coverage proof

The production Pages workflow changes exactly two values: matrix `[1,2,3]` becomes `[1,2,3,4]`, and the Playwright shard denominator becomes4. The20-minute job cap, one worker per runner, `fail-fast:false`, artifact retention, and build plus **all** browser-shard deployment dependencies remain unchanged. The shop implementation agent independently approved this workflow diff.

Final collection with `CI=true` yields **184 unique cases**, assigned49/43/46/46 across the four shards, with zero missing or duplicate IDs. See `four-shard-collection.json` for every collected case. All eight shop cases currently remain on shard3: parallel mode makes them eligible for independent grouping, but Playwright's contiguous assignment did not disperse them in this collection. The actual benefit is reducing that shard's total from58 to46 cases while splitting overlong per-test workflows; no measured speedup is claimed yet.

The repaired manual Linux diagnostic46203176090 **passed8/8 in3.8minutes**, using the exact updated shop-test blob185d81b75eb5b02bb908d33542ae12529775a124, one worker and unchanged60000ms test budgets. Independent log inspection verified all three viewport transaction/replacement pairs plus the immediate-equip and Escape cases. The diagnostic still has no deployment job. The parent’s final standard CI-mode fresh-clone affected gate also passed **18/18 in1.1minutes**, one worker; final typecheck/diff checks passed. Independent test/workflow repair review is **GO** for the authorized follow-up push. The full four-shard184-case build/Pages gate remains mandatory before publication is claimed. Large raw trace ZIPs remain outside the repository; this report retains the diagnosis and concise proof only.
