# Independent v1 finishing review — November 28, 2026

Reviewer decision: **GO for the authorized push and CI-gated deployment**. No remaining implementation or evidence-integrity blocker was found. The initial frozen179-case full run recorded175 passes and4 failures; the final standard-config frozen affected-case gate passed **15/15 in59.4seconds**, covering all four failed cases and the new shop regressions. Final typecheck/diff checks passed; the suite at that local gate collected181 cases. This is full initial coverage plus focused repaired-case validation, not a claim that all181 were rerun locally after the fixes. The completed earned route and paired Village evidence below have been independently audited. After the reviewed CI test split, the complete current suite contains184 cases; remote four-shard CI/Pages publication must succeed before a deployed claim. Jonathan’s physical-phone acceptance remains pending.

## CI publication blocker — run46200732886

The first remote release gate did **not** deploy v1.3.1. Build and browser shards1/2 passed, but shard3 reached the20-minute job limit after three new shop full-flow cases failed at approximately1.1minutes each. That canceled job prevented its final failure summary/artifact upload and left two tests unrun; Pages was skipped. Local GO is not a remote-green claim. The reviewed repair and its targeted Linux proof are now complete; publication remains blocked until the complete four-shard remote gate succeeds. No gameplay source change is implied by the CI failure.

The manual-only Linux diagnostic46202638504 subsequently confirmed all three old shop cases reached the final Arena-loadout read and exceeded the global60000ms budget after upstream assertions passed. The reviewed repair splits each viewport into native transaction/equip/forge/reload and native replacement/deployment contracts, preserving every original assertion with an explicitly equivalent synthetic520gold/Fortify+1/slot2 fixture for the latter. No source or timing-budget change was made. The workflow changes only its matrix/shard denominator from3 to4; all deployment gates remain intact. Final `CI=true` collection proves184 unique cases,49/43/46/46, zero duplicates/omissions. All eight shop cases still reside on shard3; the actual capacity improvement is58→46 cases there, not proven shop dispersion. Local eight-case CPU8 validation passed, and the exact repaired Linux diagnostic46203176090 independently passed8/8 in3.8minutes with unchanged budgets. The parent’s final standard CI-mode affected-case gate then passed **18/18 in1.1minutes**, with one worker on a fresh frozen clone; final typecheck/diff checks passed. The production source remains unchanged from10056de. Independent repair review is **GO** for the follow-up push. The complete184-case four-shard build/Pages gate remains mandatory before publication is claimed. See `ci-readiness/README.md` and `four-shard-collection.json`.

## Source review

- Buying into a free inventory slot still preserves the equipped item. The purchase receipt states the old equipped item and offers **Keep current** or **Equip now**.
- Owned equipment has a visible Manage entry and a separate modal with Prev/Next, Equip, Forge and Back. Equipping is free and remains available with no gold or fully forged items.
- `equipCampaignItem` validates the member, integer slot, class compatibility and preparation state. The event checkpoints the actual campaign rather than changing a scene-only display. Inventory, forging and treasury are preserved.
- Full inventory replacement still requires confirmation. Cancel does not spend or replace; confirmation replaces the equipped slot and the receipt identifies the resulting equipped item.
- The new Escape handler originally consumed Escape while Campaign was paused under the developer overlay. The full regression suite exposed this genuine blocker. The repair returns before handling any key when Campaign is inactive/paused, and captures Escape only for its own equipment/purchase/replacement modal. The new native regression verifies overlay ownership and preservation of the underlying modal.
- The existing Village Watch change remains only wave minimum 75→60 seconds and target metadata 180→150 seconds. Release queue guards and living-straggler hold-wave semantics are preserved. No global combat/stat/reward nerf was introduced.

## Independently executed checks

Six isolated native shop scenarios passed on Chromium 667×390 and WebKit 844×390:

1. Load the unchanged archived genuine stage-9 preparation; native equip Fortify; verify checkpoint, reload/Resume, actual Arena loadout and unchanged 75 gold.
2. Functional free-slot purchase fixture; verify old item remains equipped, Keep current, then explicit owned-item equip and correct treasury.
3. Functional full-bag fixture; verify Cancel preserves inventory/gold, then Replace updates the equipped item with correct charge and receipt.

Purchase fixtures intentionally use 1000 gold and, for the free-slot case, remove the already-owned Fortify. They validate shop behavior only and are **not natural campaign evidence**. The archived preparation equip case uses the original file unchanged.

A separate fresh new story passed native desktop keyboard dialogue → Manage → Prev → Equip, with the resulting Iron Sword selection saved and all 120 gold retained.

At 667×375, independent equipment-modal measurements found 12.11 CSS-pixel copy, 44.41 CSS-pixel-high actions, 64.60 CSS-pixel-wide actions and copy bottom 286.85 logical pixels, above the actions at 374. No clipping/overlap or page errors were observed. The Manage region is visibly grouped, not merely an invisible enlarged hit area.

The actual production build passed typecheck/build. Served from Vite preview at `/feadventures/`, Chromium 667×375 and WebKit 844×390 both passed native fresh-story/shop interaction, F9/Escape preservation of the equipment modal, keyboard equip checkpointing without spending, portrait gate/landscape restoration, one-canvas checks and visible version **1.3.1**. Both recorded zero page errors, failed requests or HTTP responses ≥400. This is browser viewport evidence, not device FPS or physical-phone ergonomics evidence.

An initial Python `http.server` smoke recorded transient connection resets during burst asset requests despite successful retries and no page errors. That static-server harness was replaced with Vite preview and the unchanged checks passed. The failed harness run is not counted as a clean asset-loading pass.

Evidence: `review/native-shop-report.json`, `review/native-keyboard-report.json`, `review/production-subpath-report.json`, `review/purchase-receipt-667.png`, and production screenshots. Review scripts use isolated Playwright contexts and ordinary input; only functional fixtures seed deliberately disclosed browser saves.

## Test fixture repair review

The staff-feedback test repair retains the native Space input path and all exact HP/range/patient/icon/self-heal/cooldown/XP assertions. It holds one native key until the existing expected effect is observed, then releases in `finally`. It adds no sleep, timeout increase, skip or assertion relaxation. Direct Phaser frame telemetry reproduced zero-duration automated down/up pulses clearing `JustDown` before the next scene update under diagnostic load. This supports a test-input synchronization fix, not a claimed human-tap gameplay defect. The legacy Q-order test receives the same narrow held-native-press/observed-mode synchronization, preserving defend→attack→defend and every existing target/follow assertion. A later standard-config trace proved its actual fixture race: queued ScenePlugin PAUSE reset the freshly pressed key before RESUME/update. The fixture now awaits the real resume event before native Q, then observes the unchanged mode assertion and releases in finally. Independent review of that final repair passed. See `input-readiness/README.md`.

The dual-stick touch fixture receives actual-poststep and matching DOM/Phaser input/control geometry readiness before capturing native gesture coordinates. Two viewports, all six directions, independent pointers and every staff/guard/Pause assertion remain intact. The original initial touch failure reproduced once in two unchanged local runs, but later instrumented runs did not capture its cause. This readiness improvement does not establish a production touch defect. The corrected final native cases repeated twice passed4/4; the implementation agent independently reviewed this test-only change. See `input-readiness/touch-readiness.md`.

## Campaign evidence audit

The campaign driver imports the exact loaded main entry, reads telemetry, and uses normal mouse/keyboard controls for gameplay. Its separate NavigationField assists navigation without mutating the game’s field or moving entities. This is an assisted pilot, not blind human play. Random criticals/growths and different trajectories mean runs are observational comparisons rather than deterministic causal A/B tests.

The archived earned preparation SHA256 is `96520e5ad57181ecea3461f849fadb0c8ec0623a4a3876b5f576ab9c936ec5f0`. Its party is Chrom/Frederick/Virion/Lissa with genuine earned progression, Fortify owned but Heal +2 initially equipped, and 75 gold.

Frozen gameplay hashes exactly match the reviewed workspace:

- `ArenaScene.ts`: `7fce9b8276ea7985681c7777311b573d9b0e53310c701c00c17895a2c7ca5a7e`
- `campaign-expansion.ts`: `d7f2e17d5d839843eac2f37c7c35027fb8bcd41e9c6578fa089d70a5a221d5f3`

Observed completed evidence so far: the archived shrine approach produced a genuine Aversa victory with actual Results elapsed **302 seconds**, 29 kills, Chrom/Lissa alive and Frederick/Virion fallen; no shrine tuning was needed for that win. The fresh carried route completed Village Watch in actual Results **133 seconds**, all four alive. A prior “112 seconds” message was an in-progress sample, not a completed Village duration. The same earned late-route continuation then defeated Validar in authentic final Results **239 seconds**, 25 kills, and reached the actual campaign-complete screen/checkpoint (`missionIndex:10`, `complete:true`, treasury810). Its held native Space accepted the final Results before a separate victory event was logged, but `report.final.result` retains the real final Results payload. Lissa survived at1HP, so this is a clear, not evidence of generous difficulty. No page errors or failure were recorded. This is an archived earned late-route clear, not a newly earned ten-stage fresh completion. The separate fresh-start earned journey is now complete via declared authentic checkpoint resumes; its early input-confounded stages and corrected later stage evidence are distinguished below.

**Pilot input limitation discovered later:** the earlier native driver sent short/zero-duration Space pulses without confirming that a game update accepted the attack. In an affected coast attempt, telemetry retained `lastAttack:-Infinity` through roughly56seconds despite a ready target within41pixels. This is a substantial automated-pilot confound; Rally and Q/E/F acceptance are being audited as well. The recorded earned victories, defeats, checkpoints and result durations remain real, but they cannot support precise combat pacing/fairness conclusions or attribution of losses to encounter pressure. The driver must hold a native input until the actual corresponding game state changes, release in `finally`, and disclose any unaccepted attempts. The exact preserved coast preparation will be retried with corrected input observation before any balance tuning. No game-code change follows from this driver flaw. The driver also attempted attacks before releasing a previously held Guard key, another possible action-policy confound; exact causal attribution of every missed action is not claimed. Local shop/source/production and15-case software gate results are unaffected.

The updated driver was independently reviewed: it releases native Control before attack while preserving movement, holds each requested native key while polling the actual attack timestamp/Rally readiness/hero/weapon change, and releases the key (and self-heal Shift modifier) in `finally`. Attempts are bounded and raw accepted/false outcomes are retained. At the first reviewed71-second checkpoint of the corrected coast retry,42 input events showed actual acceptance and none were false, with Chrom attack timestamps advancing and Rally readiness changing. The corrected continuation has now completed stages5–10; final input acceptance and state continuity are audited below. Final interpretation distinguishes real same-hero attack timestamp advancement from an unrelated hero/scene transition.

## Completed earned-journey audit

The fresh-start journey has ten unique authentic Results: stages1–4 at145/133/162/194seconds, then corrected effect-observed stages5–10 at175/175/162/175/171/208seconds. Successful battle time totals1700seconds (28m20s), excluding two declared input-confounded coast losses and two stopped partial trials. This is a checkpoint-resumed earned journey, not an uninterrupted first-try playthrough; early inputs were not acknowledged per request and remain input-confounded.

Independent comparisons verified every subsequent stage’s carried stats/XP and normal maximum-HP restoration against the prior authentic Results. Treasury continuity was checked, including the natively forged coast preparation376→96gold (280gold forge), whose exact saved state was restored for retries. Source-save SHA256 sidecars match. `review/earned-route-carry-audit.json` records the checks.

The corrected continuation records **605/605 accepted discrete requests**, with **536 attack requests showing strictly advancing real timestamps**, no accepted guarded attack, no page errors and no terminal failure. All four heroes survived every corrected-run Results, so no controlled-hero death/autoswitch can explain those timestamp changes. Native hero/weapon setup changes are separately logged.

Actual final Results report Validar defeated in **208seconds /25kills**, all four alive. The genuine completed save has `missionIndex:10`, `complete:true`, treasury470 and no pending Results. Its members exactly match the real terminal campaign-complete scene. The final raw Results, completed save, screenshots and provenance are retained in `campaign/fresh-verified-retry-coast/`.

Purchase audit uses actual inventory/equippedSlot and treasury, never the old helper’s row-activation boolean. Physic, Hammer and Silver Bow were genuinely acquired. The Fortify row was activated at344gold against a380gold price, so Fortify was **not purchased**: Lissa retained Heal/Iron Axe/Physic. The driver subsequently selected Heal natively for the shrine. This failed acquisition is disclosed and does not invalidate the actual earned victories.

No coast/shrine/finale/stat/AI/economy tuning was introduced. The corrected route supports keeping existing encounter budgets for final human review; it does not establish broad party balance or physical-phone fairness.

## Paired Village pacing audit

Independent recomputation verified identical complete preparation state and its sorted canonical SHA256 `06c75af5e8b7cec7dee5a519b896eb1fc80516c0c051b9dd0d78e6b0984d66f8`, identical driver bytes, and a byte-identical genuine stage1 Results input. Frozen source manifests and actual files differ only in Village’s75→60second wave minimum and180→150second target metadata; candidate source hashes match the release workspace. Baseline is the counterfactual75second timing in otherwise-current code, not a full published-v1.3.0 snapshot.

Both branches reached authentic Village Results: **163seconds versus133seconds**,32kills,4/4survivors,100gold mission reward, and41/41 versus34/34 accepted inputs. Raw poststep traces independently yield empty wave tails of approximately70.9203seconds versus37.9371seconds. The first-wave enemy-clear times were46.65/46.66seconds and actual rest transitions80.03/65.03seconds. The30second enforced-window reduction is supported; differing enemy paths/RNG/loot mean the approximately33second observed empty-tail difference is not a causal difficulty comparison.

The final-wave observer caught a teardown exception after victory; raw logs retain it. Its endpoint uses genuine integer `Results.elapsed`, with less than1second endpoint precision. No game page errors occurred. Candidate camp805/850 versus baseline834/850, and different loot90/107gold, remain genuine differing outcomes rather than evidence of changed combat/rewards. Both driver/control source and complete prep fingerprints match. See `village-paired/README.md` and raw reports. This supports the narrow waiting-time trim for Jonathan’s phone playtest without claiming equivalent challenge.

The ten-boundary browser regression deliberately invokes forced completion as a structural fixture. It verifies transitions/saves and must never be presented as a natural campaign clear. Earlier historical ten-stage completion and this pass’s new route evidence must remain distinguished.

## Remaining human acceptance

`PHONE-PLAYTEST.md` matches the implemented labels and correctly keeps physical-phone feel pending: dual-stick input, gear/equip choices, pause/orientation/fullscreen, sustained dense-combat performance, shrine fairness and finale readability. Exact reference-audio matching, co-op, multiplayer and procedural generation remain outside this v1 finishing scope.
