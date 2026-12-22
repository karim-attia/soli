# Expo Guide

Last refreshed: 2026-12-21 (SDK 58.1 patch line, expo 58.1.4)

## Scope

- Package/tool: `expo`
- This is the canonical Soli guide for this package or tool.
- Add future source refreshes here instead of creating task- or feature-prefixed guide files.

## Current guidance

Use this as the definitive Expo SDK reference for Soli. The repo moved from SDK 57 to
SDK 58 on 2026-10-17; use the SDK 58 section for current decisions and keep the SDK
55/56/57 notes as migration background.

## Detailed guidance

The sections below are the definitive combined notes for this package or tool. Keep version-specific context when it affects compatibility, but update this single file instead of adding task- or feature-prefixed guides.

### expo 58.1.4 top-up (2026-12-21)

`npx expo install --fix` on `expo@58.1.4` (all five published 2026-12-15/16, past the 1-day age
gate): `expo ~58.1.3 -> ~58.1.4`, `@expo/ui ~58.1.2 -> ~58.2.0`, `expo-router ~58.1.0 ->
~58.1.1`, `react-native-worklets 0.13.0 -> 0.13.3` (native), `jest-expo ~58.0.16 -> ~58.0.17`;
by hand again `babel-preset-expo ~58.0.30 -> ~58.0.31` (the version `expo 58.1.4` depends on;
without it Yarn installs a second copy). Transitive: `expo-modules-core 58.2.3`, `@expo/cli
58.1.26`, `@expo/metro-config 58.0.28`, `noxcturnal 0.2.3` (Expo's native transform runtime,
a dependency of `@expo/metro-config`).

- `expo 58.1.4` exists to move the bundled Worklets pin to 0.13.3 (#55605); Reanimated stays
  4.7.1 (peer `react-native-worklets 0.13.x`). Worklets notes: `react-native-reanimated.md`.
- `expo-modules-core 58.2.3` (iOS): a `Pressable` around a SwiftUI `Host` no longer fires
  together with the tapped SwiftUI control (#55490) and fires when the tapped content handles
  no touch (#55554); a SwiftUI control in a sheet no longer fires when a drag that starts on it
  scrolls a parent `ScrollView` (#55367). This reaches Soli on iOS: the header hamburger
  (`HeaderButton` around `NativeIcon`'s `Host`) and the drawer rows (pressable row around a
  `NativeIcon`) are pressables around a SwiftUI `Host` whose content (`Image`) handles no
  touch. Device check: hamburger opens the drawer, every drawer row navigates.
- `babel-preset-expo 58.0.31` / `@expo/metro-config 58.0.28` parse Flow files with
  `flow-parser` instead of `hermes-parser` (Jest and Metro); jest stays 51 suites / 606 tests.
- Gates after the top-up: typecheck, lint, lint:strict, format:check, jest green;
  `npx expo-doctor` 20/20; `npx expo install --check` clean.

### SDK 58.1 patch line (2026-12-14)

Plan: `docs/product/dependency-upgrades-2026-12/dependency-upgrades-2026-12.md`. Source of the
version set: `npx expo install --fix` / `node_modules/expo/bundledNativeModules.json` of
`expo@58.1.3`.

- Installed: `expo ~58.1.3`, `expo-router ~58.1.0`, `@expo/ui ~58.1.2`, `react-native 0.88.2`,
  `react-native-screens ~4.31.0`, `react-native-safe-area-context ~5.11.1`, `expo-sqlite
  ~58.0.19`, `expo-splash-screen ~58.0.15`, `expo-constants ~58.0.16`, `expo-crypto ~58.0.9`,
  `expo-font ~58.0.12`, `expo-linking ~58.0.17`, `expo-status-bar ~58.0.6`, `expo-system-ui
  ~58.0.7`, `@expo/metro-runtime ~58.0.19`, `jest-expo ~58.0.16`; transitive
  `expo-modules-core 58.2.2`, `@expo/cli 58.1.25`. `babel-preset-expo ~58.0.30` (the version
  `expo` itself depends on — an older root pin installs a second copy) and
  `@react-native/jest-preset ^0.88.2` (`jest-expo 58.0.16` peers on `^0.88.1`) were bumped by
  hand; `expo install --fix` does not touch them.
- Unchanged in 58.1's bundled list, so NOT bumped although npm has newer: `react 19.3.0`,
  `react-native-reanimated 4.7.1`, `react-native-worklets 0.13.0`,
  `react-native-gesture-handler ~3.3.0`, `@shopify/react-native-skia 2.14.0`,
  `react-native-svg 15.16.0`. Reanimated 4.8.1 / Worklets 0.14.1 / Gesture Handler 3.5.1 are
  the SDK 59 set (`npm view expo-template-default@next dependencies`).
- `expo` now lists `./tsconfig.base` in its `exports` map. Side effect: oxlint can finally load
  the extended tsconfig, see `oxlint.md`.
- `npx expo-doctor`: 20/20. `npx expo install --check`: clean.
- **SDK 59** (`expo@next` 59.0.1, first published 2026-12-09, no changelog post found on
  expo.dev/changelog on 2026-12-14): RN 0.89.0, React 19.3.0, Reanimated 4.8.1, Worklets 0.14.1,
  Gesture Handler ~3.5.1, Screens ~4.31.0, Safe Area Context ~5.11.1. RN 0.89 breaking items
  that could touch Soli's native module / config: bridgeless always on under the New
  Architecture with several `DefaultNewArchitectureEntryPoint` members removed (Android),
  `RCTBridgeModule.h` nullability (Swift `constantsToExport`), the Community CLI plugin must be
  a devDependency. Wait for `latest` + the upgrade guide.

### SDK 58 Upgrade Notes

- Package family: `expo` and Expo SDK packages
- Retrieved: 2026-10-17
- Primary docs:
  - https://expo.dev/changelog/sdk-58 (stable 2026-10-15; beta since 2026-09-29)
  - https://docs.expo.dev/versions/latest/
  - https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/
  - https://docs.expo.dev/versions/v58.0.0/sdk/build-properties/
  - https://exp.host/--/api/v2/versions (SDK 58 `relatedPackages`)
  - `expo@58.0.12/bundledNativeModules.json` (read from the npm tarball)
  - https://github.com/expo/skills (upstream `expo-upgrade` skill, Hermes V1 guidance)

#### Target facts

- Expo SDK 58 is the latest stable SDK line on 2026-10-17. npm `latest` is `expo@58.0.14`
  (published 2026-10-16 19:51 UTC); Soli installed `58.0.12` (2026-10-16 06:23 UTC)
  because Yarn's `npmMinimalAgeGate: 1d` hides versions younger than 24 h. Both are SDK 58
  stable patches with the same RN/React pins; bump to the newest `58.0.x` once the gate
  allows (`npx expo install expo@~58.0.<latest> --fix`).
- SDK 58 maps to React Native `0.88.0` (skips 0.87), React / React DOM `19.3.0`,
  React Native Web `0.21.x`, Hermes V1 `260318099.0.4`, Metro 0.87.
- Toolchain: Node 22.13+ / 24.3+ / 26+ (local `v26.8.2`), Xcode 26.4+ (local `27.0`,
  SDK 58 is built for the iOS 27 SDK), JDK 17 (AGP 9 minimum), Android `compileSdk 37`,
  `buildTools 37.0.0`, `targetSdk 36`, `minSdk 24`, Gradle `9.4.1`, AGP 9 with
  `android.builtInKotlin=false` / `android.newDsl=false` opt-outs in the template.
- Bundled native modules in `expo@58.0.12` that Soli uses: Reanimated `4.7.1`, Worklets
  `0.13.0`, Gesture Handler `~3.3.0`, Screens `~4.30.0`, safe-area-context `~5.10.1`,
  SVG `15.16.0`, Skia `2.14.0`, `expo-router ~58.0.21`, `@expo/ui ~58.0.19`,
  `expo-sqlite ~58.0.13`, `expo-constants ~58.0.12`, `expo-linking ~58.0.13`,
  `jest-expo ~58.0.11`, `@expo/metro-runtime ~58.0.14`, `react-native-web ~0.21.4`.
- Related (non-bundled) packages from the versions API: `jest ~30.5.2`, `@types/jest 30.0.0`,
  `@types/react ~19.3.0`, `typescript ~6.0.3` (Soli keeps TypeScript 7 / tsgo, excluded),
  `babel-preset-expo ~58.0.x`.

#### Official upgrade flow (as run for Soli)

```sh
npx expo install expo@~58.0.12 --fix   # newest age-gate-eligible patch on 2026-10-17
npx expo install --check
npx expo-doctor@latest
rm -rf ios android                     # CNG output; regenerated by the next build
```

Age gate rule of thumb: the gate only bites exact pins and `expo install`'s own
`latest` lookup. Tilde ranges written by `expo install --fix` (for example
`expo-router ~58.0.21`) resolve to the newest eligible patch automatically.

#### SDK 58 changes relevant to Soli

- Hermes V1 memory regression: `expo@57.0.0-57.0.8` (RN 0.86.0/0.86.1) inflate memory when
  Reanimated/Worklets are imported; fixed in `expo@57.0.9` and carried into SDK 58. Soli
  shipped `57.0.4`, so SDK 58 is also a memory fix. Upstream guidance: do not toggle Hermes
  V1 away from the SDK default and do not use Worklets bundle mode as a workaround.
- iOS: RN 0.88 / SDK 58 adopt the UIKit scene life cycle (`SceneDelegate.swift`,
  `UIApplicationSceneManifest`) in the generated project. Deep links on cold start go
  through the scene delegate; smoke `Linking.getInitialURL()` paths after the upgrade.
- Android: R8/minify is now on by default for release builds
  (`android.enableMinifyInReleaseBuilds=true` in the template). `yarn release` and the
  store AAB both run R8. Opt-out path if it strips something: `expo-build-properties`
  with `android.enableMinifyInReleaseBuilds: false`.
- `expo-sqlite` 58 removed libSQL (unused) and fixed a `SQLiteStorage` first-run migration
  race. `expo-linking` 58: `Linking.parse()` no longer double-decodes (Soli uses `new URL`).
- Expo Router 58 reworked its navigation core; see `expo-router.md`. Expo UI 58 changed
  `<Host>` alignment on iOS; see `expo-ui.md`.
- Optional SDK 58 features deliberately not adopted in the upgrade: Expo Modules 2.0
  (beta), Noxcturnal transformer, Gesture Handler hook API, `Stack.Toolbar`, Tamagui 3.
  Tracked in the upgrade plan's Follow-ups.
- **React Compiler is ON since 2026-10-18** (`app.json` → `expo.experiments.reactCompiler:
  true`, `infer` mode app-wide, every manual memo kept). Measured A/B on the Android phone
  (Release, 2 × 20-game playlists per config): janky 9.12 % → 8.14 %, p50/p90/p95/p99
  10/15/17/21 ms unchanged, PSS +2-6 MiB (inside run-to-run noise), 0 crashes, scrubber /
  celebration / hint / glow identical on both platforms. Numbers in
  `docs/product/next-steps-after-sdk-58/next-steps-after-sdk-58.md` ("S11 results").
  **Rollback = delete the `"reactCompiler": true` line**, then `rm -rf
  android/app/build/generated/assets/react/release` before `yarn release` (app.json is not
  an input of the Gradle bundle task, so the old bundle would be reused) — iOS re-bundles on
  every build. Reach: `babel-preset-expo` inserts `babel-plugin-react-compiler` (`target 19`,
  `panicThreshold none`) for app code only; 75 functions compile, 8 are skipped on deliberate
  render-time ref patterns (list in the same plan). Jest never sets `supportsReactCompiler`,
  so unit tests run uncompiled code. The Release Android bundle is Hermes bytecode — to prove
  the flag reached a build, export plain JS (`expo export:embed --platform android --dev
  false --minify false …`) and count `react.memo_cache_sentinel` (off: 2, on: 86).
- `expo.install.exclude` now lists only `typescript`. The `react-native-worklets`
  exclusion (SDK 57 `0.10.1` override) was removed because SDK 58 bundles `0.13.0`.

#### Repo usage notes

- Keep `babel.config.js` and `metro.config.js` (Tamagui integration, not plain defaults).
- Keep `expo-constants` as a direct dependency (Expo Router peer; upstream skill rule).
- Keep `@babel/core` and `babel-preset-expo` as explicit dev dependencies; review them
  individually, never remove wholesale (upstream skill rule).

### SDK 57 Upgrade Notes

- Package family: `expo` and Expo SDK packages
- Retrieved: 2026-07-04
- Primary docs:
  - https://expo.dev/changelog/sdk-57
  - https://docs.expo.dev/versions/latest/
  - https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/
  - https://docs.expo.dev/versions/latest/config/app/
  - https://docs.expo.dev/versions/latest/sdk/build-properties/

## Target facts

- Expo SDK 57 is the latest stable SDK line on 2026-07-04.
- npm metadata reports `expo@57.0.2` as `latest`.
- Expo's latest SDK reference maps SDK `57.0.0` to:
  - React Native `0.86`
  - React `19.2.3`
  - React Native Web `0.21.0`
  - Minimum Node.js `22.13.x`
- Current local Node `25.9.0` satisfies the SDK 57 minimum.
- Current local Xcode `26.6` satisfies the SDK 56+ `26.4+` baseline carried into this
  upgrade.

## Official upgrade flow

For the Soli Yarn/CNG workflow, use:

```sh
npx expo install expo@^57.0.0 --fix
npx expo install --check
npx expo-doctor@latest
```

Expo's upgrade walkthrough says to upgrade one SDK at a time, align dependencies with
`expo install --fix`, run Expo Doctor, and regenerate native projects for CNG apps.
Soli is moving from SDK 56 to SDK 57, so this is an incremental upgrade.

## SDK 57 notes relevant to Soli

- SDK 57 is a focused SDK 56 -> 57 upgrade that primarily brings React Native 0.86.
- Expo says the upgrade from SDK 56 / RN 0.85 should be straightforward because RN
  0.86 has no user-facing breaking changes, but Soli still needs fresh native builds.
- `expo prebuild` now clears and regenerates native `android` and `ios` directories
  by default. This matches Soli's generated/ignored native folder workflow; do not add
  tracked native project files.
- Expo Go for SDK 57 may not be available in all app stores immediately. Use dev or
  release builds for production-app validation.
- SDK 57 bundles newer animation/gesture packages: Reanimated 4.5, Worklets 0.10, and
  Gesture Handler 2.32.
- Known regression: Android Hermes V1 plus Reanimated can increase memory usage by
  25-30%. Worklets bundle mode is the documented workaround, but do not enable it
  without evidence in Soli.
- For SDK 56 and greater, `expo-build-properties` documents its iOS
  `deploymentTarget` plugin option as deprecated in favor of built-in
  `ios.deploymentTarget` app config. Prefer the built-in property if native checks pass.

## Repo usage notes

- Continue to prefer Expo/CNG tooling for native output.
- Keep `babel.config.js` and `metro.config.js` because Tamagui needs custom Babel and
  Metro integration.
- Do not opt into new Android edge-to-edge behavior or Worklets bundle mode as part of the
  baseline SDK 57 upgrade unless validation exposes a concrete need. (React Compiler was
  also held back here; it was measured and switched on 2026-10-18 — see the SDK 58 notes.)

### SDK 55 Upgrade Notes

- **Package**: `expo` (SDK 55 target)
- **Retrieved**: 2026-03-02
- **Primary docs**:
  - SDK 55 changelog: https://expo.dev/changelog/sdk-55
  - Upgrade walkthrough: https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/
  - SDK reference matrix: https://docs.expo.dev/versions/v55.0.0/

## Upgrade Workflow (Official)
1. Upgrade Expo SDK package:
   - `npm install expo@^55.0.0` (or the equivalent package manager command).
2. Align dependency versions:
   - `npx expo install --fix`
3. Run diagnostics:
   - `npx expo-doctor`
4. Handle native project updates:
   - CNG projects: regenerate native directories.
   - Non-CNG projects: run `npx pod-install` and apply native diffs.
5. Follow SDK 55 changelog migration items.

## SDK 55 Compatibility Baseline
- React Native: `0.83`
- React: `19.2.0`
- React Native Web: `0.21.0`
- Minimum Node.js: `20.19.x`
- Android compile/target SDK: `36`
- iOS minimum deployment target: `15.1+`

## Breaking/Actionable SDK 55 Notes
- New Arch assumptions continue (legacy compatibility keeps shrinking).
- Router-related migration notes can require code updates if native/headless tabs are used.
- Expo recommends incremental SDK upgrades and using release notes as the migration source of truth.

## Example Command Sequence
```bash
npx expo install expo@^55.0.0
npx expo install --fix
npx expo-doctor
```

## Usage Notes
- Prefer `expo install` over manual semver guessing for Expo-managed dependencies.
- After dependency alignment, run TypeScript + tests + Expo export/doctor before considering task review-ready.
- For CNG-style native files, prefer clean regeneration plus config plugins over relying on
  ignored local `android/` or `ios/` drift. Soli's native folders are intended to stay
  untracked; tracked Expo config and assets are the source of truth.

## Refresh check (2026-07-03)

- Status: historical SDK 55 task guide. Do not rewrite these SDK 55 facts into SDK 56/57;
  keep it only as SDK 55 upgrade context.
- Current repo state: Soli is on Expo SDK 56 (`expo@56.0.12` resolved from
  `expo@^56.0.0`), React Native `0.85.3`, and React `19.2.3`.
- Current official docs: Expo's SDK reference now lists SDK 57 as the latest stable line,
  mapping to React Native `0.86` and React `19.2.3`, while SDK 56 remains the repo's
  installed line.
- Current guidance in this file covers SDK 56 repo work; use
  Expo's SDK 57 changelog for the next upgrade.
- SDK 57 changes the default `expo prebuild` behavior: native `android` and `ios`
  directories are cleared and regenerated unless `--no-clean` is passed. Soli already uses
  explicit `prebuild --clean` scripts so generated native folders come from tracked config
  and assets.
- Sources:
  - https://docs.expo.dev/versions/latest/
  - https://docs.expo.dev/versions/v56.0.0/
  - https://docs.expo.dev/workflow/continuous-native-generation/
  - https://expo.dev/changelog/sdk-57

### CNG / ignored native folder note (2026-07-03)

- Source refresh:
  - https://docs.expo.dev/workflow/continuous-native-generation/
  - https://expo.dev/changelog/sdk-57
- Expo's CNG docs say `prebuild --clean` deletes existing native folders before generating
  them from app config and package metadata. Running prebuild without a clean layer can be
  faster, but may not produce the same result in some cases.
- For Soli, card-font determinism now lives in tracked source: `app.json` registers the
  patched `CardTextAndroid` family on Android and embeds the same files on iOS, while CNG
  regenerates the native folders from that state. The old release-time guard that rejected
  Android registration was removed because registration is now the desired contract.

### SDK 56 Current Notes

- Package family: `expo` and Expo SDK packages
- Retrieved: 2026-06-14
- Refreshed: 2026-07-03
- Primary docs:
  - https://expo.dev/changelog/sdk-56
  - https://docs.expo.dev/versions/v56.0.0/
  - https://docs.expo.dev/versions/latest/
  - https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/
  - https://docs.expo.dev/guides/new-architecture/
  - https://expo.dev/changelog/sdk-57

## Target facts

- Current Soli SDK line: SDK 56 (`expo@56.0.12` resolved from `expo@^56.0.0`).
- Latest stable Expo SDK line found in official docs on 2026-07-03: SDK 57.
- SDK 56 includes React Native `0.85` and React `19.2.3`.
- Expo's SDK 56 reference maps SDK `56.0.0` to:
  - React Native `0.85`
  - React `19.2.3`
  - React Native Web `0.21.0`
  - Minimum Node.js `22.13.x`
- Expo's latest SDK reference maps SDK `57.0.0` to React Native `0.86` and
  React `19.2.3`.
- SDK 56 platform targets:
  - Android `compileSdkVersion` `36`
  - Android `targetSdkVersion` `36`
  - iOS `16.4+`
  - Xcode `26.4+`
- SDK 55 and later always use the React Native New Architecture. It cannot be
  disabled.

## Official upgrade flow

Expo's walkthrough recommends:

```sh
npm install expo@^56.0.0
npx expo install --fix
npx expo-doctor
```

For this Yarn repo, prefer the equivalent Expo CLI commands already used by project
scripts:

```sh
npx expo install expo@^56.0.0 --fix
npx expo install --check
npx expo-doctor@latest
```

## SDK 56 notes relevant to Soli

- Expo Router no longer depends on React Navigation. Application code importing
  directly from `@react-navigation/*` must move to Expo Router entry points.
- Expo Doctor has a new warning when `expo-router` and React Navigation are both
  installed.
- `expo/fetch` is now installed as `globalThis.fetch` by default. Soli does not appear
  to use direct app-level fetch calls, but smoke tests should watch for runtime
  behavior differences.
- Hermes bytecode diffing is on by default where `expo-updates`/EAS Update is used.
  Soli does not currently list `expo-updates` directly.
- Expo Go for SDK 56 is not a reliable app-store-installed validation target. Use
  development or release builds for production-app validation.
- TypeScript `6.0.3` is included in new templates and may be pulled in by
  `expo install --fix`. Verify against Soli's `tsgo` setup.
- SDK 57 is now available. Its changelog says the upgrade from SDK 56 / RN 0.85
  should be straightforward because RN 0.86 has no user-facing breaking changes, but
  it also documents a Hermes V1 + Reanimated Android memory regression that impacts
  SDK 56 too. Keep this in mind for Soli's animation/performance validation.

## Repo usage notes

- Current `package.json` and `yarn.lock` are on SDK 56 patch-aligned versions.
- The workspace may have generated `android/` and `ios/` directories locally, but Soli's
  desired workflow is fully untracked native folders regenerated from tracked Expo config
  and assets.
- Continue to prefer Expo/CNG upgrade tooling for native output and avoid hand-editing
  generated native folders.
- Keep `babel.config.js` and `metro.config.js` because Tamagui needs custom Babel and
  Metro integration.

## Refresh check (2026-07-03)

- Status: current for Soli's installed SDK 56 line, but no longer the latest upstream
  Expo SDK guide.
- Keep SDK-specific links pinned to `/versions/v56.0.0/` in this file. Use `/latest/`
  only to check whether a future SDK, currently SDK 57, has superseded these facts.
- Follow-up for a future upgrade plan: create a separate SDK 57 guide instead of mutating
  this SDK 56 guide into a different task.

### Expo Compatibility Notes

Research date: 2026-06-11
Refresh check: 2026-07-03

## Purpose

Cache the Expo SDK 55 facts and current repository diagnostics that affect the
Tamagui 2 migration.

## Sources

- https://expo.dev/changelog/sdk-55
- https://expo.dev/changelog/sdk-56
- https://docs.expo.dev/guides/new-architecture/
- https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/
- https://docs.expo.dev/versions/v56.0.0/sdk/reanimated/

## Refresh check (2026-07-03)

Status: superseded for current repository work, still useful as the historical SDK 55
snapshot for the original Tamagui 2 migration.

- Soli now has `expo` `^56.0.0`, React Native `0.85.3`, React `19.2.3`,
  Reanimated `4.3.1`, and Worklets `0.8.3` in `package.json`.
- Do not run the SDK 55 `npx expo install --fix` instructions from this file against
  the current branch. Use SDK 56-compatible checks instead:
  `npx expo install --check` and `npx expo-doctor@latest`.
- The Tamagui baseline point still holds: SDK 56 satisfies the Tamagui 2 requirements
  for React 19+, React Native 0.81+, and New Architecture support.
- Expo's SDK 56 Reanimated reference recommends `react-native-reanimated` `4.3.1`
  and says `babel-preset-expo` configures the Reanimated Babel plugin automatically
  when Reanimated and Worklets are installed.

## Compatibility facts

- Expo SDK 55 uses React Native 0.83 and React 19.2.
- SDK 55 runs entirely on the React Native New Architecture.
- The New Architecture cannot be disabled in SDK 55.
- This satisfies Tamagui 2's React Native 0.81+, React 19+, and New Architecture
  requirements.
- Expo SDK 55 supports Node:
  - `^20.19.4`
  - `^22.13.0`
  - `^24.3.0`
  - `^25.0.0`
- The current Node `25.9.0` is within Expo's supported SDK 55 range.
- Xcode 26 is required by SDK 55. The current Xcode `26.5` satisfies that
  requirement.

## Current repository diagnostic

On 2026-06-11, `npx expo install --check` reported these expected patch updates:

| Package | Found | Expected |
| --- | --- | --- |
| `expo` | `55.0.4` | `~55.0.26` |
| `expo-build-properties` | `55.0.9` | `~55.0.14` |
| `expo-constants` | `55.0.7` | `~55.0.16` |
| `expo-font` | `55.0.4` | `~55.0.8` |
| `expo-linear-gradient` | `55.0.8` | `~55.0.14` |
| `expo-linking` | `55.0.7` | `~55.0.15` |
| `expo-router` | `55.0.3` | `~55.0.16` |
| `expo-splash-screen` | `55.0.10` | `~55.0.21` |
| `expo-status-bar` | `55.0.4` | `~55.0.6` |
| `expo-system-ui` | `55.0.9` | `~55.0.18` |
| `expo-web-browser` | `55.0.9` | `~55.0.16` |
| `jest-expo` | `55.0.9` | `~55.0.18` |
| `react-native` | `0.83.2` | `0.83.6` |
| `react-native-worklets` | `0.7.2` | `0.7.4` |
| `@expo/metro-runtime` | `55.0.6` | `~55.0.11` |

Run:

```sh
npx expo install --fix
npx expo install --check
npx expo-doctor@latest
```

Do this before the Tamagui package bump so Expo patch regressions and Tamagui
regressions are not mixed.

## Native tooling

`npx expo-doctor@latest` passed 17 of 19 checks on 2026-06-11. It failed:

1. Expo package patch alignment.
2. CocoaPods availability/version.

The current shell has no `pod` command. Install a CocoaPods version accepted by Expo
Doctor and the SDK 55 native toolchain before the clean iOS build; then record the
resolved version with `pod --version`.

## Native dependency implications

The following applies only if the native Teleport follow-up is separately approved.

`react-native-teleport` contains native code:

- It requires the New Architecture, which SDK 55 already provides.
- It does not work in Expo Go.
- It works in a development client and release builds.
- It requires fresh iOS and Android builds after installation.
- Autolinking should handle native registration.

Soli's required validation already uses native builds, so this limitation is
acceptable.

## Conditional Expo Router entry

This entry-point change is only for the separately approved Tamagui native-integration
follow-up. The core Tamagui 2 migration keeps `main: "expo-router/entry"`.

Tamagui native setup imports must execute before `expo-router/entry`.

Change `package.json`:

```json
{
  "main": "index.js"
}
```

Create:

```js
import './tamagui.native.setup'
import 'expo-router/entry'
```

The local setup module should contain Tamagui native side effects and any selective
Gesture Handler setup.

## Verification

After Expo and Tamagui dependency changes:

```sh
npx expo install --check
npx expo-doctor@latest
npx expo export --platform web
```

Then perform clean native builds. Do not rely on a previously installed binary after
adding a native package.
