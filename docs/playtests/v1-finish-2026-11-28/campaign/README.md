# Native campaign balance review — November 28, 2026

Candidate: local v1.3.1, with the existing Village Watch wave minimum 75 → 60 seconds and target metadata 180 → 150 seconds. **The fresh-start earned journey reached the actual campaign-complete screen. No new coast/shrine/finale/stat/economy/AI tuning is proposed from this pass.** Corrected native input verification resolved the apparent coast wall; the mixed party then won stages 5–10 with all four alive at every Results screen. Human phone feel and broader party balance remain pending.

## Method and source

Chrom / Frederick / Virion / Lissa, default 50% damage setting. Playwright sends ordinary keyboard/mouse inputs. Exact loaded-entry imports supply read-only scene/camera/HP/queue telemetry; a separate NavigationField helps the pilot choose legal movement directions. No entity positions, stats, clocks, enemy HP, RNG, rewards or victories are changed. These are state-informed automated pilots, not blind human or physical-phone acceptance.

Gameplay source was frozen in `/tmp/fe-campaign-frozen-2026-11-28` to prevent Vite HMR from interrupting a battle while the shop implementation changed. See [source hashes](source-freeze.json). Public assets/dependencies were symlinked and not changed by the pilot. The initial copy captured an early shop-modal implementation, so final shop acceptance belongs to the independent shop review rather than this gameplay pilot. No poststartup Vite reload was observed; sample clocks did not reverse within a mission, and completed late-route trials had no page errors. Navigation listeners were not instrumented in the first driver; no stronger reload claim is made.

The [bundled shrine input](fixtures/earned-shrine-input.json) is a byte-for-byte copy of the genuine October 17 stage-9 preparation save. It retains 75 gold, original levels/stats/inventory/forges, and Heal equipped while Fortify is owned. It is an explicit archived earned-save fixture, not a newly earned full ten-stage run. Each trial's `provenance.json` records source hashes and native input policy.

## Input-harness limitation and correction

The initial driver used zero-duration Playwright `keyboard.press` for attack/Rally. Added telemetry later showed `lastAttack = -Infinity` (JSON null) through a coast approach even with ready targets close by. Phaser's key-up clears its one-shot flag, so a down/up pulse between frames can be missed. In addition, the old pilot held Control against physical windups and sometimes requested attack before releasing guard. These are pilot/input confounds, not demonstrated game balance defects. **All earlier earned victories, defeats and saves remain actual outcomes, but their timing, fairness and gear comparisons are input-confounded.** Do not attribute every missed attack solely to the zero-duration pulse.

A partial 80ms-tap trial was stopped without an outcome claim. The completed `fresh-verified-retry-coast` pilot instead uses native key down, polls the actual `lastAttack`/`rallyReadyAt`/hero/weapon effect with a bounded wait, and always key-up in `finally`. It releases held Control before attacking while preserving movement; self-heal uses native Shift down/up. Every request logs before/after/accepted/guard. False attempts and automatic scene/hero transitions must be audited rather than silently counted as deliberate strategy. Final audit recorded **605 effect-observed native one-shot requests, zero unaccepted requests, zero nonadvancing accepted attack timestamps, zero within-mission sampled clock reversals and zero page errors** in the corrected coast-through-finale run. All four survived every Results screen in that run, so no controlled-hero death autoswitch confounded those battle attack timestamps. Native Q/E/F setup is separately logged. The frozen driver and source-save hash are in that run's sidecars.

## Archived late-game fixture findings (input-confounded)

| Trial | Actual result | Interpretation |
|---|---|---|
| Archived earned save, Heal +2, grouped Chrom pilot | Shrine won in **302 seconds / 29 kills**. Chrom 107 HP and Lissa 28 HP survived; Frederick and Virion fell. | Existing fast healing, guard, Rally and pickups can carry this party through Aversa. The melee boss pursuit is slow and exposes meaningful companion loss. |
| Same archived input, native F selects Fortify, same broad Chrom policy | Defeat at **79.56 seconds / 8 kills**, before Aversa. | Fortify has slower area recovery rather than being a flat Heal upgrade. Execution/randomness differ, so this single contrast does not prove a causal equipment penalty. The final ranged survivor's retreat/navigation limitations also confound the defeat. |
| Continued from the actual Heal shrine win | Validar won in **239 seconds / 25 kills**, treasury **810**. Chrom 108 HP, Frederick 109 HP and Lissa **1 HP** survived; Virion fell. Actual Campaign complete state reached. | The finale is completable with earned post-shrine progression. Full-HP snapshots earlier in the fight hide a dangerous finishing burst; this is not evidence that the finale is trivial. |

Finale timing and finishing HP come from the retained Results scene data in the terminal snapshot, not the penultimate sample (which had Lissa at 34 HP). Native input transitioned through Results into Campaign complete between telemetry polls, so there is no separate finale `victory` log event. The real terminal Results data, completed localStorage save and final image are preserved in `shrine-heal/`.

Healer-led and lower-courtyard exploratory strategies were stopped to limit browser concurrency while the full regression suite ran. They are explicitly incomplete and do not count as wins, losses or acceptance evidence. In the healer-led observations, companions split around the shrine facade and some wounded units fell outside Heal range. That motivates human attention to grouping and Rally, but is not an isolated production AI defect.

## Fresh-start earned route

The [fresh-route summary](fresh-route-summary.json) traces **all ten genuine earned wins** to the original fresh start, through actual preparation/Results checkpoint resumes. Successful battles total **1,700 seconds (28m20s)**, excluding the declared coast defeats, stopped partial trials and preparation time. This is not one uninterrupted browser session. The historical stage-9 fixture route above is separate and contributes no progression to this journey.

| Chapter | Actual Results seconds | Kills | Ending party |
|---|---:|---:|---|
| Road | 145 | 48 | All four alive |
| Village Watch | 133 | 32 | All four alive |
| Plegian Gate | 162 | 24 | All four alive |
| Gangrel | 194 | 33 | All four alive |
| Valm landing | 175 | 48 | All four alive |
| Castle defense | 175 | 30 | All four alive |
| Yen’fay | 162 | 33 | All four alive |
| Walhart | 175 | 25 | All four alive; Lissa 12 HP |
| Aversa shrine | 171 | 33 | All four alive (108/105/110/110 HP) |
| Validar finale | 208 | 25 | All four alive (108/112/63/111 HP) |

HP order is Chrom/Frederick/Virion/Lissa. First four wins predate the robust one-shot helper and retain its input caveat; they are real earned results, not a clean fairness experiment. Stages 5–10 use effect-observed inputs. Village's actual 133-second result matches its intended 5 + 60 + 8 + 60 floor; target metadata is not a forced victory deadline. The independent paired Village review supplies the controlled input verification for its pacing comparison.

The final earned treasury is **470 gold**. Actual final Results → Campaign complete transition, completion screen and [completed earned save](fresh-verified-retry-coast/completed-earned-save.json) were captured. Final survivors are taken from actual Results before the between-mission full-health restoration, rather than the later campaign-complete view.

After Village, an automated shop helper attempted an unaffordable higher forge and left its modal open. This was a setup-only driver error, not a battle or product failure. The route resumed the exact genuine stage-2 Results save. This rolled back the abandoned stage-3 preparations, then ordinary shop inputs replayed the same purchase: 394 → 114 gold, Chrom Falchion +2 → +3, with the other main items still +1. The new deployed state matches the abandoned preparation. No prior battle outcomes, rewards or stats were rerolled. Therefore this is a **checkpoint-resumed fresh-start route**, not one uninterrupted browser/save session.

The continuation's first logged Village result is the restored pending result, not a second earned victory. Its files are named `resume-input-stage-2-*`; summary marks pending-result observations explicitly. The running continuation report initially inherited generic archived-stage-9 prose; its completed report was corrected to identify the actual stage-2 source. Per-run provenance sidecars record the exact input hashes.

The first coast attempt lost at **179.28 seconds / 33 kills**. The pilot chased surviving ranged enemies instead of prioritizing its marked advance flag; at defeat the final gate had not been reached, with 15 living hostiles. The exact saved coast preparation (96 gold, actual earned levels/gear, full preparation health) was preserved and restored for a declared retry. No earlier battle was replayed and no progression/gold was edited. The first retry changed native objective-following policy: once scheduled releases are empty, move toward the current marked flag while attacking nearby threats. It remains an earned-save continuation, not an uninterrupted session or a difficulty nerf. The first retry lost at **123.53 seconds / 14 kills**. Two subsequent coast pilots were stopped without terminal outcome claims while correcting input verification. These failures/partials are retained and input-confounded. The effect-observed pilot then **won coast in 175 seconds / 48 kills**, with all four alive (101/104/106/60 HP) from the exact same 96-gold preparation, with no game numbers changed. This supports retaining chapter-5 budgets, while human phone acceptance remains open. Lissa then bought Physic with native shop actions and explicitly chose Equip now; the real recorded loadout shows Physic equipped in slot 2 and Heal retained in slot 0. For the shrine, the pilot attempted Fortify with only 344 gold against its 380-gold price; no purchase occurred. The old helper’s raw `purchased:true` flag only meant row activation. Inventory, equipped slot and treasury are authoritative, and summary includes an explicit armory audit. The pilot retained Physic in the bag and natively switched to actual Heal +2 before the shrine, then forged Heal +3 before the finale. No Fortify acquisition or effect is claimed for this fresh journey.

## Final physical-phone checks

- Does Village's shorter wait feel continuous without feeling rushed?
- Can you distinguish a purchase from the item currently equipped, keep the old item deliberately, and equip the new item before deployment?
- Does fast single-target healing versus slower Fortify group healing feel like an understandable choice?
- Can you keep companions together around the shrine facade, recover with Rally/pickups, read Aversa's telegraphs and reach an attack position?
- Is the final Validar burst readable and fair on a real phone, including with a low-health healer?

Release recommendation from this campaign pass: retain the narrow Village pacing candidate, ship the independently reviewed shop clarity work, and present the build for Jonathan’s final phone playtest. No coast/shrine/finale nerf is justified by the corrected mixed-party route. This remains one state-informed party journey with declared retries and input confounds, not broad party balance, blind first-play or physical-phone acceptance.
