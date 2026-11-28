# Touch fixture readiness — November 28, 2026

The initial full release run failed the dual-stick test at its first movement assertion (`touchMovement.x` stayed0). An unchanged standard-config isolated repeat reproduced the same assertion once in two dual-stick cases; both staff cases passed. No production touch code changed in this release batch.

## Bounded diagnosis and limits

Eight initial-pointer-only probes passed. The full instrumented original dual-stick path then passed two normal runs, two diagnostic CPU8 runs, and three normal runs with DOM composed-path telemetry. Those successful observations showed current canvas bounds/input scale, enabled visible touch controls, Interface state `playing:true`/`phase:battle`, and movement touches targeting CANVAS through the normal composed path. A clipped DOM hero-picker mirror in the error snapshot is not proof that it intercepted the touch. The exact initial failure mechanism remains **unconfirmed**; neither a product defect nor a specific stale-resize cause is claimed. See `touch-diagnostic-observations.json` for the observed successful geometry/path samples.

## Test-only readiness change

The previous prerequisite only checked that action size times canvas scale exceeded43.9CSSpx. It did not establish that the current CSS canvas, Phaser input transform, control layout and pointer release had all settled before gesture coordinates were captured.

With parent approval, `touch-attack-stick.spec.ts` now waits for an actual game poststep, then observes that canvas bounds/displayScale agree with the DOM rectangle, actions have the size computed for that current rectangle, touch controls are enabled/visible, and previous touch owners/pointers are released. Gesture coordinates use the exact same successful geometry snapshot. This is a semantic fixture-readiness improvement, not a proven diagnosis of the original failure.

All existing two-viewport/six-direction, pointer independence, cooldown, cancellation, staff ally/self heal, guard and Pause assertions remain. No gameplay code, fixture HP/range values, sleeps, timeout budgets, skips or assertions were weakened. The independent shop implementation agent reviewed the final corrected diff and approved it.

An initial helper iteration incorrectly read `game.input.manager.pointers`; Game.input is already the InputManager. That caused four immediate diagnostic TypeErrors, was corrected to `game.input.pointers`, and is not counted as a product failure or a passing run. The final helper also retains the exact validated snapshot rather than making a second unvalidated geometry read.

The corrected two native cases repeated twice on isolated-cache Vite5176 with standard returning-player configuration passed **4/4 in16.7seconds**. Parent owns the final combined affected-case gate and remote CI.
