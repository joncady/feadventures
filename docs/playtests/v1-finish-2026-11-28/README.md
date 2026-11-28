# V1 finishing pass — November 28, 2026

**Local release acceptance: GO for v1.3.1, subject to the required CI/Pages gate. Jonathan’s physical-phone acceptance remains pending.**

Baseline: shipped v1.3.0, commit `1b74981b19023a9d2f4098e93d505de5663e4c6c`. Reviewed code commit: `10056de`. This record captures local acceptance before publication; the CI/Pages result and served-version verification are recorded in GitHub #85/#86 after release.

## Resulting behavior

- Village Watch retains the reviewed local candidate: two wave minimums 75 → 60 seconds, target metadata 180 → 150 seconds. Stats, counts, within-wave release cadence, reward, AI, other chapters and the classic route are unchanged. Timed hold-wave progression still waits for scheduled releases and preserves its existing living-straggler contract.
- Preparations visibly names the equipped item. Manage Equipment opens separate free Equip and paid Forge actions, with Prev/Next for owned items. A free-slot purchase explicitly offers Keep current or Equip now. A full bag requires replacement confirmation and names the equipped outcome. Equip choices checkpoint immediately; prices, capabilities, inventory capacity and save format are unchanged.
- Shop input ownership is safe across modal dismissal, paused developer overlays, hero changes and scene recreation. A full-suite finding drove the Escape capture fix and native regression.
- The Vite lock was patched within the existing 6.4 range, from 6.4.4 to 6.4.6, after an audit identified a development-server advisory. Full audit then reported zero vulnerabilities.
- The README now describes the ten-stage campaign, classic-save compatibility, current controls, forge costs and equipment behavior.

## Earned campaign route

The genuine fresh-start journey reached the actual Campaign complete state with treasury **470**. The finale took **208 seconds / 25 kills**; all four survived: Chrom 108 HP, Frederick 112 HP, Virion 63 HP, Lissa 111 HP.

| Chapter | Authoritative Results seconds |
|---|---:|
| Reports from the East |145|
| Village Watch |133|
| Plegian Gate |162|
| Gangrel |194|
| Valmese Landing |175|
| Castle Siege |175|
| Yen’fay |162|
| Walhart |175|
| Grimleal Approach / Aversa |171|
| Validar |208|

This is a **checkpoint-resumed earned journey**, not an uninterrupted or blind human run. Every chapter outcome was earned using ordinary input and real progression. After Village, an authentic pending Results checkpoint was resumed to correct a shop-driver setup mistake; native shopping reproduced the same deployed state. Two later coast losses and stopped harness trials are preserved. No victory, stat, clock, enemy state or reward was fabricated.

The first driver used instantaneous attack taps and could attempt attacks while Guard remained held. Telemetry exposed intervals with no accepted controlled attack. Those earlier actual outcomes—including chapters 1–4 and an archived late-route clear—remain real but are input-confounded for timing, gear contrasts and fairness interpretation. The corrected driver releases Guard, sends native keydown, observes the actual game effect, and releases in `finally`. The corrected coast-through-finale run recorded **605 observed one-shots, zero false acknowledgements, zero nonadvancing accepted attack timestamps and zero page errors**. All six chapters cleared with all four alive. This supports retaining their existing budgets; broad party balance and phone feel remain human acceptance.

The pilots use read-only scene/camera/queue telemetry and separate navigation planning, with unseeded RNG. Frozen gameplay hashes match the reviewed candidate. Natural shop transactions are checked against actual gold/inventory/equipped state: the attempted Fortify purchase was unaffordable and did not occur, despite an older helper’s misleading row-activation flag. Physic and the later fast Heal selection were verified from actual state.

[Detailed campaign evidence and provenance](campaign/README.md) · [machine-readable chain](campaign/summary.json)

## Paired Village pacing check

Both trials used the identical genuine earned stage-1 Results checkpoint, complete preparation fingerprint and driver bytes, with no extra shopping. The counterfactual branch differs from the candidate only in the two Village timing values; it is not a separate full v1.3.0 checkout.

| |75-second wave minimum|60-second candidate|
|---|---:|---:|
| Actual Results |163 seconds|133 seconds|
| Kills / survivors |32 / 4|32 / 4|
| Observed empty wave tails |~70.92 seconds|~37.94 seconds|
| Accepted native inputs |41 / 41|34 / 34|

First-wave clears were nearly identical at 46.65/46.66 seconds; transitions occurred at 80.03/65.03 seconds. The timer floor is 30 seconds shorter. Candidate camp HP was 805/850 versus 834/850, and loot collection differed, so this single unseeded pair does not establish causal difficulty parity. Endpoint uncertainty is below one second where actual integer Results time replaces a post-victory observer sample; the caught observer teardown issue is retained in the evidence and caused no game/page error.

[Paired reports, checkpoints and source proof](village-paired/README.md)

## Validation and independent review

- **107/107 unit tests**, typecheck and production build passed. Final test-fixture changes also passed typecheck and diff checks.
- Initial frozen browser suite: **175 passed / 4 failed of 179** (10.1 minutes), before repairs. Findings: the real new Escape capture regression; an automated staff key pulse lost between Phaser frames; a legacy fixture’s queued pause resetting Q after keydown; and an intermittent touch-readiness failure whose exact original cause remains unconfirmed.
- Final standard-config affected gate: **15/15 passed** (59.4 seconds), covering five new shop cases, three save cases, three healing cases, two legacy progression/orders cases and two native dual-touch cases. No skips, weaker assertions, added sleeps or timeout increases. Input probes, actual queued-resume synchronization and observable resize/pointer readiness are documented separately.
- Independent review passed six native Chromium/WebKit shop scenarios, desktop keyboard checks, and actual production `/feadventures/` smoke on both engines at small landscape viewports, with zero page/resource errors. Equip persistence, free-slot choices, full-bag cancellation/replacement and real Arena loadouts were exercised. New modal actions and inventory entry meet their measured 44 CSSpx targets; receipt copy meets 12 CSSpx in the tested small viewport.
- The first release candidate collected **181 browser cases**, including two shop cases added after the first freeze. Its remote gate did not deploy: build and two shards passed, while three long shop cases hit the 60-second per-test limit at their final Arena read; that shard subsequently reached its 20-minute job cap with two cases still unrun. The focused unchanged Linux diagnostic confirmed that all earlier transaction assertions completed.
- Those three long flows were separated into six transaction/persistence and replacement/deployment contracts, retaining every assertion. The revised suite collects **184 unique cases exactly once** across four shards (49/43/46/46). All eight shop cases currently fall on shard 3; parallel eligibility does not imply they were spread across machines. The critical shard is reduced from 58 to 46 cases, while one worker per runner, the 20-minute job cap, all per-test limits and the build-plus-all-shards Pages dependency remain intact.
- Revised validation: **18/18 affected local CI-mode cases passed**, **8/8 shop cases passed local CPU8 stress**, and **8/8 passed the focused Linux diagnostic** in 3.8 minutes. No product code changed in this follow-up. The new complete 184-case remote gate and Pages publication are required before a live-release claim. See [CI repair](ci-readiness/README.md) and [shop flow repair](ci-shop-repair/README.md).
- Full dependency audit: **zero vulnerabilities**.

[Independent review](REVIEW.md) · [shop acceptance](shop/README.md) · [input readiness](input-readiness/README.md) · [touch readiness](input-readiness/touch-readiness.md)

Synthetic gold/inventory and forced structural transitions appear only in explicitly labeled functional regression fixtures. They are not campaign victory or economy evidence. The historical laptop reports, unrelated gameplay recordings and retry screenshots were preserved; 493 preexisting PNG evidence files remained byte-identical.

## Backlog and final phone test

GitHub issues and the board were reconciled: completed save foundation #88 is closed/Done; #48/#85/#86/#91 track the finishing milestone and human acceptance; #8 covers final physical-phone controls/accessibility. Shipped guard, triangle, critical feedback, onboarding and campaign arcs are described as acceptance work rather than missing implementations. Optional action/reference-audio polish #40/#41 is Backlog/P2. Co-op, multiplayer and procedural generation remain future work.

Use the [physical-phone checklist](PHONE-PLAYTEST.md) for the release candidate. Actual thumb ergonomics, sustained phone performance, readable gear choices, pacing and subjective campaign fairness remain Jonathan’s final acceptance.
