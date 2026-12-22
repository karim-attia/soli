# Dependency upgrades, December 2026

Created 2026-12-14 22:26 UTC, last updated 2026-12-21 23:58 UTC (top-up of 2026-12-21 and the
device test on phone + simulator, see "Device test attempt 2").
Nothing staged or committed.

## User prompt

### Prompt 1 (2026-12-14)

```text
Please do some upgrades, thanks.
```

Orchestrator scoping for Prompt 1 (same day, not Karim's words): stay on SDK 58 (SDK 59 is
5 days old and still on the `next` dist-tag; Soli is mid store launch with 1.2.1 (18) in
TestFlight / Play open testing), align the SDK 58 line with `npx expo install --fix`, bump the
dev tooling (oxlint, oxfmt, agent-device), bump `lucide-react-native` after a glyph check, and
take other low-risk patch/minor updates. No device builds in this pass; a testing agent follows.

## Summary

**Status 2026-12-21 23:58 UTC: top-up installed, device test DONE on the Android phone (dev
variant) and the iOS simulator. No regression from the upgrades found.**

- Installed on top of the 12-14 set: `expo 58.1.4`, `@expo/ui 58.2.0`, `expo-router 58.1.1`,
  `react-native-worklets 0.13.3`, `jest-expo 58.0.17`, `babel-preset-expo 58.0.31`
  (transitive: `expo-modules-core 58.2.3`). All cheap gates green, expo-doctor 20/20.
- Android T1-T15: all pass. 20/20 playlist in 3 m 17 s, PSS 154.5 / 331.7 / 250.3 MiB
  (restart / post-20 / post-trim), cold start median 610 ms, APK 56.29 MB — all inside the
  reference bands. Splash with `imageWidth` 270: logo centred, about a quarter of the screen
  width, cross-fades into the board.
- iOS T1-T7, T9, T12-T15: all pass, including the hamburger and the drawer rows (the spots the
  expo-modules-core 58.2.3 Pressable/Host fixes touch). 20/20 playlist in 3 m 0.5 s.
- The three announced behaviour changes are confirmed: Android sheets open at content height,
  Android pickers mark the selected option, `#retry-…` deep links are processed every time.
- Findings that are NOT from the upgrades (details in "Identified issues"): I8 the content of
  the Android bottom sheets is missing from the accessibility tree (also with the last
  commit's dependency versions, so most likely in the store build too); I10 a second cold
  `yarn nearwin` shows a stale win; the Demo sheet is wider than the screen on Android (Q4);
  I11 the iOS resident-RAM reference no longer works under the iOS 27.2 simulator runtime.
  Update 2026-12-22: I8 turned out to be a test artifact of the phone (an accessibility service
  enabled since 2026-11-25 hides the sheet content from UIAutomator-based dumps, not from the
  accessibility tree) and the Demo sheet width (I12) is fixed:
  `docs/product/android-sheet-accessibility/android-sheet-accessibility.md`.
- I9: during the Android test one tap hit Karim's FluidVoice bubble and started a microphone
  recording of about 14 s on the phone.

Older status lines, kept for the history:

Status 2026-12-14 23:02 UTC: device test NOT done (0 of 10 items). The testing agent stopped
after 7 minutes because a second session (plan `docs/product/android-dev-variant/`) is building
and editing the Android tooling in the same working tree at the same time, and because the
phone now runs the Play-signed store app, which a local build cannot replace without an
uninstall. Details and the state left behind: "Device test attempt 1" in "Testing", issues
I5-I7. (At that time nothing below this paragraph had been verified on a device; it has been
since, see the status of 2026-12-21 23:58 UTC above.)

Status 2026-12-14 22:45 UTC: dependency work, reformat, docs and all cheap gates are DONE; the
device test ("Device test plan") is OPEN and nothing here has run on a device yet.

- Soli is on the SDK 58.1 line: `expo 58.1.3`, `expo-router 58.1.0`, `@expo/ui 58.1.2`,
  `react-native 0.88.2`, `react-native-screens 4.31.0`, `react-native-safe-area-context 5.11.1`
  plus eleven Expo patch bumps (table in "Dependencies"). Reanimated 4.7.1, Worklets 0.13.0,
  Gesture Handler 3.3, Skia 2.14.0, react-native-svg 15.16.0 and React 19.3.0 stay where
  Expo 58.1 pins them.
- Tooling: `oxlint 1.97.0`, `oxfmt 0.82.0` (the requested 1.98.0 / 0.83.0 were published
  2026-12-14 12:26 / 12:31 UTC and are blocked by Yarn's 24 h age gate until 2026-12-15
  ~12:31 UTC), `agent-device 0.22.4`, `lucide-react-native 1.91.0`.
- Gates: typecheck, lint, lint:strict, format:check, jest (51 suites / 606 tests) green;
  `npx expo-doctor` 20/20 (was 19/20); `npx expo install --check` clean; release JS bundles
  export for both platforms (`expo export:embed`).
- No source change was needed for any API. Three behaviour changes arrive with the bump and
  need eyes on a device: the Android bottom sheets now open at content height (`@expo/ui`
  58.1.0), the Android pickers mark the selected option, and custom-scheme deep links keep
  their `#fragment` in the router (every `yarn deeplink` URL has one).
- One lint rule is newly off (`import/no-named-as-default-member`): expo 58.1 made oxlint's
  `import` plugin work for the first time (details in "Intermediary learnings").
- `agent-device` 0.22 has CLI breaking changes (`open --foreground` removed, `close` semantics)
  and Soli now differs from the invent repo (`0.21.36`) on a shared per-machine daemon — see
  "Open questions to the user".
- Reformat: 23 files, all of them already unformatted on HEAD with the OLD oxfmt; the new
  oxfmt adds no churn of its own.
- Found during the run, not mine: `app.json` (splash `android.imageWidth`) and
  `docs/external-package-guides/expo-splash-screen.md` were changed by another session at
  22:29 UTC while this run was in progress ("Identified issues").

## Description

Routine dependency maintenance during the store-launch phase. Goal: pick up the SDK 58
patch/minor fixes Expo validated (`expo 58.1`, `expo-router 58.1`, `@expo/ui 58.1`, RN 0.88.2),
keep the dev tooling current, and leave everything that carries real risk (SDK 59, RN 0.89,
Babel 8, npm-latest Reanimated / Gesture Handler beyond what Expo validates) for later.

Leading words: low risk, Expo-validated versions only, no behaviour change intended, every
skipped upgrade written down with its reason.

Why this is worth doing now: the next store build should ship the newest validated patch line
(native fixes in RN 0.88.1/0.88.2, expo-sqlite, expo-splash-screen, screens) instead of freezing
on the October set, and small steps are cheaper to verify than one large jump later.

## Acceptance Criteria

- `npx expo install --check` is clean; `npx expo-doctor` passes every check that passed before
  (baseline: 19/20, the one failure being the version mismatches this work removes). MET (20/20).
- `yarn typecheck`, `yarn lint`, `yarn lint:strict`, `yarn jest` are green (baseline: all green,
  51 suites / 606 tests). MET.
- `yarn format:check` is green after the reformat (baseline: red on 23 files). MET.
- Yarn's `npmMinimalAgeGate: 1d` is untouched; every installed version is at least 24 h old. MET.
- No icon the app imports from `lucide-react-native` disappeared or changed its drawing
  without that being flagged. MET (no change).
- `.agents/skills/soli-testing/SKILL.md` and `docs/external-package-guides/` describe the
  installed versions. MET for what can be known without a device.
- Device smoke test (separate agent, "Device test plan" below) finds no regression. OPEN.

## Possible approaches

| # | Approach | Pros | Cons |
|---|---|---|---|
| A | Stay on SDK 58, `expo install --fix`, tooling + lucide + safe leftovers (chosen) | Every native version is Expo-validated; small diff; fits the store-launch phase | SDK 59 features wait |
| B | Jump to SDK 59 now | Newest everything | 5 days old, `next` tag, RN 0.89 with native breaking changes, full device re-validation in the middle of a store launch |
| C | A plus npm-latest Reanimated 4.8.1 / Worklets 0.14.1 / Gesture Handler 3.5.1 | Newest animation stack | That trio is exactly SDK 59's set (`expo-template-default@next`), not what Expo 58.1 builds and tests against; Reanimated and Worklets must match each other and RN's native ABI; the board is the app |

Recommendation: A. C buys nothing Soli needs today and moves the riskiest native pieces off
the validated set.

## Open questions to the user

| # | Question | Options | Recommendation |
|---|---|---|---|
| Q1 | agent-device is now 0.22.4 here and `^0.21.28` (0.21.36 installed) in the invent repo, and both share ONE daemon in `~/.agent-device`. Per the 0.22 help text a CLI never replaces a daemon from a release that predates its liveness check (`daemon-incompatible`; the check arrived around 0.21.42, so invent's 0.21.36 daemon is probably affected — not yet observed), and per our guide a 0.21 CLI refuses a newer daemon. | (a) Bump invent to 0.22.4 too. Pro: no daemon ping-pong, one set of recipes. Con: invent's own scripts must drop `open --foreground`. (b) Keep both and run `yarn ad daemon stop` when switching repos. Pro: nothing to do now. Con: an agent in one repo can break a live session of the other; every agent has to know. (c) Roll Soli back to 0.21.x (0.21.48 is the last). Pro: same major line as invent. Con: postpones the 0.22 changes, gains little. | (a). Until then (b) is documented in the skill's troubleshooting table. Proceeded with 0.22.4 as scoped. |
| Q2 | `oxlint 1.98.0` / `oxfmt 0.83.0` (the versions asked for) are age-gated until 2026-12-15 ~12:31 UTC. | (a) Stay on 1.97.0 / 0.82.0 until the next round. (b) Bump again tomorrow. | (a). Neither release has anything Soli needs (1.98: `--no-ignore` semantics, 0.83: Astro). Proceeded with (a). |
| Q3 | `i18next 27.2.4 -> 27.2.12` (in range) was NOT taken. The eight patches fix formatter-option parsing, BigInt counts and backend loading, none of which Soli uses; 27.2.8 changes how language codes are matched against `supportedLngs`. Every string in 15 languages runs through it and no per-language device check is planned. | (a) Skip now, take it in the next round with a quick language spot check. (b) Take it now (jest covers the i18n unit tests). | (a). Zero benefit today, tiny but non-zero risk on a path the smoke test does not cover. |
| Q4 | The Android Demo sheet has two layout notes written for the old "partially expanded" detent (`app/(tabs)/index.tsx`, ~lines 152 and 163), and the skill says the "Undo hint" row sits below the fold. With `@expo/ui` 58.1.0 the sheet should open at content height. | (a) Let the testing agent confirm on the phone, then update the two comments and the skill row. (b) Leave as is. | (a) — it is a dev-only sheet, so it is a doc clean-up, not a product change. |

Answer to Q4 (device test 2026-12-21): the sheet does open at content height now (the Testing
row is no longer cut), but "Undo hint" is still out of reach, because the content overflows
horizontally (I12). The two comments and the skill row were reworded to say that; the layout
was not changed.

## Dependencies

No new dependency. Before -> after (`package.json`; lockfile-resolved where it differs):

| Package | Before | After | How |
|---|---|---|---|
| `expo` | ~58.0.14 | ~58.1.3 | `expo install --fix` |
| `expo-router` | ~58.0.23 | ~58.1.0 | `expo install --fix` (minor) |
| `@expo/ui` | ~58.0.20 | ~58.1.2 | `expo install --fix` (minor) |
| `react-native` | 0.88.0 | 0.88.2 | `expo install --fix` |
| `react-native-screens` | ~4.30.0 | ~4.31.0 | `expo install --fix` (minor) |
| `react-native-safe-area-context` | ~5.10.1 | ~5.11.1 | `expo install --fix` (minor) |
| `expo-constants` | ~58.0.12 | ~58.0.16 | `expo install --fix` |
| `expo-crypto` | ~58.0.7 | ~58.0.9 | `expo install --fix` |
| `expo-font` | ~58.0.8 | ~58.0.12 | `expo install --fix` |
| `expo-linking` | ~58.0.13 | ~58.0.17 | `expo install --fix` |
| `expo-splash-screen` | ~58.0.10 | ~58.0.15 | `expo install --fix` |
| `expo-sqlite` | ~58.0.13 | ~58.0.19 | `expo install --fix` |
| `expo-status-bar` | ~58.0.3 | ~58.0.6 | `expo install --fix` |
| `expo-system-ui` | ~58.0.6 | ~58.0.7 | `expo install --fix` |
| `@expo/metro-runtime` (dev) | ~58.0.14 | ~58.0.19 | `expo install --fix` |
| `jest-expo` (dev) | ~58.0.11 | ~58.0.16 | `expo install --fix` |
| `@react-native/jest-preset` (dev) | ^0.88.0 | ^0.88.2 | by hand: `jest-expo 58.0.16` peers on `^0.88.1`; matches RN 0.88.2 |
| `babel-preset-expo` (dev) | ~58.0.0 (58.0.17) | ~58.0.30 | by hand: `expo 58.1.3` depends on `~58.0.30`; the old pin installed a second copy |
| `@babel/core` (dev) | ^7.29.7 | ^7.29.19 | patch on the 7 line |
| `@types/react` (dev) | ~19.3.0 | ~19.3.3 | 19.3.4 is age-gated (published 2026-12-14 16:42 UTC) |
| `@types/react-test-renderer` (dev) | ^19.1.0 | ^19.3.1 | types only |
| `oxlint` (dev) | 1.88.0 | 1.97.0 | 1.98.0 age-gated |
| `oxfmt` (dev) | 0.54.0 | 0.82.0 | 0.83.0 age-gated |
| `agent-device` (dev) | 0.21.28 | 0.22.4 | CLI breaking changes, see guide |
| `lucide-react-native` | 1.50.0 | 1.91.0 | glyph diff clean |

Transitive, for the record: `expo-modules-core 58.0.22 -> 58.2.2`, `@expo/cli 58.1.11 ->
58.1.25`, `expo-modules-autolinking 58.1.0`.

Top-up of 2026-12-21 (Prompt 2, before the device test so that one test covers everything).
"Before" is the state of 2026-12-14 in the table above:

| Package | Before | After | How |
|---|---|---|---|
| `expo` | ~58.1.3 | ~58.1.4 | `expo install --fix`; published 2026-12-16 19:39 UTC |
| `@expo/ui` | ~58.1.2 | ~58.2.0 | `expo install --fix` (minor: two additive props); 2026-12-16 19:37 UTC |
| `expo-router` | ~58.1.0 | ~58.1.1 | `expo install --fix` (dependency-only release); 2026-12-16 19:40 UTC |
| `react-native-worklets` | 0.13.0 | 0.13.3 | `expo install --fix`, **native**; 2026-12-15 17:44 UTC |
| `jest-expo` (dev) | ~58.0.16 | ~58.0.17 | `expo install --fix`; 2026-12-16 19:34 UTC |
| `babel-preset-expo` (dev) | ~58.0.30 | ~58.0.31 | by hand, same reason as on 2026-12-14: `expo 58.1.4` depends on `~58.0.31` and the old pin installed a second copy; 2026-12-16 19:37 UTC |

Transitive with the top-up: `expo-modules-core 58.2.2 -> 58.2.3`, `@expo/cli 58.1.25 -> 58.1.26`,
`@expo/metro-config 58.0.27 -> 58.0.28`, `@expo/router-server 58.0.27 -> 58.0.28`,
`expo-server 58.1.1 -> 58.1.2`, `noxcturnal 0.2.2 -> 0.2.3` (Expo's native transform runtime
inside `@expo/metro-config`, repo `expo/noxcturnal`). Every version is older than 24 h; the age
gate is untouched. Everything else stays as pinned above (Reanimated 4.7.1 peers on Worklets
`0.13.x`).

Skipped, with reason:

| Package | Available | Why not |
|---|---|---|
| Expo SDK 59 / `react-native` 0.89 | `expo@next` 59.0.1 | Scoping decision: beta, 5 days old, mid store launch. Follow-up F1 |
| `react-native-reanimated` | 4.8.1 | Expo 58.1.3 pins 4.7.1 (`bundledNativeModules.json`); 4.8.1 is SDK 59's version |
| `react-native-worklets` | 0.14.1 | Pinned 0.13.0 by Expo 58.1; must move together with Reanimated |
| `react-native-gesture-handler` | 3.5.1 | Expo 58.1 pins ~3.3.0; 3.5 is SDK 59's version; the scrubber pan depends on it |
| `react-native-svg` | 15.16.2 | Expo 58.1 pins 15.16.0 exactly; native module |
| `react`, `react-test-renderer` | 19.3.1 | Expo 58.1 pins 19.3.0 exactly; the renderer inside RN 0.88.2 is built for it |
| `@react-native/jest-preset` | 0.89.0 | Must match the RN minor |
| `@babel/core` | 8.1.7 | Major; `babel-preset-expo` 58 is a Babel 7 preset |
| `typescript` | 7.1 RC | Release candidate; 7.0.2 is current stable |
| `i18next` | 27.2.12 | Open question Q3 |
| `oxlint` / `oxfmt` | 1.98.0 / 0.83.0 | Age gate, Q2 |
| `yarn dedupe` | 130 transitive entries could be deduped | Not asked for and it would move ~130 transitive versions (Babel inside Metro/Jest among them) in the same change; keep this diff reviewable |
| `@shopify/react-native-skia`, `jest`, `@types/jest`, `expo-localization`, `@expo/material-symbols`, `intl-pluralrules` | — | Already the newest / the Expo-pinned version |

Package guides used and updated (all date-stamped 2026-12-14):
`docs/external-package-guides/expo.md`, `expo-router.md`, `expo-ui.md`, `react-native.md`,
`oxlint.md`, `oxfmt.md`, `agent-device.md`, `lucide-react-native.md`.

## UX/UI Considerations

No intended UI change. What the changelogs say will look or behave differently:

| Area | Change | Platform | Source |
|---|---|---|---|
| History preview sheet, dev Demo sheet | Open at content height instead of the partially expanded detent (`AppSheet` passes no `snapPoints`) | Android | `@expo/ui` 58.1.0 #54486 |
| Settings pickers (Draw / Scoring / Warnings) | Selected option has a check icon and a highlighted container in the menu | Android | `@expo/ui` 58.0.30 #54068 |
| Settings rows | `Spacer` minimum length and `Column`-in-`Row` width fixes; default `Row`/`Column` spacing 0 (Soli always passes `spacing`) | iOS | `@expo/ui` 58.0.23 / 58.0.27 |
| Drawer + header glyphs | Vector drawables are inflated by Compose | Android | `@expo/ui` 58.0.30 #52899 |
| Deep links | `#fragment` survives into the route (all `yarn deeplink` URLs carry `#retry-<nonce>`) | both | `expo-router` 58.0.35 #54880 |
| Back after a deep link into a drawer route | Drawer `history` lists the route Back goes to | Android | `expo-router` 58.0.26 #52049 |
| Text | Pixel-grid rounding keeps measured text size; Android 15+ last-line and decoration fixes | both | RN 0.88.1 / 0.88.2 |
| iOS binary | RN compiled with `-O2` instead of `-Os` in Release | iOS | RN 0.88.1 |

## Components

None created. `components/AppSheet.tsx` gained a comment (why no `snapPoints`, and the 58.1.0
Android change); `app/(tabs)/settings.tsx` and `components/settings/PickerPreference.tsx` had
their "re-checked on @expo/ui 58.0.20" notes re-verified against the 58.1.2 sources and
re-stamped.

## How to fetch data, how to cache

Not applicable.

## Related tasks

- `docs/product/expo-rn-sdk-58-upgrade/upgrade-to-expo-sdk-58-and-react-native-0-88.md` (the
  October SDK 58 upgrade; comparison numbers for the device test).
- `docs/product/next-steps-after-sdk-58/next-steps-after-sdk-58.md` (backlog; oxlint / agent-device
  bumps of 2026-10-18; Android gfxinfo + PSS baselines of the React Compiler experiment).
- `docs/product/store-launch/` (why risk is kept low right now).

## Simplification ideas

| # | Idea | Trade-off | Recommendation |
|---|---|---|---|
| S1 | Give the three settings pickers `accessibilityLabel` (universal `Picker` prop since `@expo/ui` 58.0.28). Replaces the skill's "Spinner, no label — tap its rect" recipe with a label selector and names the control for TalkBack. | Three one-line props, but the a11y matrix in the skill must be re-verified on the phone. | Do it in the next UI round, not in a dependency bump. |
| S2 | After the device check confirms Q4, delete the two "detent fold" layout notes in the Demo sheet and the matching troubleshooting sentence in the skill. | Doc-only. | Yes, once confirmed. |
| S3 | Retry Expo UI `Button` inside the sheets (`AppButton` exists because nested Hosts lost Android taps; 58.0.24 fixed "control inside a Pressable loses taps" and RNHostView taps). | Needs device time; `AppButton` works. | Low priority. |

Nothing was removed in this run: no changelog entry made an existing Soli workaround obsolete
in a way that can be confirmed without a device.

## Steps to implement

| # | Step | Status |
|---|---|---|
| 1 | Baseline gates on HEAD 6866bcd0 | DONE 22:24 UTC: typecheck, lint, lint:strict, jest (51/606) green; format:check red on 23 files (pre-existing); expo-doctor 19/20 (version mismatches only) |
| 2 | Age-gate check for every target version | DONE 22:25 UTC: `oxlint 1.98.0` / `oxfmt 0.83.0` (published 2026-12-14 12:26 / 12:31 UTC) and `@types/react 19.3.4` (16:42 UTC) are gated -> newest eligible 1.97.0 / 0.82.0 / 19.3.3. Everything else is older than 24 h |
| 3 | `npx expo install --fix` (SDK 58.1 line) | DONE 22:27 UTC: 15 packages; `expo install --check` clean |
| 4 | Changelog review: expo-router 58.1, @expo/ui 58.1, RN 0.88.1-0.88.2, screens 4.31, safe-area-context 5.11 | DONE 22:38 UTC: no API break for Soli; behaviour changes listed in "UX/UI Considerations" |
| 5 | oxlint + oxfmt bump, reformat, lint findings | DONE 22:36 UTC: 1.97.0 / 0.82.0; 23 files reformatted; 5 new warnings -> rule off with comment |
| 6 | agent-device 0.22.4 + skill / guide update | DONE 22:42 UTC (docs from release notes + local `help`; device re-verification is part of the test plan) |
| 7 | lucide-react-native 1.91.0 + glyph diff | DONE 22:30 UTC: no visible change |
| 8 | Other non-Expo-managed deps (judgement) | DONE 22:34 UTC: jest-preset, babel-preset-expo, @babel/core, @types/react, @types/react-test-renderer taken; i18next bumped, then reverted to 27.2.4 (Q3) |
| 9 | Gates: typecheck, lint, lint:strict, jest, format:check, expo-doctor, expo install --check, JS bundle export | DONE 22:41 UTC: all green (lint:strict + format:check re-run 22:44 after the doc edits) ("Testing") |
| 10 | Package guides + inline comments | DONE 22:44 UTC |
| 11 | Device test plan for the testing agent | DONE (written); the test itself is OPEN |
| 12 | SDK 59 follow-up note | DONE (F1; highlights in `expo.md`) |
| 13 | Device test on Android phone + iOS simulator | DONE 2026-12-21 23:55 UTC ("Device test attempt 2"): Android T1-T15 and iOS T1-T7, T9, T12-T15 pass; findings I8-I11 are not caused by the upgrades. (Attempt 1 of 2026-12-14 was stopped before any test, I5 / I6) |
| 14 | After the device test: update skill recipes that changed, Q4 comments, this plan's Testing section | DONE 2026-12-21 23:58 UTC: skill (header New Game + FluidVoice bubble, switches, pickers, History / Demo sheet handles, `scroll` and `uiautomator` caveats, `swipe` arguments, near-win caveat, iOS memory method), `agent-device.md`, the two Demo sheet comments in `app/(tabs)/index.tsx` |
| 18 | Control builds for I8 (Android): `@expo/ui` Host style patch, `@expo/ui` 58.1.2, `@expo/ui` 58.0.20, all dependency versions of the last commit | DONE 2026-12-21 23:50 UTC: the sheet content is missing from the accessibility tree in all four, so the upgrades are not the cause; tree restored byte-identical and the final build re-installed |
| 15 | Top-up 2026-12-21: changelog skim (expo 58.1.4, @expo/ui 58.2.0, expo-router 58.1.1, Worklets 0.13.3, jest-expo 58.0.17, babel-preset-expo 58.0.31, expo-modules-core 58.2.3) | DONE 22:06 UTC: no API change for Soli; two things to watch on a device ("Top-up 2026-12-21" in "Testing") |
| 16 | Top-up 2026-12-21: install the five packages + `babel-preset-expo`, gates | DONE 22:06 UTC: typecheck, lint, lint:strict, format:check, jest 51/606 green; expo-doctor 20/20; `expo install --check` clean; `yarn install --immutable` passes |
| 17 | Top-up 2026-12-21: version table, guides (`expo.md`, `expo-ui.md`, `expo-router.md`, `react-native-reanimated.md`), re-stamp of the two "re-checked on @expo/ui" code comments (re-verified against the 58.2.0 sources) | DONE 22:10 UTC |

## Plan: Files to modify

- `package.json`, `yarn.lock`
- Reformat: whatever `yarn format` touches in `app components modules src scripts test`
- `.oxlintrc.json` (only if a new rule needs a decision)
- `.agents/skills/soli-testing/SKILL.md` (agent-device version / changed commands)
- `docs/external-package-guides/`: `agent-device.md`, `lucide-react-native.md`, `oxlint.md`,
  `oxfmt.md`, `expo.md`, `expo-ui.md`, `expo-router.md`, `react-native.md` (as far as content changed)
- This plan

## Files actually modified

Dependencies and config:

- `package.json`, `yarn.lock`
- `.oxlintrc.json` (`import/no-named-as-default-member` off, with the reason)

Comments only (no behaviour change):

- `components/AppSheet.tsx`, `app/(tabs)/settings.tsx`, `components/settings/PickerPreference.tsx`

Reformat only (`yarn format`, 23 files, +281 / -140 lines, whitespace and line breaks):

- `scripts/asc-api.js`, `scripts/build-install-ios.js`, `scripts/deeplink.js`
- `src/animation/celebrationModes.ts`, `src/features/klondike/celebrationPreviewStats.ts`,
  `src/features/klondike/components/cards/utils.ts`,
  `src/features/klondike/hooks/useCelebrationController.ts`,
  `src/features/klondike/hooks/useHint.ts`,
  `src/features/klondike/hooks/useKlondikeHistoryEntry.ts`, `src/solitaire/scoring.ts`
- `test/unit/features/klondike/`: `celebrationPreviewStats.test.ts`, `demoLinkParsing.test.ts`,
  `hintWarnings.test.tsx`, `historyEntryBoardRow.test.tsx`, `pendingDealRequestStore.test.ts`,
  `statisticsHudBadge.test.ts`, `undoHint.test.ts`
- `test/unit/solitaire/`: `dealShareLink.test.ts`, `demoReplay.vegas.test.ts`,
  `klondike.scoring.test.ts`, `klondike.vegasRules.test.ts`, `scoring.test.ts`
- `test/unit/state/settingsScoring.test.ts`

Docs:

- `.agents/skills/soli-testing/SKILL.md`
- `docs/external-package-guides/`: `agent-device.md`, `expo.md`, `expo-router.md`, `expo-ui.md`,
  `lucide-react-native.md`, `oxfmt.md`, `oxlint.md`, `react-native.md`
- `docs/product/dependency-upgrades-2026-12/dependency-upgrades-2026-12.md` (new)

Top-up + device test (2026-12-21/22): `package.json`, `yarn.lock` (the six versions above);
`app/(tabs)/settings.tsx`, `components/settings/PickerPreference.tsx` (comment re-stamp);
`app/(tabs)/index.tsx` (two Demo sheet comments reworded); `.agents/skills/soli-testing/SKILL.md`;
`docs/external-package-guides/{expo,expo-router,expo-ui,react-native-reanimated,agent-device}.md`;
this plan. Regenerated, gitignored: `android/`, `ios/`.

NOT from this run (another session, see "Identified issues"): `app.json`,
`docs/external-package-guides/expo-splash-screen.md`.

## Intermediary learnings

- 22:24 UTC: `ios/` and `android/` are gitignored and regenerated by prebuild (`yarn ios` /
  `yarn release`), so a dependency bump needs no hand edits in native projects. The testing
  agent must delete `ios/` for a clean iOS build (native deps changed) and use the UTF-8 locale
  for `pod install` (skill, troubleshooting).
- 22:24 UTC: `yarn format:check` was already red on 23 files before any bump. oxfmt 0.54.0 and
  0.82.0 flag the identical 23 files, so the reformat diff is drift from commits made without
  `yarn format`, not churn from the new formatter.
- 22:27 UTC: `expo install --fix` does not touch `babel-preset-expo` or
  `@react-native/jest-preset`; both needed a manual bump (duplicate copy / unmet peer).
- 22:34 UTC: **expo 58.1 switched oxlint's `import` plugin on.** After the bump `yarn lint`
  showed 5 `import/no-named-as-default-member` warnings (`i18next.init` / `.t` /
  `.changeLanguage`) and `lint:strict` failed. Neither oxlint nor i18next caused it: oxlint
  1.88.0 reports the same 5 on the new tree, and i18next 27.2.4 triggers them as much as
  27.2.12. Cause: `tsconfig.json` extends `expo/tsconfig.base`; up to expo 58.0.x that path was
  missing from the package's `exports` map, oxlint's resolver could not load the extended
  config and silently resolved no imports — every cross-module import rule was a no-op.
  `expo 58.1.3` lists `"./tsconfig.base"` in `exports`. Reproduced in a scratch project: a
  tsconfig whose `extends` does not resolve yields zero import findings and no error. The rule
  is now `off` with a comment (the default-instance calls are i18next's documented idiom, and
  `src/i18n` exports its own `t`). No other import rule fired, which is a mildly good sign for
  the codebase.
- 22:30 UTC: lucide `Undo2` path data changed textually but not geometrically (the repeated
  `a` arc command letter is omitted); the other four glyphs are byte-identical. Recipe for the
  next bump is in `lucide-react-native.md`.
- 22:38 UTC: Reanimated 4.8.1 / Worklets 0.14.1 / Gesture Handler 3.5.1 are precisely the
  SDK 59 template's versions — confirms that "npm latest" for those is not an SDK 58 version.
- 22:56 UTC (testing agent): the phone's `ch.karimattia.soli` is the **Play-delivered** 1.2.1 (18)
  (`installerPackageName=com.android.vending`, first install 2026-12-14 20:31 UTC, signer SHA-256
  `ee6ce3da…1007` = Play App Signing). Local release APKs are signed with the upload key
  (`c085a1bc…3646`), so `yarn release` cannot install over it. The 22:30 UTC build of the other
  session went on the phone as `ch.karimattia.soli.splashtest` for that reason. Check
  `adb shell dumpsys package ch.karimattia.soli | grep installerPackageName` before planning an
  Android device test.
- 22:58 UTC (testing agent): the 22:55 preflight (`pgrep` for Gradle/xcodebuild, both lock files,
  `yarn ad session list`) was clean and a foreign build still started three minutes later. A
  preflight is a snapshot, not a lock: `git status` right before the build would have shown the
  other session's new files (`scripts/dev-variant.init.gradle`, modified `scripts/lib/build-tools.js`).
- 22:58 UTC (testing agent): `yarn release`'s preflight kills a foreign `./gradlew` that was
  started by hand (no `/tmp/soli-build.lock` held) without asking; the build log lists the pids
  under "Killed competing build process".
- 22:58 UTC (testing agent): `scripts/android-ready.sh` overwrites `/tmp/android-device.lock` when
  the existing lock starts with `soli:` — two Soli sessions do not exclude each other through it
  (the lock only keeps the invent repo out).
- 22:38 UTC: no SDK 59 beta post exists on expo.dev/changelog yet; what is known comes from
  `expo-template-default@next` and the RN 0.89 changelog (`expo.md`).

- 2026-12-21 (device test): a clean Android build after the top-up took 6 m 41 s instead of the
  12 m 42 s reference: 169 of 615 tasks came from the Gradle build cache. With the last
  commit's versions (nothing cached for RN 0.88.0 any more) it was 10 m 54 s.
- 2026-12-21: the clean iOS build took 19 m 41 s, about 10 of them in `pod install` (new
  prebuilt RN / Hermes artifacts for 0.88.2). Plan for 20 minutes after an RN patch bump.
- 2026-12-21: `uiautomator dump` is killed while agent-device's snapshot helper is running;
  `am force-stop com.callstack.agentdevice.snapshothelper` first. It is the independent check
  for "is this really missing from the accessibility tree or is it the tool".
- 2026-12-21: `yarn ad scroll down` opens the Android notification shade on the phone; use
  `adb shell input swipe`. `swipe` takes four arguments in 0.22 (no duration).
- 2026-12-21: Settings switches without a description are now pressable by label on Android
  (`[group] "Auto Up" [checked]`); picker menu items are `[radiobutton]` nodes.
- 2026-12-21: `ps` RSS says nothing about Soli on the iOS 27.2 simulator runtime (I11); use
  `vmmap --summary <pid>` "Physical footprint".
- 2026-12-21: swapping one package back for a compare build is cheap on Android (2.5-3 min
  incremental); swapping the whole dependency set needs a regenerated `android/` and a clean
  build. Keep byte copies of `package.json` / `yarn.lock` and diff them after restoring.
- 2026-12-21: an old "before" artifact can mislead: the 2026-10-18 History sheet snapshot made
  I8 look like a regression of this upgrade until the control build with the last commit's
  versions showed the same gap.

## Identified issues

| # | Issue | Status |
|---|---|---|
| I1 | A second session edited `app.json` (22:29 UTC: `expo-splash-screen` plugin gets `android: { imageWidth: 270 }`) and created `docs/external-package-guides/expo-splash-screen.md` while this run was in progress. Its guide is stamped "expo-splash-screen 58.0.15", so it already saw the upgraded `node_modules`. Not touched by this run. Consequences: (a) the working tree mixes two pieces of work; (b) if that session builds, it builds WITH these upgrades; (c) two sessions must not build or drive a device at the same time (AGENTS.md). | OPEN — orchestrator / Karim to coordinate |
| I2 | agent-device version split with the invent repo on a shared daemon (Q1). | OPEN — decision |
| I3 | `oxlint 1.98.0` / `oxfmt 0.83.0` not installable today (age gate). | Accepted (Q2) |
| I5 | **Two sessions in one working tree at the same time.** While the testing agent ran (22:55-23:01 UTC), the session behind `docs/product/android-dev-variant/android-dev-variant.md` edited `scripts/lib/build-tools.js`, `scripts/build-install-android.js`, `scripts/deeplink.js` (22:58:10-22:58:22 UTC), added `scripts/dev-variant.init.gradle` + `scripts/dev-variant-res/`, edited the testing skill (22:59:32 UTC), ran `scripts/android-ready.sh` (22:58:11 UTC) and started a Gradle client (22:58:23 UTC). The testing agent's `yarn release` preflight killed that client (pids 84957, 84977, 84978) two seconds later. Its own build then ran with the other session's half-finished scripts (it passed `dev-variant.init.gradle`), so it was stopped after 1 m 30 s (114 Gradle tasks). | OPEN — Karim / orchestrators: one session at a time for builds and for the phone |
| I6 | The store app on the phone blocks local Android installs (signature, see learnings). The android-dev-variant work (`ch.karimattia.soli.dev` next to the store app) is the fix in progress; this plan's Android device test depends on it. `yarn deeplink` in the working tree already targets `ch.karimattia.soli.dev`, which is not installed yet (`Activity class {ch.karimattia.soli.dev/ch.karimattia.soli.MainActivity} does not exist`). | OPEN — wait for the dev variant |
| I7 | Side effects of attempt 1: `android/` was deleted and regenerated (`yarn prebuild:android`, 22:58:24 UTC, signing config repaired, no `applicationIdSuffix`), and `node_modules/{react-native-worklets,react-native-reanimated,expo-modules-core}/android/{.cxx,build}` were deleted. The warm native build of 22:30 UTC is gone: the next Android build is cold (about 13 min). | Accepted — tell the other session |
| I4 | agent-device 0.22 recipes in the skill (`open` snapshot, `close`, scrubber pan numbers, iOS press hit-testing) are updated from release notes and `help` only. | CLOSED 2026-12-21: verified on both platforms; corrections are in the skill (step 14) |
| I8 | **Android: the React Native content of the Expo UI bottom sheets (History sheet: title, board preview, Retry, Share; Demo sheet: all buttons) is missing from the accessibility tree.** Only "Close sheet" and "Drag handle" are exposed; the Compose `AndroidView` holder that hosts the RN content is a leaf. Confirmed with the platform's own `uiautomator dump`, not only agent-device. Touch works. Consequence: TalkBack users cannot reach Retry / Share, and label selectors cannot press them. iOS is fine. | CLOSED 2026-12-22 as a **test artifact, not an app bug** (`docs/product/android-sheet-accessibility/android-sheet-accessibility.md`): the content is in the tree; the phone has had an enabled accessibility service since 2026-11-25 (FluidVoice), Compose then flags the sheet's `AndroidView` holder "not visible to user", and `uiautomator dump` / agent-device drop it with its subtree. A sheet opened while that service is suspended is listed in full. A real TalkBack listen is still open (F1 there). Earlier note: not from the upgrades, same result with the last commit's dependency versions (E4) |
| I9 | **Unintended microphone recording on the phone.** `press 'label="Start a new game"'` taps the centre of the header New Game button (888, 211); Karim's FluidVoice dictation bubble floats over exactly that spot. The tap started a FluidVoice recording (23:17:59 -> 23:18:13 local, about 14 s; stopped by the next tap, which its overlay swallowed). Nothing else was touched; the bubble is idle. | Reported; the skill now warns and gives a tap position on the free part of the button (800, 210) |
| I10 | A second COLD `yarn nearwin` on top of a saved near-win game shows a stale win on both platforms: the saved game hydrates first, Auto Up plays its last move (a Solved row is recorded, a celebration starts), then the fixture loads underneath. Seen only with the dev fixture; whether a real shared-deal link can trigger it was not checked. Not checked against the old build. | OPEN, low priority -> F10; skill has the workaround (`--warm` or `?reset=game` first) |
| I11 | The iOS resident-RAM reference (284-311 MiB, flag > ~340) cannot be applied any more: under the iOS 27.2 simulator runtime every process carries about 430-480 MiB of resident shared framework text (Apple's Settings app: 482.5 MiB RSS). Soli's RSS was 438.6 MiB settled and 595.2 MiB after 20 games; its own physical footprint 91.0 MiB and 270.3 MiB. The +157 MiB resident over 20 games lies between the two older 20-game runs (+87 on 58.0.12, +193 on SDK 57) and matches Android (+177 MiB PSS, inside its band), but there is no same-runtime reference build. | OPEN — new baseline recorded (footprint), no control build made -> F11 |
| I12 | The Android Demo sheet content is wider than the screen: of each row only the middle button is visible, the title and section headers are off-screen. Same on 2026-10-18, so not from the upgrades; dev-only UI. | FIXED 2026-12-22 (`docs/product/android-sheet-accessibility/android-sheet-accessibility.md`): the Demo sheet content sets its width, all buttons are on screen. The same overflow existed on iOS (T8 was Android-only) and is fixed with it |

## Testing

Cheap gates, 2026-12-14 22:41 UTC, on the final source tree (only docs changed afterwards):

| Gate | Baseline (HEAD) | After |
|---|---|---|
| `yarn typecheck` | pass | pass |
| `yarn lint` | pass, 0 warnings | pass, 0 warnings |
| `yarn lint:strict` | pass | pass |
| `yarn format:check` | FAIL (23 files) | pass |
| `yarn jest` | 51 suites / 606 tests | 51 suites / 606 tests |
| `npx expo-doctor` | 19/20 (version mismatches) | 20/20 |
| `npx expo install --check` | 16 packages out of date | up to date |
| `yarn install --immutable` | — | pass |
| `expo export:embed` (release JS, unminified) android / ios | not run | both exit 0 (16.6 MB / 16.5 MB) |
| `npx expo config --type prebuild` | not run | exit 0 |

Not tested: anything native. No prebuild, no pod install, no Gradle, no device.

### Top-up 2026-12-21 (22:02-22:06 UTC)

Gates on the tree with `expo 58.1.4`, `@expo/ui 58.2.0`, `expo-router 58.1.1`,
`react-native-worklets 0.13.3`, `jest-expo 58.0.17`, `babel-preset-expo 58.0.31`:
`yarn typecheck` pass · `yarn lint` pass, 0 warnings · `yarn lint:strict` pass ·
`yarn format:check` pass (186 files) · `yarn jest` 51 suites / 606 tests ·
`npx expo-doctor` 20/20 · `npx expo install --check` "Dependencies are up to date" ·
`yarn install --immutable` pass. Nothing had to be reverted.

Changelog skim, what can reach Soli:

| Package | Change | Reaches Soli? |
|---|---|---|
| `@expo/ui` 58.2.0 | Minor because of iOS `scrollTargetBehavior` `limitBehavior` and Android `RichTooltip` `caretShape`; patch entries: Compose `Image` decode/dedupe, `AnimatedVisibility` specs, iOS `TabView`/`MenuView` asset names, Compose `BackHandler` | No — none of these components is used. Sources re-checked: `FieldGroup` padding, `Picker` without `modifiers`, `BottomSheet` detent logic unchanged |
| `expo-modules-core` 58.2.3 (transitive) | iOS: `Pressable` around a SwiftUI `Host` fires alone (#55490) and fires when the tapped content handles no touch (#55554); SwiftUI control in a sheet vs. `ScrollView` drag (#55367) | **Yes, iOS**: hamburger (`HeaderButton` around `NativeIcon`) and drawer rows are pressables around a `Host`. Watch in T4/T5 |
| `react-native-worklets` 0.13.3 | About 50 cherry-picks: runtime identity, UI scheduler order, **Android frame queue runs only while the host is resumed**, Bundle Mode / Oxc plugin / CI | **Yes, native**: every Reanimated animation. Watch card flights, scrubber and celebration, and Android animations after a background -> foreground round trip (T11) |
| `expo-router` 58.1.1 | `expo-server` bump only | No |
| `expo` 58.1.4 | Moves the Worklets pin to 0.13.3; web entry fix | Only through Worklets |
| `jest-expo` 58.0.17, `babel-preset-expo` 58.0.31, `@expo/metro-config` 58.0.28 | chalk-less Jest config load; Flow files parsed with `flow-parser`; `noxcturnal` 0.2.3 | Tooling only; jest and the release bundle are the check |

### Device test attempt 1 (testing sub-agent, 2026-12-14 22:55-23:02 UTC): stopped, nothing tested

No item of the device test plan ran. No pass/fail and no number exists for either platform.

| Time (UTC) | What happened |
|---|---|
| 22:55 | Preflight clean: no Gradle/xcodebuild process, no `/tmp/soli-build.lock`, no `/tmp/android-device.lock`, no agent-device session; `yarn ad daemon stop` done once; `android/app/build.gradle` had no `applicationIdSuffix` |
| 22:56 | Phone check: store app from Play, different signer than local builds (learnings). Decision: build the APK anyway (proves the native compile), do not uninstall the store app, ask Karim |
| 22:57 | Device lock taken, `android-ready.sh --keep-awake`, `android/` + stale `.cxx`/`build` dirs deleted, `yarn prebuild:android` (exit 0, about 30 s), `yarn release` started 22:58:25 |
| 22:58 | `yarn release` preflight killed a foreign Gradle client; `yarn scrubtest` failed with `ch.karimattia.soli.dev ... does not exist` — both traced to the android-dev-variant session (I5, I6) |
| 22:59 | Own build stopped (client processes only; Gradle daemons left alone), build lock gone |
| 23:00 | Phone restored: per-app language of the store app back to system default, screen-off timeout 60000 ms. `/tmp/android-device.lock` was removed by mistake although the other session had rewritten it at 22:58:11; put back with the original content and mtime within 30 s |

State left behind: store app untouched (versionCode 18, `lastUpdateTime` 2026-12-14 21:07:37 UTC,
installer Play); no `ch.karimattia.soli.dev` on the phone; `android/` freshly prebuilt and cold
(I7); `ios/` untouched (still the pre-upgrade pods — the clean iOS regeneration is still to do);
no agent-device session; nothing staged or committed. Log: `.test-artifacts/dependency-upgrades-2026-12/android-build.log`,
`.test-artifacts/builds/20261214-235829.log`.

The iOS simulator pass was not started either: an `xcodebuild` next to the other session's Gradle
build is the two-builds-at-once case, and the preflight of whichever build starts second kills
the first.

### Device test attempt 2 (2026-12-21 22:04 UTC onwards, after the top-up)

Tested tree: the December upgrades plus the top-up (`expo 58.1.4`, `@expo/ui 58.2.0`,
`expo-router 58.1.1`, Worklets 0.13.3). Android = dev variant `ch.karimattia.soli.dev` on the
phone (A065, Android 16); the store app was not opened, changed or sent a link. Artifacts
(gitignored): `.test-artifacts/dependency-upgrades-2026-12/attempt2/`.

Preflight 22:04 UTC: no Gradle/xcodebuild process, no lock files, no agent-device session,
`yarn ad daemon stop` once. Before every build: process list and build lock re-checked, nothing
foreign found, no "Killed competing build process" line in any build log.

#### Android builds

| Build | Result |
|---|---|
| Clean regeneration: `android/` and `node_modules/react-native-reanimated/android/{.cxx,build}` deleted (Worklets and expo-modules-core were fresh installs), `yarn prebuild:android` 2.4 s, `yarn release` | **6 m 41 s** total, Gradle `BUILD SUCCESSFUL in 6m 33s`, 615 tasks: 422 executed, 169 from the Gradle build cache, 24 up-to-date (reference clean build 12 m 42 s; the build cache explains the difference). Worklets and Reanimated CMake tasks ran |
| APK | 56,286,761 bytes = 56.29 MB (dev build of 2026-12-15 on `expo 58.1.3`: 56,233,157 bytes; +54 kB) |
| R8 warnings | none in the Gradle log (the three known `ExpoModulesV2 … Enumerable` lines are not printed any more) |
| Install | `versionCode 18`, `versionName 1.2.1`; store app unchanged (`lastUpdateTime 2026-12-14 22:07:37`, installer Play, last used 2026-12-15) |

#### Android results (T1-T15)

| # | Result | What was seen |
|---|---|---|
| T1 Cold start | PASS | 5 cold starts `am start -W`: 565 / 588 / 646 / 610 / 645 ms (median 610; reference 603). Splash: green `#416F57` background, logo centred, about a quarter of the screen width (`imageWidth` 270), cross-fades into the board, no white flash, no stuck splash (`android/t1-splash-sheet.png`) |
| T2 Board | PASS | Stock draw, tap-to-move to the foundation, undo; ranks/suits crisp, `MOVES` / `TIME` badges not truncated (`android/t2-board-after-draw.png`). The move counter keeps its value on undo (by design, `klondike.ts`) |
| T3 Glyphs | PASS | Recycle arrow, Hint bulb, Undo arrow (`android/t3-recycle-hint-crop.png`), Vegas ⊘ and dock New Game shuffle (`android/t3-vegas-crop.png`): expected lucide shapes and weights. No pixel reference was compared |
| T4 Header | PASS | Hamburger 126x126 px, tonal New Game button 303x105 px with contentDescription `Start a new game`; opens "Start a new game?". See I9 for the overlay that covers the button on this phone |
| T5 Drawer | PASS | Five rows, glyphs aligned, active tint on Play; Hello / History / Settings reached through it (`android/t5-drawer-small.png`) |
| T6 Settings | PASS | Scoring picker menu shows the selected option with check + highlight (changed as documented, `android/t6-picker-menu-crop.png`); selecting "Standard" updated the field at once and survived leaving and re-entering Settings; Auto Up switch toggled both ways; `?set=scoring:vegas,vegasTotal:on` shows "Keep Vegas total" + "Reset Vegas total" -> confirm dialog -> Reset |
| T7 History + sheet | PASS for behaviour, **finding I8** | List scrolls; sheet opens from a FlatList row **at content height with Retry / Share visible without dragging** (changed as documented, `android/t7-history-sheet.png`); system Back, scrim tap and swipe-down each dismiss; header intact afterwards; Retry -> "Retry this deal?" -> Retry lands on Play with a fresh deal. But the sheet's content is missing from the accessibility tree (I8) |
| T8 Demo sheet | Answer to Q4: **no** | The sheet is taller now (the Testing row is fully visible; it was cut on 2026-10-18), but "Undo hint" is still not visible: the sheet content is wider than the screen and only the middle button of each row is on screen. Same horizontal overflow as on 2026-10-18 (`android/t8-demo-now-vs-2026-10-18.png`), so not from these upgrades. The two "detent fold" comments describe a mechanism that is gone; the row is still out of reach |
| T9 Deep links | PASS (one caveat, I10) | `yarn scrubtest` 2x cold + 4x warm (two of them after a move: back to 80 moves / stock 10), `yarn nearwin` 3x cold + 3x warm, `yarn celebration 36` 2x warm + 2x cold, `yarn seedhistory` / `clear` warm and cold (log lines `Inserted 8` / `Cleared` each time), `soli:///settings` 3x cold + 2x warm, shared deal `soli://soli/deal/<id>?draw=3` 2x warm + 2x cold and the https form through `yarn deeplink` 2x warm + 2x cold (prompt "Play shared deal?", Cancel keeps the game, Play deals Draw 3 / stock 21). Every `#retry-<nonce>` URL was processed, also the second identical one |
| T10 Back after deep link | PASS | Cold `soli:///settings` -> Back -> Play -> Back -> launcher |
| T11 Language remount | PASS | App to background, per-app language `de`, back: same pid, same game (1 move), German texts; drawer -> Verlauf -> row -> sheet -> "Nochmals spielen" -> confirm -> Play with 0 moves; stock tap works afterwards (`android/t11-german-pair.png`) |
| T12 Scrubber | PASS | Undo centre 801 2150; from 40/80: `-339` -> 20, `-696` -> 0, `gesture pan 700 2150 275 0 1500` -> 80, all exact under agent-device 0.22.4 |
| T13 Hint | PASS | Amber ring on the recycle slot; `[solver] source=hint status=solved ms=0.5`; `libsoli_solver_ffi.so` loaded from the R8 APK |
| T14 Celebration | PASS | `yarn celebration 36` overlay + tap dismiss; real win through `yarn nearwin --warm` + one tap: `hasWon`, celebration, tap -> "Nice win!" dialog |
| T15 Playlist + RAM | PASS | Table below |

Android numbers (playlist started with `yarn deeplink 'soli:///?demo=playlist&games=20'` on the
installed build; `dumpsys meminfo` TOTAL PSS):

| Metric | Reference | Attempt 2 |
|---|---|---|
| 20-game playlist | 20/20 in 3 m 20-21 s, 0 crash tokens | **20/20 in 3 m 17 s** (first load 23:37:35.6 -> completed 23:40:52.9 local; 199 s wall including link delivery), 0 crash tokens, same pid |
| PSS fresh restart (15 s, 3 samples 8 s apart) | 150.5 MiB (later runs 152-155) | 153,663 / 159,930 / 160,970 kB, mean **154.5 MiB** |
| PSS post-20 immediate | 313.2 MiB (later runs 314-331) | 339,632 kB = **331.7 MiB** (5 s later 278.2 MiB) |
| PSS post-20 after `am send-trim-memory … RUNNING_CRITICAL` + 10 s | 244.5 MiB | 256,264 kB = **250.3 MiB** (+20 s: 250.9 MiB) |
| Cold start | 603 ms | median **610 ms** (565-646), 622 ms in the T15 run |
| APK | 59.3 MB (2026-10-17, before the Tamagui removal); 56.23 MB on 2026-12-15 | **56.29 MB** |

All within the flag limits. Post-20 immediate sits at the top of the band of the later runs and
post-trim is 5.8 MiB above the single reference value.

#### Compare builds for I8 (Android, about 3 min each, all reverted)

| Build | Change | Sheet content in the accessibility tree? |
|---|---|---|
| E1 | `node_modules/@expo/ui/build/universal/BottomSheet/index.android.js`: Host style back to `{ position: 'absolute' }` (the state before `@expo/ui` 58.0.24) | no |
| E2 | `@expo/ui` 58.1.2 (the version of 2026-12-14) | no |
| E3 | `@expo/ui` 58.0.20 (the version of the 2026-10-18 reference snapshot) | no |
| E4 | ALL dependency versions of the last commit (`expo 58.0.14`, `@expo/ui 58.0.20`, `react-native 0.88.0`, `expo-modules-core 58.0.22`, Worklets 0.13.0, screens 4.30.0, …; scripts of the working tree kept), `android/` regenerated, clean build 10 m 54 s | **no** (`android/e4-head-deps-sheet-uiautomator.xml`: 13 nodes, only "Close sheet" and "Drag handle" carry a label) |
| Final | `package.json` / `yarn.lock` restored byte-identical from a backup (`diff` clean), `yarn install --immutable`, `expo install --check` clean, `android/` regenerated, clean build 6 m 31 s, APK 56,286,761 bytes (identical size to the first build), installed 2026-12-22 00:57:02 local, `yarn scrubtest` loads | no (as tested before E4) |

Gates after the last edit (23:57 UTC): typecheck, lint, lint:strict, format:check, jest 51 / 606,
expo-doctor 20/20, `yarn install --immutable` — all green.

Conclusion: I8 exists with the dependency set of the last commit too, so it is not a regression
of these upgrades. The 2026-10-18 snapshots (`.test-artifacts/tamagui-removal/android/`) still
listed the sheet buttons ("before": Retry / Share in the History sheet; "after": the Demo sheet
buttons), so it appeared between 2026-10-18 and the last commit — through an app change or
through a system update of the phone; not narrowed down further.

#### iOS build

| Build | Result |
|---|---|
| Clean: `ios/` deleted, `LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 yarn ios` on iPhone 17 Pro (iOS 27.2 runtime, the only one installed with Xcode 27.2; booted through the simulator panel) | **19 m 41 s** (22:59:34 -> 23:19:18 UTC), exit 0, `Install verified: build 18` (reference clean build 10 m 41 s). About 10 of the 19 minutes were `pod install` (it ran until 23:10 UTC and downloaded the prebuilt React Native / Hermes artifacts for 0.88.2 anew); the compile itself took about 9 minutes. No pod locale error with the UTF-8 locale set |

#### iOS results (simulator; T8, T10, T11 are Android-only)

| # | Result | What was seen |
|---|---|---|
| T1 Cold start | PASS | Green splash with the centred logo, then the board; no white frame, no stuck splash (`ios/t1-launch-sheet.png`). No launch time measured (no reference) |
| T2 Board | PASS | Stock draw, waste -> foundation, undo by testIDs `stock` / `waste` / `undo`; cards and badges crisp (`ios/t2-board-top.png` next to the 2026-10-18 picture `ios/ref-2026-10-18-board-top.png`: same) |
| T3 Glyphs | PASS | Hint bulb + Undo arrow (`ios/t13-hint-small.png`), recycle arrows (`ios/t3-recycle-crop.png`), Vegas ⊘ (`ios/t3-vegas-pair.png`), drawer glyphs |
| T4 Header | PASS | `Open navigation menu` and `Start a new game` reachable by label; the text action opens "Start a new game?" (Cancel / Deal Again) |
| T5 Drawer | PASS | **Hamburger opens the drawer on every tap and every drawer row navigates** (Hello, Settings, Play, History; about ten openings in the run) — the two Pressable-around-Host spots that expo-modules-core 58.2.3 touched (`ios/t5-drawer-small.png`) |
| T6 Settings | PASS | Label left / control right; Scoring picker opens the native menu with a check mark (`ios/t6-picker-menu-small.png`), "Standard" selected and kept after leaving and re-entering; Auto Up toggled off and on through the knob (pressing the switch by ref still does not toggle, as the skill says) |
| T7 History + sheet | PASS | Sheet opens from a row with board preview, Retry and Share; **its content IS in the iOS accessibility tree** (`[button] "Retry this deal"`, `"Share this deal"`, testID `history-retry` works) — I8 is Android-only; Retry -> "Retry this deal?" -> Retry -> Play with 0 moves; swipe-down and scrim tap dismiss; header works afterwards (`ios/t7-history-sheet-small.png`) |
| T9 Deep links | PASS | `yarn scrubtest --ios` 3x warm + 2x cold (one warm re-fire after a move reloads the fixture), `yarn nearwin --ios` 3x warm + 2x cold (I10 reproduced on the first cold re-fire, fine after `?reset=game`), `soli:///settings` 2x cold + 2x warm, `yarn celebration 36 --ios` warm + cold, `soli://soli/deal/<id>?draw=3` 3x warm + 2x cold with a game in progress: prompt every time, Cancel keeps the game, Play deals Draw 3 (stock 21). With a 0-move or won board the deal loads without a prompt (documented rule). The https form opens Safari on the simulator, as the skill says (not a finding) |
| T12 Scrubber | PASS | Undo centre 298 789 pt; from the fixture: `-130` -> step 20 (20 more undo taps reach the start), `-290` -> start (stock 24), `+100` -> end, stable on a second `+100` |
| T13 Hint | PASS | Amber ring on source and target (`ios/t13-hint-small.png`); the native solver answers (`[solver] source=hint status=unsolvable ms=1.1 visited=13412` for that random deal) |
| T14 Celebration | PASS | `yarn celebration 36 --ios` warm + cold, tap dismisses; real win through `yarn nearwin --ios --warm` + one tap: `hasWon`, celebration, tap -> "Nice win!" (`ios/t14-pair.png`) |
| T15 Playlist + RAM | PASS for the playlist; RAM **not comparable** (I11) | Table below |

iOS numbers (`ios/t15-result.txt`):

| Metric | Reference | Attempt 2 |
|---|---|---|
| 20-game playlist | 3 m 8 s (58.0.12) | **20/20 in 3 m 0.5 s** (00:31:34.7 -> 00:34:35.2 local), same pid, 0 crash tokens in 98,673 log lines of the whole session, no crash report |
| Resident (`ps` RSS), launch-settled 12 s | 284-311 MiB, flag > ~340 | 438.6 MiB, second launch 441.4 MiB — **above the flag line, but see the control** |
| Control: Apple's Settings app on the same simulator | - | RSS 482.5 MiB, of which 483 MiB is resident shared `__TEXT` of the iOS 27.2 runtime; Soli has 432 MiB of the same |
| Physical footprint (`vmmap --summary`), launch-settled | none | **91.0 MiB** (second launch 92.8 MiB) |
| After 20 games | resident 464 MiB on 58.0.12 (377 settled, +87); SDK 57: 677 (484 settled, +193) | resident 595.2 MiB (+157), footprint **270.3 MiB** (+179; peak 286.8); unchanged after 40 s idle and after a simulated memory warning (271.1 MiB) |

State left behind by attempt 2: phone — dev app `ch.karimattia.soli.dev` rebuilt from the
restored tree and installed, store app untouched, screen timeout 60 s, per-app language back
to system default, no agent-device session, no lock files; dev app data changed freely
(history rows, Scoring off, Hint button on, developer mode on). Mac — simulator shut down again
(it was shut down before), `android/` and `ios/` regenerated for the upgraded set.

Not run: T8 / T10 / T11 on iOS (Android-only items), iOS launch time (no reference), pixel
comparison of glyphs against a "before" build, the https share link on iOS (opens Safari on a
simulator), anything on the store app.

## Device test plan

For the testing agent. Read `.agents/skills/soli-testing/SKILL.md` first; Android phone first,
then iOS simulator; never two builds at once; check I1 (another session may be building).

Preparation:

1. `yarn ad session list`; if no other agent is mid-session, `yarn ad daemon stop` once (first
   0.22 start; Q1). Check `/tmp/android-device.lock`.
2. Native deps changed (RN 0.88.2, screens, safe-area-context, expo-modules-core 58.2,
   expo-sqlite, expo-splash-screen, @expo/ui): **clean native regeneration on both platforms**.
   iOS: delete `ios/`, then `LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 yarn ios`. Android:
   `yarn release` regenerates `android/` as the script defines; if the build reuses stale
   native intermediates, delete `android/` and
   `node_modules/react-native-{worklets,reanimated}/android/{.cxx,build}` as the SDK 58 re-test
   did. Record both build times (SDK 58: iOS clean 10 m 41 s, Android clean 12 m 42 s).
3. Confirm the installed build: version 1.2.1, and that `app.json` is in the state the
   orchestrator wants (I1) before building.

Smoke items (both platforms unless marked):

| # | Item | What to look for | Why |
|---|---|---|---|
| T1 | Cold start | Board in the first second, no stuck splash, no white flash | expo-splash-screen 58.0.15, RN 0.88.2 |
| T2 | Board basics | Stock draw, tap-to-move, auto foundation move, undo, card ranks/suits crisp and not clipped, HUD badges (`Moves`, `Time`) not truncated | RN text measurement + Yoga rounding fixes |
| T3 | lucide glyphs | Stock recycle arrow (`RefreshCcw`), Vegas exhausted stock ⊘ (`Ban`, `yarn vegas lastpass`), dock Undo (`Undo2`), Hint bulb (`?set=hintButton:on`), dock New Game shuffle (Vegas, stock exhausted): same shapes, stroke weight and size as before | lucide 1.91.0 |
| T4 | Header | Hamburger, title, "New Game" action: same height and insets as before on Play / Hello / History / Settings; Android tonal button still has contentDescription `Start a new game`; iOS text action still reachable by label | router 58.1, screens 4.31, safe-area-context 5.11 |
| T5 | Drawer | Opens from the hamburger, every row with its glyph aligned and not shifted/clipped (Android Compose-inflated drawables), active tint, navigation to each screen | @expo/ui 58.0.30 icon change, router |
| T6 | Settings | iOS: label left / control right in every row, descriptions wrap, no row wider than the form. Android: label above picker; **picker menu shows the selected option with a check + highlight** (new, expected); selecting updates the field label at once and persists after re-entering Settings (the A1 regression check); switches toggle; "Reset Vegas total" button | @expo/ui 58.0.23-58.1.2 |
| T7 | History + preview sheet | List scrolls, sheet opens from a row inside the FlatList, **Android: sheet opens at content height (new, expected) with Retry / Share visible without dragging**, swipe-down and scrim dismiss, system Back (Android) dismisses, header insets intact after dismiss | @expo/ui 58.1.0 #54486, 58.0.24 |
| T8 | Dev Demo sheet (Android) | Is the "Undo hint" row now visible without the old detent fold? Report yes/no (Q4) | same |
| T9 | Deep links | `yarn scrubtest`, `yarn nearwin`, `yarn celebration`, `yarn seedhistory` + `clear`, `yarn deeplink 'soli:///settings'`, a shared-deal link (`soli://soli/deal/<id>?draw=3`; Android also the https form): each lands as the skill describes, cold AND warm, twice in a row (the retry nonce must still defeat the dedup) | router 58.0.35 keeps `#fragment` |
| T10 | Back after deep link (Android) | Cold `soli:///settings`, system Back: note where it goes (expected: Play, then exit) and compare with a 1.2.1 (18) store build if in doubt | router 58.0.26 #52049 |
| T11 | Language remount (Android) | Switch app language in the background (skill 6b), return: tree remounts, then History -> sheet -> Retry still navigates to Play | router 58.0.33/34 relaunch fixes |
| T12 | Scrubber | `yarn scrubtest`, then the pans from skill section 6 on both platforms; update the numbers and the "verified" note there if 0.22.4 lands differently | agent-device 0.22.4 (I4) |
| T13 | Hint | Hint ring appears, solver time in logs (Android R8: `libsoli_solver_ffi.so` loads) | regression |
| T14 | Celebration | `yarn celebration`, Skia overlay runs, tap dismisses; real win via `yarn nearwin` | Skia unchanged, RN bumped |
| T15 | Playlist + RAM | Android `yarn release --auto-solve` (20 games) or `yarn deeplink 'soli:///?demo=playlist&games=20'` on the fresh build; iOS 10 or 20 games | comparison below |

Comparison numbers (SDK 58 plan, re-test of 2026-10-17 on `expo 58.0.14`; Android cross-check
from the React Compiler experiment in the next-steps plan):

| Metric | Reference | Flag if |
|---|---|---|
| Android 20-game playlist | 20/20 in 3 m 20-21 s, 0 crash tokens | any failed game, any Soli-pid crash token, > ~3 m 45 s |
| Android PSS restart / post-20 / post-GC | 150.5 / 313.2 / 244.5 MiB (later runs: fresh 152-155, post-20 314-331) | more than ~10 MiB above the band |
| Android cold start | 603 ms | clearly slower (> ~800 ms) |
| Android APK | 59.3 MB (2026-10-17, single ABI; later builds may differ after the Tamagui removal — compare with the last recorded size) | unexplained growth > 1 MB |
| iOS playlist | 10/10, 0 crash tokens (20 games: 3 m 8 s on 58.0.12) | any failure |
| iOS resident RAM | 284-311 MiB settled, 309 MiB after 10 games | > ~340 MiB settled |

Special attention:

- agent-device 0.22: `open` has no `--foreground` (returns a snapshot by default); plain
  `close` also terminates Soli and shuts down a simulator its own `open` booted; iOS simulator
  presses fail with `target_covered` / `target_receiver_unconfirmed` instead of falling back
  to XCTest — if a recipe from skill section 5 stops working (iOS switch knob tap, drawer tab
  refs), record the new working form in the skill.
- Report expected-new behaviour (T6 picker check mark, T7 sheet height) as "changed as
  documented", not as regressions; anything else that looks different is a finding.
- The three known R8 `ExpoModulesV2 ... Enumerable` warnings on Android are upstream; report
  only if the list changes.

## Follow-ups

| # | Follow-up | Pros | Cons / trade-off | Recommendation |
|---|---|---|---|---|
| F8 | Device lock between Soli sessions: `android-ready.sh` should refuse a fresh `soli:` lock that another session wrote (session id in the lock), and a hand-run `./gradlew` should take `/tmp/soli-build.lock` | Two Soli sessions can no longer kill each other's builds or share the phone unnoticed (I5) | A stale lock after a crashed agent needs a manual override | Worth doing: this is the second time (SDK 58 re-test, 2026-10-17) that a foreign session cost a test run |
| F1 | Expo SDK 59 (RN 0.89, Reanimated 4.8.1, Worklets 0.14.1, Gesture Handler 3.5.1) once `expo@latest` is 59 and the upgrade guide is out. Known so far (`expo.md`): bridgeless always on with `DefaultNewArchitectureEntryPoint` members removed, `RCTBridgeModule.h` nullability for Swift `constantsToExport`, Community CLI plugin as devDependency, Network panel moves to RN core. | Newest validated native stack; the animation-stack bumps skipped here come with it | Full device re-validation; the local Rust solver module and config plugins need a look | After the store launch settles and 59.0.x has a few patch releases |
| F2 | `oxlint 1.98.0` / `oxfmt 0.83.0`, `@types/react 19.3.4`, `i18next 27.2.12` (Q2, Q3) in the next round | Current tooling | None worth naming | Next routine bump |
| F3 | Align agent-device with the invent repo (Q1) | No daemon conflicts | Touches the other repo | Do it soon |
| F9 | I8: make the Android sheet content accessible again. First step: confirm on the store build (TalkBack or `uiautomator dump` on the History sheet), then bisect app commits between 2026-10-18 and the last commit with the dev variant (about 3 min per build), or report upstream to `expo/expo` (`@expo/ui` `RNHostView` in `ModalBottomSheet`) if a bare repro shows it | Retry / Share reachable with TalkBack; label selectors work again in tests | Bisect costs builds; may turn out to be an Android system change that only upstream can fix | DONE 2026-12-22, see `docs/product/android-sheet-accessibility/android-sheet-accessibility.md`: cause found without a bisect, no product change needed; one TalkBack listen by Karim is left |
| F10 | I10: consume a `?demo=` fixture link before the hydrated game can auto-complete (or skip Auto Up until the pending demo link is handled) | No stale win / bogus Solved row in dev testing | Touches the hydration order for a dev-only path | Low priority; the skill workaround is enough |
| F11 | I11: re-base the iOS memory reference on physical footprint (91 MiB settled, 270 MiB after 20 games on this build) and, if the +179 MiB over 20 games matters, look at what stays allocated (122 MiB untagged dirty + 64 MiB malloc after the playlist; not released by a memory warning) | A reference that survives runtime updates; answers whether the playlist growth is a leak or cache | A profiling session of its own | Take the new numbers as baseline now; profile only if a real device shows pressure |
| F4 | Picker `accessibilityLabel` (S1). (The Demo-sheet layout part, I12, was done on 2026-12-22: `docs/product/android-sheet-accessibility/android-sheet-accessibility.md`) | Better a11y + simpler test recipes | Needs device verification | Next UI round |
| F5 | `yarn dedupe` as its own change | Smaller `node_modules`, fewer duplicate Babel copies | Moves ~130 transitive versions; needs the full gates + a device smoke | Separate, low priority |
| F6 | Re-run the six disabled `react/*` compiler rules as a report: oxlint 1.91 treats Reanimated shared values as ref-like, so part of the ~40 intentional findings may be gone | Could re-enable some rules | Report only, no urgency | With the next React Compiler look |
| F7 | AGENTS.md proposal: add "run `yarn format` before committing" (or a `format:check` gate) to the cheap-gates line — 23 files had drifted | Keeps reformat noise out of future diffs | One more gate | Karim's call |
