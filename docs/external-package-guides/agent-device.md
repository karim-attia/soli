# Agent Device Guide

Last refreshed: 2026-12-21 (device verification of 0.22.4 added; package facts from 2026-12-14)

## Scope

- Package/tool: `agent-device`
- This is the canonical Soli guide for this package or tool.
- Add future source refreshes here instead of creating task- or feature-prefixed guide files.

## Current guidance

Use this for real-device/simulator automation. Soli owns an exact CLI version through
its dev dependencies and `yarn.lock`; run it as `yarn ad ...`. Prefer
explicit device selection and confirm the installed build before reporting native
smoke results.

## Repository-controlled CLI

- Package: `agent-device@0.22.4`, pinned exactly in `devDependencies` (bumped 2026-12-14 from
  0.21.28; 0.21.28 came from 0.19.3 on 2026-10-18).
- Invocation: `yarn ad <command>` from the repository root. The script is named `ad`, not
  `agent-device`: a package script with the same name as a dependency binary makes
  `expo-doctor` fail its "scripts conflict with node_modules/.bin" check (was 19/20).
- The `ad` script sets `AGENT_DEVICE_IOS_RUNNER_IDLE_STOP_MS=0` so a normal `close` retains the
  iOS XCTest runner instead of stopping it after five idle minutes. 0.22.4 still reads the
  variable (the name is still in the bundled `dist/src/*.js`, checked 2026-12-14; 0.21.28:
  `dist/src/runner-retention.js`, default 300000 ms, `0` disables). Caveat unchanged: the variable reaches the daemon only when
  OUR CLI spawns it — a daemon started by another repo's CLI keeps its own setting.
- Upgrade by changing the exact dependency version and committing both `package.json` and
  `yarn.lock`.
- Do not use a global installation or `npx` for Soli automation, because either can bypass the
  version selected by the repository.
- The daemon and generated runner state remain machine-local under `~/.agent-device`; only the
  CLI package version is controlled by Git. **One daemon per machine (per
  `AGENT_DEVICE_STATE_DIR`)**: a CLI of a different version replaces a reachable daemon
  (0.21.x clients refuse to replace a NEWER daemon, 0.19.x clients do not). The invent repo
  pins `^0.21.28` (0.21.36 installed, checked 2026-12-14) while Soli is on 0.22.4: Soli's
  first command meets invent's older daemon (0.22 help: a daemon "from a release that predates
  this check is never replaced and fails with `daemon-incompatible`" — the liveness check
  arrived around 0.21.42, so 0.21.36 is probably affected, not yet observed; end it with
  `yarn ad daemon stop`), and invent's 0.21.x CLI refuses Soli's newer daemon. Keep both repos on the same version (open decision in
  `docs/product/dependency-upgrades-2026-12/dependency-upgrades-2026-12.md`).

## What changed 0.21.28 -> 0.22.4 (release notes + local `help`, read 2026-12-14)

Sources: https://github.com/callstackincubator/agent-device/releases (v0.21.29 … v0.22.4; the
notes of v0.21.34/35 were not on the fetched pages), `yarn ad --help`, `yarn ad help
open|close|gesture|plugins` on 0.22.4.

Exercised on devices on 2026-12-21 (Android phone A065 / Android 16 and iPhone 17 Pro simulator /
iOS 27.2; dependency-upgrades-2026-12 plan, "Device test attempt 2"). What held and what did not:

- `open <app>` returns a snapshot; `press 'label=…'`, `press 'id=…'` (iOS testIDs), `press @ref`,
  `press <x> <y>`, `snapshot -i`, `snapshot --raw --json` work as before on both platforms.
- `gesture pan <x> <y> <dx> <dy> <ms>`: the Undo scrubber numbers of the skill are exact on both
  platforms.
- `swipe` takes four arguments (`x1 y1 x2 y2`); a trailing duration is rejected with a pointer
  to `gesture pan`.
- `close`: terminates Soli (both platforms). A simulator that was booted by something else
  (the desktop app's simulator panel) stays booted.
- Android `scroll down` pulled the notification shade down on the phone; `adb shell input swipe`
  scrolls lists reliably.
- Android: while the snapshot helper (`com.callstack.agentdevice.snapshothelper`) runs,
  `adb shell uiautomator dump` is killed (exit 137); `am force-stop` the helper for an
  independent dump, the next command restarts it.
- Android snapshots do NOT contain the React Native content of the Expo UI bottom sheets — that
  is the app (issue I8 of that plan), not the tool: `uiautomator dump` shows the same.
- iOS: no `target_covered` error occurred; a switch still does not toggle through its `@ref`
  (tap the knob), an open picker menu's items are pressable by label.
- `perf memory sample` on iOS reports the `ps` RSS, which is dominated by the simulator runtime's
  shared framework text (see the skill for `vmmap` footprint).

- **`open --foreground` is gone (0.22.0, breaking)**: the CLI rejects the flag. `open <app>`
  (also `open <url>`, `--relaunch`) now returns the interactive snapshot by default;
  `--no-snapshot` skips it; a failed capture reports `initialSnapshotError` (then run
  `snapshot`).
- **`close` (0.21.42 + 0.22.0)**: a plain `close` closes the session app (it used to need the
  app name), and it shuts down a simulator/emulator that THIS session's `open` booted
  (`data.shutdown`). A simulator that was already running keeps running — so boot the
  simulator before the first `open` (as `yarn ios` does) and plain `close` stays as harmless as
  before. `--shutdown` forces the stop.
- **Upgrade step**: run `yarn ad daemon stop` once after the bump so the next command starts a
  0.22 daemon (`~/.agent-device` is shared, see above).
- **Plugins (0.22.0)**: replay/test, Maestro, web, macOS desktop, Linux, HarmonyOS, Vega and the
  device clouds moved to `agent-device plugins add …`. "iOS, Android and tvOS stay built in" —
  nothing to install for Soli (we use neither `replay` nor `test`).
- **Pinned refs** are written `@e4-s434592` instead of `@e4~s434592` (0.21.44); live input
  refuses the old form. Soli recipes use plain `@eN` refs.
- **iOS simulator presses (0.21.47)** no longer fall back to XCTest: a covered target fails
  with `target_covered`, an unconfirmed hit test with `target_receiver_unconfirmed`; `press`
  refuses non-hittable targets (0.21.38) and zero-area targets (0.21.32).
- **`find`** clicks by default and fails with `AMBIGUOUS_MATCH` on several matches unless
  `--first`/`--last` (0.21.47); check-only form: `find text "..." exists`.
- **`alert get`** on a quiet Apple screen returns `status: none` instead of failing (0.21.43);
  the tool no longer suggests accepting an unrecognized iOS alert (0.21.32).
- **Snapshots**: labeled controls whose value differs print `[value:"…"]` (0.21.47); the
  keyboard collapses into one line (0.21.45); a no-session `snapshot` on an iOS simulator
  attaches to the app on screen without launching it (0.22.0).
- **Selectors**: new `checked` key / `is checked` (0.21.40); `yarn ad help selectors` documents
  all keys (0.21.43). Unknown options are refused with `INVALID_ARGS` (0.21.42).
- **Gestures**: `gesture pan <x> <y> <dx> <dy> [durationMs]` is unchanged; new `--hold-ms` for
  pan (0.21.42), `gesture path`, `gesture drag`, `gesture pinch <scale> <@ref|selector>`.
- **New and possibly useful**: `settings locale` (0.21.45), `settings keep-awake on|off` on
  Android (0.21.43), `lock-screen lock|unlock|status`, `audit` (a11y report: `small-target`,
  `missing-name`, `covered-control`, 0.21.39/40), `screenshot --screen-mask black`.
- **Android**: a session ends cleanly when its adb serial disappears (0.21.47); `--udid` with
  an Android serial suggests `--serial` (0.21.42). The `am start` launcher intent lost its
  default category (0.22.2).
- Node: `engines.node >= 22.12`.

## What changed 0.19.3 -> 0.21.28 (release notes, read 2026-10-18)

Sources: https://github.com/callstack/agent-device/releases (v0.20.0 … v0.21.28).

- **Gestures redesigned (0.20.0)**: one planning model for pan/fling/swipe/pinch/rotate on CLI,
  Android and iOS; every planned point is validated against the viewport
  (`INVALID_ARGS: Gesture trajectory does not fit inside the viewport` when a pan would leave
  the screen — start nearer the opposite edge). Timed `swipe`/`fling` positionals and the
  `rotate` alias are gone: `gesture pan x y dx dy durationMs` is the timed form, `orientation`
  rotates the device. iOS simulator pans are synthesized through XCTest with the authored
  duration (0.20.6 "preserve timed pan duration") — **the RNGH undo-scrubber pan now works on
  iOS** (verified 2026-10-18: `gesture pan 298 788 -130 0 1500` landed exactly on index 20,
  same as Android), so the Appium scrub path (`scripts/ios-scrub.js`, `appium.md`) was deleted
  on 2026-10-18 — this is the only iOS scrubber automation now. Android gestures run
  through the persistent helper (no more ADB `input swipe` fallback; the old
  `MultiTouchInstrumentation` teardown crash did not reproduce).
- **Refs expire after every mutation (0.20.0)** and selectors that match several distinct
  elements are refused (0.20.7) — re-snapshot after each press, or use `id=`/`label=` selectors.
- **Fail-closed CLI (0.20.2)**: extra positional arguments are `INVALID_ARGS`.
- **Device selection**: with two adb entries for the same phone (TCP serial + mDNS alias) 0.21.28
  answers `AMBIGUOUS_MATCH` even with `ANDROID_SERIAL` set — pass `--serial <ip>:5555`.
  `open --foreground` (0.20.7) returns the first interactive snapshot immediately.
- **`--settle`** on press/click/fill/scroll/back waits for a quiet tree and prints the UI diff
  (0.20.6). Useless on the Soli board: the game timer mutates the tree every second, so it times
  out after ~10 s ("not settled") although the tap landed. Leave it off on the board.
- **Snapshots**: Android collapses helper nodes in the text form (`--raw`/`--json` keep them);
  repeated identical Android snapshots return a compact "unchanged" acknowledgement
  (`--force-full` re-emits); a covered app is diagnosed explicitly ("A system surface … covers
  the app" = the phone re-locked, run `scripts/android-ready.sh`). iOS: faster cold opens
  (0.21.0), `--observe-only`, `--actions`, `--depth` honoured. `snapshot --diff`.
- **Daemon/sessions (0.21.x)**: a stale iOS runner lease whose owner process died is reclaimed
  automatically; the daemon self-exits after 5 idle minutes without sessions
  (`AGENT_DEVICE_DAEMON_IDLE_TIMEOUT_MS`); optional `AGENT_DEVICE_SESSION_IDLE_TIMEOUT_MS`
  expires idle sessions holding a device claim; `open --wait <ms>` blocks on `DEVICE_IN_USE`.
- **Breaking for SDK/Node users only** (Soli uses the CLI): batch steps take structured `input`
  and `perf` needs an operation (0.21.0); `SnapshotNode.ref` became optional (0.21.28 #3547);
  the replay `readinessTimeoutMs` option was retired (0.21.28 #3599 — add an explicit `wait`).
- New but unused here: `scroll <dir> --until <selector>`, `fill --record-as`, `.ad` script
  recording/replay/repair, Maestro engine, HarmonyOS/Vega/web/macOS targets, MCP + AI SDK
  integrations, cloud providers.

## Detailed guidance

The sections below are the definitive combined notes for this package or tool. Keep version-specific context when it affects compatibility, but update this single file instead of adding task- or feature-prefixed guides.

### Android Validation Notes

## Package
- `agent-device` from [callstack/agent-device](https://github.com/callstack/agent-device)
  - Historical task links may still mention `callstackincubator/agent-device`.

## Why this guide exists
- Cache the API/CLI usage needed for PBI 30 Android validation and gameplay smoke testing.
- Document the project-local multi-agent setup so Codex and Cursor can share the same installed skill.

## Installation + multi-agent best practice
- Use project-local install so this repository owns the skill configuration:
  - `npx skills add https://github.com/callstackincubator/agent-device --skill agent-device -a codex -a cursor -y`
- Resulting layout:
  - `.agents/skills/agent-device` (shared project-local source of truth)
  - `.cursor/skills/agent-device` (Cursor-facing skill entrypoint linked to project-local install)
- Rationale:
  - Keeps skill version and behavior scoped to this project.
  - Lets multiple coding agents use one managed installation flow.

## Core commands used in this task

Note (2026-07-07): examples updated from `npx -y agent-device` to `yarn ad` —
the CLI is pinned in devDependencies and must be invoked through yarn (see
"Repository-controlled CLI" above).

- Discover Android targets:
  - `yarn ad devices --platform android --json`
- Launch/relaunch the app on explicit device:
  - `yarn ad open ch.karimattia.soli --platform android --serial 192.168.1.12:37635 --relaunch --json`
- Capture UI state:
  - `yarn ad snapshot -i --platform android --serial 192.168.1.12:37635 --json`
  - `yarn ad screenshot .agents/skills/agent-device-after-fix.png --platform android --serial 192.168.1.12:37635 --json`

## Notes for this repository
- When mDNS device names include spaces/parentheses, prefer direct TCP serials from `adb connect` (for example `192.168.1.12:37635`) to avoid selector truncation in downstream tooling.
- Keep Android validation deterministic by pairing `agent-device` app automation with explicit `adb -s <serial>` install/logcat commands.

## Sources
- Skills CLI docs (`skills add`, local installation behavior):
  - https://github.com/vercel-labs/skills?tab=readme-ov-file#skills-add
- Agent-device project:
  - https://github.com/callstack/agent-device
  - https://agent-device.dev/
  - https://oss.callstack.com/agent-device/docs/installation
  - https://oss.callstack.com/agent-device/docs/commands
  - https://www.npmjs.com/package/agent-device
  - https://www.callstack.com/blog/agent-device-ai-native-mobile-automation-for-ios-android

## Refresh check (2026-07-03)

- Status: still useful for the historical PBI 30 setup, with updated upstream
  coordinates.
- Current npm registry check shows `agent-device@0.18.3`; the package now lives
  under `callstack/agent-device` and still exposes the same `agent-device` CLI.
- Official installation docs now recommend a global install for normal agent
  workflows, and explicitly warn that repeated `npx ...@latest` use should be a
  conscious trust/version decision for agents. For this repo, keep using a pinned
  project/user-provided version when deterministic validation matters.
- Requirements remain native-tooling heavy: Node.js 22+, Xcode tools for iOS, and
  Android SDK/ADB for Android.
- Current docs emphasize evidence commands beyond the original PBI 30 flow:
  `snapshot`, `press`/`click`, `fill`, `logs`, `network`, `perf metrics`, and
  `perf frames`. Keep pairing UI automation with direct `adb` install/logcat
  checks when validating Android release builds.

### Expo UI Sheet Validation Notes

- Tool: `agent-device`
- Version: `0.17.5`
- Retrieved: 2026-06-14
- Official sources:
  - https://agent-device.dev/
  - https://github.com/callstack/agent-device
  - https://oss.callstack.com/agent-device/docs/installation
  - https://oss.callstack.com/agent-device/docs/commands
  - https://www.npmjs.com/package/agent-device

## Installation

The official site documents global npm installation. Pin the exact version used for
this validation:

```sh
npm install -g agent-device@0.17.5
agent-device --version
```

The npm package exposes the `agent-device` binary and requires Node.js `>=22.19`.

## Android debug flow

Discover connected targets:

```sh
agent-device devices --platform android
```

Open Soli and start a clean log capture:

```sh
agent-device open ch.karimattia.soli --platform android
agent-device logs clear --restart
agent-device snapshot -i
```

After reproducing the crash:

```sh
agent-device logs path
```

Use direct `adb logcat` alongside agent-device when native Android stack traces or
process-death records are required:

```sh
adb logcat -c
adb logcat -v threadtime
```

## Soli validation flow

1. Open History.
2. Tap a history entry.
3. Confirm the content-sized sheet shows the native handle and the complete board.
4. Drag upward and confirm the sheet does not enter the former full-screen state.
5. Dismiss by dragging down.
6. Repeat and dismiss using Android Back.
7. Repeat and dismiss using the scrim.
8. Confirm Soli remains foregrounded on History and inspect logs for package-specific
   fatal exceptions, `NativeStatePropsGetter`, `ShadowNodeProxy`, `SIGSEGV`, and
   `SIGABRT`.

Use fresh refs from `agent-device snapshot -i` after every navigation or sheet state
change.

## Refresh check (2026-07-03)

- Status: still useful as the exact historical validation recipe for the Expo UI
  History preview sheet crash.
- Current npm registry check shows `agent-device@0.18.3`; keep `0.17.5` only when
  intentionally recreating the original June 2026 validation environment.
- The current official install docs still require Node.js 22+ and now explicitly
  recommend a stable global install or a project/user-supplied version for agent
  workflows, rather than letting agents repeatedly choose `@latest`.
- Current command docs recommend bounded evidence gathering. For this task's crash
  loop, keep using `snapshot -i`, `logs`, and direct `adb logcat`; if performance
  diagnosis is added later, start with small `perf`/React DevTools summaries
  before raising broad limits.
