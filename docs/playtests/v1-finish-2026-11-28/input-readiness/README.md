# Native keyboard fixture readiness — November 28, 2026

The full release suite exposed a staff-feedback fixture that sent a zero-duration Playwright Space press and then observed the previous deployment message. A local unchanged three-case ×3 repetition reproduced two missed ally-heal assertions (20 HP remained instead of the expected35).

## Direct mechanism evidence

Phaser3.90 `Key.onUp` clears `_justDown`; `ArenaScene.update` polls `Phaser.Input.Keyboard.JustDown` for Space and Q. Read-only diagnostic listeners recorded actual native key down/up, scene-update frames and staff feedback. An explicit Chromium CPU8 throttle stress run sent60 zero-duration Space pulses:7 produced no staff rejection. Example trial13/frame167: keyDown (`just:true`), keyUp (`just:false`), then sceneUpdate (`just:false`), with no rejection. The held-until-effect control produced native down, a real scene update, the real staff rejection and then keyup. Full logs are in `healer-native-frame-probe.json`.

This is evidence of an automated same-frame IPC pulse confound under diagnostic load, not a demonstrated human-tap gameplay defect or a balance finding. CPU throttling was diagnostic browser instrumentation only; no production/game-clock changes were introduced.

## Narrow test repair

`healer-feedback.spec.ts` now holds a single native Space key until the existing expected rejection or exact HP effect is observed, then releases in `finally`. This retains the native input path and every range/patient/staff/icon/self-heal/HP/cooldown/XP assertion. No skips, assertion reductions, new sleeps, timeout increases or gameplay timing changes were made. The existing Shift modifier remains held for self-heal.

Typecheck passed. All three healer cases repeated three times passed (9/9,32.4 seconds). Parent owns the final standard-config affected-case and release-suite validation.

## Legacy Q-order transition fixture — confirmed queued-pause race

The parent full run observed the native Q80ms pulse leave `allyMode` at `defend` instead of `attack`. A first native hold-until-mode attempt was insufficient: the parent standard-config repair gate still failed this case. Passing isolated repetitions did not establish a repair.

The actual cause was then reproduced in the clean release clone using the standard Playwright configuration, a dedicated Vite cache, and read-only key/frame/lifecycle telemetry inserted inside the original fixture evaluation (no extra pre-input browser roundtrip). One of five repetitions failed with this exact frame57 sequence:

1. Native Q down: Arena active, keyboard/key enabled, `_justDown:true`.
2. The fixture's previously queued ScenePlugin PAUSE executes and resets the key (`isDown:false`, `_justDown:false`).
3. The queued RESUME executes; Arena updates with `_justDown:false`, leaving mode `defend` despite the test still holding the physical key.

The same failed trace showed one canvas, identical exact-entry and bare-import game objects, document focus on the game field, `tactical:false`, `ended:false` and normal active keyboard state. The failure therefore did not require module duplication, loss of document focus, or CPU throttling. Full failed trace: `orders-queued-pause-probe.json`.

Phaser `ScenePlugin.pause()` and `resume()` queue scene operations for the next SceneManager update. KeyboardPlugin resets keys on the PAUSE event. The test previously returned from arranging its fixture before those operations completed and could send Q into that pending reset.

The final tests-only repair attaches a real scene `resume` listener before queuing Resume and awaits that event before returning the preparation fixture. Native Q is then held through each original exact `attack`/`defend` assertion and released in `finally`. Original defend-mode target/following assertions and XP/growth/restart checks remain unchanged. No production changes, scene-clock mutation, fixed delays, timeout increases or weaker assertions were introduced. The final standard-config release-clone healer3 + progression2 sequence repeated three times passed15/15 (37.4 seconds) with a dedicated Vite cache. The temporary diagnostic listeners were absent in that final run. Typecheck and diff checks passed; parent owns the final release gate.
