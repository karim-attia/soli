# Android dev variant next to the store app

## User prompt

Earlier prompts in the same chat (related context, see "Related tasks"):

1. "Hey, please check the splash screen, especially on Android. It looks kind of cut off. What's the reason for this? Android phone is connected via ADB."
2. "Yes, fix A"

The prompt this plan is about:

3. "Hey, just make one version on my phone that is a dev version, and the other one keeps the store one. Thanks. And maybe the dev version you give it another logo color so it's visible which one it is. Thanks."

## Summary

Done and verified on the phone (2026-12-15).

- `yarn release` now builds a **dev variant**: `ch.karimattia.soli.dev`, label "Soli Dev", purple adaptive-icon background `#7E57C2`. It sits next to the Play store app `ch.karimattia.soli` ("Soli", green), which was not touched (same versionCode 18, same install/update times, installer still Google Play).
- How: `scripts/dev-variant.init.gradle` (a Gradle init script passed only by `buildReleaseApk` in `scripts/lib/build-tools.js`) sets `applicationIdSuffix '.dev'` and adds `scripts/dev-variant-res/` as a res folder of the `release` build type. Nothing in the generated `android/` changes, so there is **no prebuild**, neither now nor when switching between dev and store builds.
- Store build (`yarn build:android`) does not pass the script: verified package `ch.karimattia.soli`, label "Soli", icon `#416F57` on a bundle built from the same build folder right after a dev build. `build-android.sh` got a guard that fails if the dev id/label ever shows up in the AAB.
- `yarn deeplink` + shortcuts, install verification and app launch target the dev app by explicit component `ch.karimattia.soli.dev/ch.karimattia.soli.MainActivity`.
- The dev app has its own data (starts empty). App Links (`https://karimattia.ch/soli/deal/...`) stay with the store app; the dev app gets those links only through `yarn deeplink`.
- iOS unchanged.

## Description

- **Framing**: Karim's phone runs the Play-delivered store app `ch.karimattia.soli` (signed by the Play App Signing key). Local `yarn release` builds are signed with the upload key, so Android refuses to install them over the store app (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`). Uninstalling the store app would wipe his real game history and take him out of the Play beta.
- **Leading words**: dev variant, side by side, `ch.karimattia.soli.dev`, "Soli Dev", purple icon, store AAB untouched, no prebuild.
- **What**: `yarn release` builds and installs a separate **dev variant** (`ch.karimattia.soli.dev`, label "Soli Dev", purple icon background) that lives next to the store app. All local Android tooling (`yarn deeplink` and its shortcuts, install verification, launch, the testing skill's adb recipes) targets the dev package.
- **Why**: local builds install again without touching the store app or its data; Karim keeps receiving the real Play build and can compare both; the two icons are told apart at a glance.

## Acceptance Criteria

1. `yarn release` installs `ch.karimattia.soli.dev` on the phone; `ch.karimattia.soli` (store, versionCode 18, Play installer) stays installed and untouched (same `firstInstallTime`/`lastUpdateTime`).
2. Launcher shows two apps: "Soli" (green icon background) and "Soli Dev" (purple icon background `#7E57C2`).
3. `yarn deeplink '<url>'` and the shortcuts (`yarn nearwin`, `yarn scrubtest`, ...) open the dev app directly, no chooser, never the store app.
4. `yarn build:android` (store AAB) is unchanged: package `ch.karimattia.soli`, label "Soli", icon background `#416F57`. Nothing in the generated `android/` folder changes and no prebuild is needed to switch between the two builds.
5. iOS: no change.

## Possible approaches

| # | Approach | Pros | Cons |
|---|---|---|---|
| A | **Gradle init script** passed only by `yarn release` (`scripts/dev-variant.init.gradle`): sets `applicationIdSuffix '.dev'` and adds a res folder to the `release` build-type source set (overrides `app_name` + `iconBackground`) | Zero changes in generated `android/` → **no prebuild ever**, survives `expo prebuild --clean` by construction; the store build simply does not pass the script → unchanged by construction; same pattern as the existing `scripts/limit-native-jobs.init.gradle`; ~15 lines | A hand-run `./gradlew assembleRelease` / `expo run:android` builds the store id (then fails to install on the phone by signature — safe failure) |
| B | Config plugin injecting `if (project.hasProperty('soliDev')) {...}` into `android/app/build.gradle`, `-PsoliDev` passed by `yarn release` (the orchestrator's first idea) | Switch is visible in build.gradle | Needs a prebuild to land (a `--clean` one costs a 13 min cold build), plugin must be idempotent for non-clean prebuilds, more code (plugin + injected Groovy), the store build's build.gradle contains dev logic |
| C | Expo's documented way: `app.config.js` + `APP_VARIANT` env switching `android.package`/`name`/icon ([Expo docs: Install app variants on the same device](https://docs.expo.dev/build-reference/variants/)) | Official, also covers iOS | **Requires `prebuild --clean` on every switch** between dev and store builds (docs say so explicitly) → cold native builds each time; changes the Java namespace/package folders too; converts the static app.json (build-android.sh `require('./app.json')`) |
| D | Separate product flavors (`dev`/`store`) | Classic Android | Renames all Gradle tasks/outputs (`assembleDevRelease`, output paths) → touches every script; needs build.gradle patching anyway |

**Chosen: A.** Simplest, no prebuild, and the store path cannot be affected because nothing it reads changes. `resValue` was rejected for the overrides: a `resValue` with the same name as an entry in `src/main/res/values/*.xml` fails the merge with a duplicate-resource error, while a **build-type source set outranks `main`** in AGP's merge order (build variant > build type > product flavor > main > dependencies — [Android docs: Add app resources → Resource merging](https://developer.android.com/studio/write/add-resources)).

## Open questions to the user

Proceeding with the recommended options; flagged for Karim.

1. **Dev package id** — recommended `ch.karimattia.soli.dev` (taken). Alternative: `.debug`/`.local` (no benefit).
2. **Icon colour** — recommended: only the adaptive-icon **background** changes, green `#416F57` → purple `#7E57C2` (gold spade, red/navy stripes and the black stem all keep contrast; candidates were rendered side by side). Alternatives: darker purple `#6A3FB5` (navy stripe gets muddy), magenta (red stripe disappears), a "DEV" ribbon on the artwork (needs new image assets — more work, not needed to tell them apart). Caveat: with Android **themed icons** switched on, both icons are monochrome and look the same; the label still differs.
3. **Splash background** — recommended: **leave green**. The dev build is what splash changes get tested on (see the splash fix in "Related tasks"), so it should look exactly like the store splash; also the splash logo (`icon.png`) is an opaque green tile, a purple background would show it as a green disc.
4. **Label** — "Soli Dev" (taken). 
5. **Should `yarn deeplink` get a `--store` flag** to fire links at the store app? Not built (not asked for); raw `adb shell am start ... ch.karimattia.soli/.MainActivity` works. See Follow-ups.

## Dependencies

- No new packages. No package guide needed: the only APIs are AGP's `androidComponents.finalizeDsl`, `applicationIdSuffix` and source-set `res.srcDir` (standard, documented at the links above).

## UX/UI Considerations

- Launcher: "Soli" (green) and "Soli Dev" (purple). In-app UI is identical.
- The dev app has its own data: it starts empty (no history, default settings). The store app keeps Karim's real history.

## Components

Not applicable (no app code changes).

## How to fetch data, how to cache

Not applicable.

## Related tasks

- Splash fix earlier in this chat (prompts 1–2): Android splash logo looked cut off; fix A = `app.json` → expo-splash-screen `android.imageWidth: 270`, documented in `docs/external-package-guides/expo-splash-screen.md`. Testing that fix on the phone is what surfaced the install conflict with the Play-signed store app (a temporary `applicationIdSuffix '.splashtest'` in the generated build.gradle proved side-by-side installs work).
- `docs/product/store-launch/store-launch.md` (Play beta 1.2.1 (18), App Links verification).
- `docs/product/faster-builds/faster-builds.md`, `scripts/limit-native-jobs.init.gradle` (init-script precedent).

## Simplification ideas

- No config plugin, no build.gradle patching, no prebuild: one init script + one XML file.
- Only two resources are overridden (label, icon background). Splash, monochrome icon, version name stay as they are.
- `yarn deeplink` keeps a single hard-coded Android target (the dev app) instead of a configurable package.

## Steps to implement

- [x] 1. Plan created.
- [x] 2. `scripts/dev-variant.init.gradle` + `scripts/dev-variant-res/values/dev_variant.xml`.
- [x] 3. `scripts/lib/build-tools.js`: pass the init script in `buildReleaseApk`; `ANDROID_PACKAGE_NAME` / `ANDROID_MAIN_COMPONENT` for install verification + launch; `scripts/build-install-android.js` force-stop. (`PACKAGE_NAME` stays for iOS and for the logcat crash filter, where it is a substring of the dev id.)
- [x] 4. `scripts/deeplink.js`: Android target = dev package (explicit component, cold force-stop on the dev package).
- [x] 5. Skill text: `.agents/skills/soli-testing/SKILL.md` (intro, build bullet, Android adb recipes → dev package, data guardrail now "dev variant only", App Links note, troubleshooting rows), `.agents/skills/soli-release/SKILL.md` (store identity note + smoke-test note).
- [x] 5b. (new) `build-android.sh`: store-identity guard on the finished AAB (fails if the dev id/label is in the bundle).
- [x] 6. Cheap gates (`yarn typecheck && yarn lint && yarn jest`): all green (51 suites / 606 tests).
- [x] 7. `yarn release` on the phone, both packages present, icons side by side, deeplink opens the dev app.
- [x] 8. Store path verified on a real bundle (no dev script → `ch.karimattia.soli`, "Soli", `#416F57`), then `yarn release` again → dev variant back, no prebuild in between.

## Plan: Files to modify

- `scripts/dev-variant.init.gradle` (new)
- `scripts/dev-variant-res/values/dev_variant.xml` (new)
- `scripts/lib/build-tools.js`
- `scripts/build-install-android.js`
- `scripts/deeplink.js`
- `.agents/skills/soli-testing/SKILL.md`
- `.agents/skills/soli-release/SKILL.md`
- `build-android.sh` (guard only, added during implementation)

## Files actually modified

- `scripts/dev-variant.init.gradle` (new) — the switch: applicationId suffix + extra res folder for the `release` build type.
- `scripts/dev-variant-res/values/dev_variant.xml` (new) — `app_name` = "Soli Dev", `iconBackground` = `#7E57C2`.
- `scripts/lib/build-tools.js` — passes the init script in `buildReleaseApk`; new `ANDROID_PACKAGE_NAME` / `ANDROID_MAIN_COMPONENT` used by install verification and the launcher; `ANDROID_PACKAGE_NAME` exported.
- `scripts/build-install-android.js` — `--auto-solve` force-stop targets the dev package.
- `scripts/deeplink.js` — Android force-stop + `am start` target the dev component (iOS untouched).
- `build-android.sh` — store-identity guard on the finished AAB.
- `.agents/skills/soli-testing/SKILL.md` — intro, Android build bullet, Android adb recipes, data guardrail ("dev variant only"), App Links note, two troubleshooting rows.
- `.agents/skills/soli-release/SKILL.md` — store-identity bullet in the Android build section, smoke-test sentence.

No app code, no `app.json`, no plugin, nothing under `android/`.

## Intermediary learnings

- **Init script beats config plugin here.** `androidComponents.finalizeDsl { android -> ... }` from an init script (inside `plugins.withId('com.android.application')`) worked first try on AGP 9.2.1 / Gradle 9.4.1: `android.defaultConfig.applicationIdSuffix = '.dev'` and `android.sourceSets.getByName('release').res.srcDir(...)`.
- **Resource override**: a `release` source-set folder overrides `src/main/res/values` entries by name (`app_name`, `iconBackground`) without a duplicate error; `resValue` would collide.
- **The namespace does not follow the applicationId**: the activity is `ch.karimattia.soli.dev/ch.karimattia.soli.MainActivity`. The shorthand `<pkg>/.MainActivity` no longer resolves — every script/recipe needs the full component.
- **Switching dev ↔ store is cheap**: dev build → `bundleRelease` without the script: 25 s (38 tasks executed); back to the dev APK: 9 s Gradle, 15 s for the whole `yarn release`. Gradle re-merges manifest/resources because the applicationId and res folders are task inputs; native outputs are reused.
- **The first dev build after this change took 8 min** (370 tasks executed) — it ran on top of the dependency-upgrade session's changes and an aborted build, so that number says little about the variant itself.
- **App Links**: `pm get-app-links` → store app `karimattia.ch: verified`, dev app `karimattia.ch: 1024` (not verified; the dev id is not in assetlinks.json). Tapped https deal links therefore keep opening the store app. `soli://` is registered by both: a link fired without a package would show a chooser.
- **minSdk**: `dumpsys` shows `minSdk=32` for the Play-delivered store app but `minSdk=24` for the local APK; the generated project has no override (`rootProject.ext.minSdkVersion`, RN default 24). So the 32 is what Play's per-device APK reports, not the project's minSdk. Consequence for this feature: the purple background is the adaptive icon (API 26+); the legacy mipmap tiles for API 24/25 keep the green tile. Irrelevant on Karim's phone (Android 16).
- **grep -q under `pipefail`**: the first draft of the AAB guard used `unzip -p ... | grep -q`; a HIT makes grep exit early, unzip dies with SIGPIPE and `pipefail` turns the hit into "not found". The guard collects the matches instead (`grep -ao | sort -u`) and compares them with the one expected id.

## Identified issues

| # | Issue | Status |
|---|---|---|
| 1 | First `yarn release` of the dev variant: Gradle OK, `adb install -r` failed once with an EMPTY reason (`adb: failed to install ...:`), phone was dozing. A manual `adb install -r` 1 min later succeeded, and the next full `yarn release` passed end to end. `installReleaseApk` only retries on known connection markers, so an empty reason is not retried. | Open — see Follow-up 2 |
| 2 | Another session started `yarn release` while this change was half-way (it picked up the new init script, then stopped after ~1 min); its preflight also killed a Gradle manifest task of this session. No damage. | Closed (note only) |
| 3 | The store-path check left an arm64-only AAB at the default upload path (`android/app/build/outputs/bundle/release/app-release.aab`, which `yarn submit:android` reads). | Fixed — moved out of the repo right after the check |

## Testing

Cheap gates (2026-12-15): `yarn typecheck` OK · `yarn lint` OK · `yarn jest` 51 suites / 606 tests passed.

Phone (A065, Android 16, `192.168.1.12:5555`):

| Check | Result |
|---|---|
| `aapt2 dump badging` of the `yarn release` APK | `package: name='ch.karimattia.soli.dev' versionCode='18' versionName='1.2.1'`, `application-label:'Soli Dev'`, `color/iconBackground #ff7e57c2`, `color/splashscreen_background #ff416f57` (unchanged on purpose) |
| `adb shell pm list packages` | `ch.karimattia.soli` and `ch.karimattia.soli.dev` |
| Store app before/after | identical: versionCode 18, `firstInstallTime 2026-12-14 21:31:51`, `lastUpdateTime 2026-12-14 22:07:37`, installer `com.android.vending`, signature `fce15d50` |
| Dev app | versionCode 18, signature `27ccb44b` (upload key), first install 2026-12-15 00:09:23; data kept across the second install |
| Launcher (Nova app search, "New/Updated") | "Soli Dev" purple next to "Soli" green — screenshot `dev_icons.png` (session scratchpad, not kept in the repo) |
| `yarn deeplink 'soli:///' --cold` | `LaunchState: COLD`, `Activity: ch.karimattia.soli.dev/ch.karimattia.soli.MainActivity`, no chooser; top resumed activity = dev app — screenshot `dev_app.png` (scratchpad; fresh deal, 0 moves = empty data) |
| `yarn release` end to end (second run) | `Install verified: versionCode 18`, launch OK, 15 s total |

Store path (no upload, nothing sent anywhere):

- Same Gradle call as `build-android.sh` (`bundleRelease` + `limit-native-jobs.init.gradle`, **without** the dev script), arm64-only to reuse the native outputs, run directly after a dev build with no prebuild: `BUILD SUCCESSFUL in 25s`.
- Bundle contents (base module repacked as a proto APK for `aapt2`): `package: name='ch.karimattia.soli'`, `application-label:'Soli'`, `color/iconBackground #ff416f57`, `string/app_name "Soli"`. Guard expression on that bundle: only `ch.karimattia.soli` (8 hits), no `.dev`, no "Soli Dev".
- Not done: a full four-ABI `yarn build:android` (cold native build for three more ABIs at one compile job; the ABI set does not affect id/label/icon). The new guard runs on the next real store build.

## Follow-ups

| # | What | Pros | Cons | Recommendation |
|---|---|---|---|---|
| 1 | `yarn deeplink --store` to fire links at the store app | Handy for checking a Play-delivered build | A slip sends test links (reset, seed history) into Karim's real data | Skip; use the raw `adb shell am start ... ch.karimattia.soli/.MainActivity` on purpose when needed |
| 2 | Retry `adb install` once when it fails with an empty reason | Would have saved one manual step (issue 1) | Seen once; could hide a real failure for a few seconds | Do it if it shows up a second time |
| 3 | "DEV" ribbon on the icon artwork | Also distinguishable with themed (monochrome) icons | New image assets + a second mipmap set | Skip; label + colour are enough |
| 4 | iOS dev variant | Symmetry | iOS testing runs on the simulator, no store app there | Skip |
| 5 | Mention the dev variant in AGENTS.md ("Commands": `yarn release` installs `ch.karimattia.soli.dev` next to the store app) | Orchestrators learn it without opening the skill | One more line | Do it (proposal, AGENTS.md not edited here) |
