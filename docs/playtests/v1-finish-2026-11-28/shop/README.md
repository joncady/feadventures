# Shop purchase and equipment clarity — November 28, 2026

Implementation scope: GitHub #86. Release approval and deployment are owned by the parent chat.

## Resulting behavior

- Preparations visibly names the currently equipped item. The owned-inventory list is one large Manage Equipment target, rather than small forge-only item rows.
- The equipment modal shows the selected owned item, its equipped/in-bag state, real capability/recovery summary, forge improvement/cost and treasury. Prev/Next selects an owned item; Equip and Forge are separate actions. Equipping is free, including when gold is zero or the item is fully forged.
- Buying into an empty inventory slot still retains the prior equipped item. The receipt now explicitly says which item remains equipped and offers Keep current or Equip now. Keep current is the safe default keyboard choice.
- A full inventory still requires Cancel/Replace confirmation and replaces the equipped slot. Its receipt explicitly confirms the new item is equipped.
- Equipping checkpoints immediately. Reload/Resume and actual Arena deployment preserve the selection and per-item forge levels. Q/E cannot switch the transaction recipient while a shop modal is open; Escape dismisses it. Transient purchase/equipment state resets on scene initialization.
- Prices, unlocks, item/combat values, three-slot capacity and save format are unchanged. The previous Village Watch candidate and unrelated recordings/screenshots were preserved.

## Verification

Environment: temporary Node 22.23.5 toolchain; Playwright installed by parent. Tests ran against an isolated Vite server on port 5174 with a temporary Playwright config, one worker. Parent owns port 4173 and full-suite release validation.

- `node --import tsx --test tests/campaign.test.ts`: 6/6 passed, including equip validation, preservation of inventory/forging/treasury, invalid slot/class/hero rejection and completed/pending-result rejection.
- `npm run typecheck`: passed after all new tests.
- `tests/e2e/shop-equip-clarity.spec.ts`: 5/5 passed after the overlay input fix. Three native pointer/touch flows at 1280×800, 667×375 and 844×390 cover free-slot purchase/Keep current, owned-item Equip, forging, saved reload/Resume, full-bag Cancel/Replace and actual Arena loadout. An additional 667×375 test covers keyboard Equip now, immediate checkpoint, gold-zero/MAX item equip and clean hero switching. A fifth native test verifies Escape ownership: own modal dismissal, paused Campaign ignoring keys behind the developer overlay, Escape closing Dev while preserving the shop modal, and no-modal Escape passing through unprevented.
- All three existing `campaign-save.spec.ts` cases passed unchanged on a fresh server with the standard returning-player preference (11.0 seconds).
- The new browser tests check at least 44 CSSpx modal action heights, a 44 CSSpx minimum inventory entry target, 12 CSSpx receipt text, no copy/button overlap and no page errors in the three full flows.
- Existing `shop-party-return.spec.ts`, `shop-portraits.spec.ts`, and both `shop-responsive-modals.spec.ts` cases: 4/4 passed (29.9 seconds).

These are deliberately synthetic preparation fixtures testing real shop transactions and persistence, not natural campaign-clear or physical-phone evidence. Tests use native clicks/taps/keys after the fixture is loaded; no forced purchases/equips/forge events are used in the new transaction flows.

Independent reviewer owns additional Chromium/WebKit smoke and acceptance. The two 667px screenshots here were captured by the independent reviewer from the archived earned shrine checkpoint and copied with attribution: `667-preparations.png`, `667-equipment.png`. They illustrate actual runtime UI, not a mockup.

## Final physical-phone checks for Jonathan

1. In Preparations, open Manage Equipment, change an owned weapon/staff, and confirm the Equipped label names it.
2. Buy into a free slot: confirm the receipt makes Keep current versus Equip now clear, and use Equip now.
3. Reload and Resume: confirm the equipped choice remains; deploy and confirm the corresponding weapon/staff is active.
4. Check Prev/Next, Equip, Forge and purchase receipt actions are comfortable to tap on your phone in normal landscape and fullscreen.

## Release-suite correction

The parent full suite found a genuine regression in the new Campaign key listener: it consumed Escape even when no shop modal was open and while Campaign was paused behind the developer overlay. The minimal fix returns before handling any keys when the scene is inactive/paused, and only captures Escape when it actually dismisses an owned shop modal. The fifth new regression covers both ownership cases. Original campaign-save assertions were preserved and passed.

A local combined rerun initially failed older bare-entry campaign-save fixtures after HMR with null scenes (the documented duplicate Phaser entry issue). Restarting the isolated Vite server removed those errors. One subsequent local custom-config attempt lacked the standard returning-player preference and hit the first-play guide; the temporary config was corrected to use the same preference as the repository config. No runtime, fixture assertions or budgets were changed to suppress those setup failures. The final three-case fresh-server rerun passed.

## Linux CI follow-up

The first release CI exposed three aggregate 60-second timeouts at the final Arena loadout read in the original long viewport chains. The checks are now separated into purchase/equip/forge/reload and full-inventory replacement/deployment contracts at all three viewports; all original assertions/native actions remain. All eight revised shop cases passed local CI-mode CPU8 stress. Exact remote evidence, fixture equivalence, shard collection and limits are in [the CI repair report](../ci-shop-repair/README.md). Fresh gated Linux CI remains required before claiming deployment.
