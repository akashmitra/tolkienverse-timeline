# Lessons Learnt

A living log of technical gotchas, performance insights, and environment notes discovered across phases.

---

## Environment & Tooling
- **OS / Shell:** Windows (`PowerShell 5.1`). Always use `;` instead of `&&` for command chaining in shell scripts/commands.
- **Sandbox Network Access:** `npm install` requires network access outside the sandbox (`BypassSandbox: true`). Build/typecheck/Vitest commands run cleanly inside the sandbox.

## Three.js & React Three Fiber (`@react-three/drei`)
- **NEVER pass `distanceFactor` to `<Html>` when using `OrthographicCamera`:** In `@react-three/drei`'s `Html.js`, `objectScale(el, camera)` returns `camera.zoom` for `OrthographicCamera`. Passing `distanceFactor={38}` with `zoom={26}` multiplies `38 * 26 = 988`, scaling a small floating badge to ~158,000 px wide and blanketing the entire WebGL viewport. Omit `distanceFactor` on orthographic scenes so `<Html>` renders at crisp 1:1 CSS pixels.
- **Orthographic `near` clipping:** Use a negative `near` plane (e.g. `near={-250}`, `far={500}`) on `<OrthographicCamera>` so elevated floating terraces or sky geometry near the camera never get sliced off.
- **Data-integrity tests catch lore graph typos early:** Automated Vitest validation of `causedBy`, `leadsTo`, `threadIds`, and spline-to-monument convergence immediately caught an invalid causal reference (`spring-of-lamps` vs `spring-of-arda`) before runtime.
