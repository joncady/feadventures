# Paired Village Watch pacing trial — November 28, 2026

Purpose: verify removal of enforced empty waiting with the corrected effect-observed native-input pilot, using the same genuine earned preparation state in both branches. This is a pacing check, not broad campaign balance or physical-phone acceptance.

## Provenance and isolation

Both branches restored the exact genuine fresh-route stage1 Results checkpoint from `../campaign/fresh/stage-1-earned-checkpoint.json`. Its byte-for-byte copy is `input-stage-1-earned-checkpoint.json`, SHA256 `ff12857af9dca577f8ae86005eccf67f9aa06e1231c4bf4bbc8f583b14a2a4a0`. The restored stage1 Results screen is not a new stage1 clear.

Native Resume → Results Continue → dialogue → Preparations → Auto-place → Begin battle was used. No additional purchases, forges or inventory changes were made. The already-earned Falchion+1 and every hero's actual XP, stats, gear and treasury were retained. Both full preparation-state fingerprints match: `06c75af5e8b7cec7dee5a519b896eb1fc80516c0c051b9dd0d78e6b0984d66f8`. Each run includes `preparation-fingerprint.json` with the full state:613 gold; Chrom/Frederick/Virion level2 and Lissa level3, with101/102/101/102 HP restored by the normal checkpoint flow.

Frozen source copies lived only under `/tmp/fe-village-paired-2026-11-28/`. Baseline used port5178 and candidate5179, each with its own Vite cache. Assets/dependencies were shared read-only. No repository gameplay sources were changed for this experiment.

**Baseline is counterfactual75-second wave minima in otherwise-identical candidate code, not a complete published v1.3.0 snapshot.** All source hashes and exact diffs are recorded in `source-proof.json`: only Village `minimumMs`75000→60000 and target metadata180→150 differ between source copies. Enemy values, counts, release cadence, AI, rewards, equipment and other missions are identical.

The same saved driver source and pilot policy ran sequentially, one extra native browser at a time. It uses real mouse/keyboard movement, aiming, guarding, Rally and attacks. Discrete actions are held until their real effect is observed, then released; every action acknowledgement is recorded. Read-only scene/navigation/HP/queue telemetry informs the pilot. No hero/enemy stats, HP, clock, wave state, kills, positions, XP, treasury or victories were changed to earn these clears. Live RNG was not seeded and paths/fight outcomes differ.

## Measurement

A read-only poststep observer recorded real changes in phase, wave, pending release count, living enemy count and kills. Empty tails start only once the wave's enemies and pending releases are both gone, with16/32 cumulative kills. First-wave transition uses its real poststep phase change. At final victory the observer attempted to read an already-destroyed group and caught a teardown exception; final-wave end therefore uses genuine integer `Results.elapsed`, with subsecond endpoint uncertainty. This telemetry exception occurred after the real victory and is retained in the raw report; there were no game page errors.

The timer floor is5 seconds opening + two wave minima +8 seconds rest:163 seconds at75s,133 seconds at60s. This arithmetic does not force victory: queued releases must still be ready.

## Results

Both runs reached genuine Village Results and stopped there. Neither continued into chapter3.

| Measurement | Counterfactual75s | Candidate60s |
|---|---:|---:|
| Actual Results elapsed |163s|133s|
| Kills |32|32|
| Acknowledged native discrete inputs |41/41|34/34|
| Wave1: pending queue empty |36.53s|36.53s|
| Wave1: last enemy gone |46.65s|46.66s|
| Wave1: transition to rest |80.03s|65.03s|
| Wave1 empty tail |33.38s|18.37s|
| Wave2: pending queue empty |119.56s|104.56s|
| Wave2: last enemy gone |125.46s|113.43s|
| Wave2 empty tail to Results floor |~37.54s|~19.57s|
| Total empty wave tails |~70.92s|~37.94s|
| Survivors |4/4|4/4|
| Last live camp HP |834/850|805/850|
| Treasury after the100-gold mission reward |803|820|

Actual surviving HP (Chrom/Frederick/Virion/Lissa): baseline102/103/102/103; candidate102/95/102/103. Their max HP is102/103/102/103. No additional purchases/forges occurred; the carried Falchion+1 and other inventory remained intact. Different dropped/collected gold (90 versus107), enemy paths, critical rolls and actions are genuine unseeded outcomes, not changed rewards/prices or evidence of causal difficulty effects.

The candidate reached the133s timer floor and removed30s of mandatory minimum windows. Observed empty-tail reduction was about33s because fight/clear times also differed. The especially close wave1 clear times (46.65/46.66s) provide a useful pacing observation, not a seeded controlled combat comparison. Queues were genuinely empty before both exits; no stats, deadlines, queues, clocks or outcomes were forced.

This supports the narrow waiting-time trim for Jonathan's final phone feel review. It does not establish broad campaign balance, no-healer viability, or equivalent difficulty. Full raw events, input acknowledgements, state fingerprints, checkpoints, wave traces and Results screenshots are under `baseline/` and `candidate/`; `summary.json` contains machine-readable comparisons. The parent release gate and Jonathan's final phone playtest remain separate.

Both owned browsers and isolated dev servers were stopped. No repository gameplay changes, commits, pushes or deployments were made by this experiment.
