# Android sheet accessibility (I8) and Demo sheet width (I12)

## User prompt

1. "Can you tell me what even talkback is and which chat should fix that? Can you send me
   screenshots of all the issues so I can figure out what I should do?"
2. "Yes, fix it"

Orchestrator brief (2026-12-22), shortened: on Android the React Native content inside the Expo
UI bottom sheets is missing from the accessibility tree (I8 of
`docs/product/dependency-upgrades-2026-12/dependency-upgrades-2026-12.md`), so TalkBack users
cannot reach the title, board preview, Retry or Share in the History sheet. Find the cause, fix
it with the smallest change (app-side, then a version bump, then a `yarn patch`; anything bigger:
stop and report), prove it on the phone, fix I12 (Demo sheet wider than the screen) if small.
Limits: dev app only, no TalkBack, no phone settings, no commits, nothing posted upstream.

## Summary

- **I8 is not a bug in Soli, Expo UI or React Native. It is a measurement artifact of the test
  phone.** The sheet's React Native content IS in the Android accessibility tree. Since
  2026-11-25 the phone runs the FluidVoice dictation app, which is an enabled accessibility
  service. While any accessibility service is enabled, Jetpack Compose deliberately marks the
  `AndroidView` holder that hosts non-Compose content as "not visible to user" (so that screen
  readers do not focus the holder itself), and `uiautomator dump` — and agent-device, which
  reads the same way — skip a node with that flag together with its whole subtree.
- Proven on the phone with the unchanged build of 2026-12-22 00:57: opening the sheet while
  FluidVoice's service is suspended makes `uiautomator dump` and `uiautomator dump --compressed`
  list the title, status, details, board preview cards, `Retry this deal` and `Share this deal`
  with correct bounds; `press 'label="Retry this deal"'` works. The dumper's own log names the
  one node it skipped in the normal case: the holder, `visible: false`.
- **No code change for I8** (comment in `components/AppSheet.tsx` only). A patch that removes
  Compose's flag would change real screen-reader behaviour to please a test tool.
- **A real TalkBack listen was not done** (not allowed in this run). By Compose's design the
  children of the holder stay reachable; a 2-minute check by Karim would close the last gap
  (Follow-up F1).
- **I12 fixed, on both platforms**: the Demo sheet content now sets its width (window width
  - 32), like the History sheet, and drops its own side padding. All 5 + 2 + 3 + 3 buttons and
  the headers are on screen with full labels. New finding: the same overflow existed on iOS
  (the December test had skipped the Demo sheet there); the fix covers it.
- `yarn ios` was broken in this working tree, independent of this change (S4: stale Xcode
  cache). Fixed 2026-12-22 22:18; the simulator app now carries this change.
- Testing skill: sheet rows rewritten (cause + the recipe that makes labels work).

## Description

"TalkBack" is Android's built-in screen reader: it reads the screen aloud for blind users and
moves through the elements an app publishes in its accessibility tree. Test tools
(`uiautomator dump`, agent-device snapshots) read the same tree, which is why a missing sheet in
a test dump looked like a screen-reader gap.

`components/AppSheet.tsx` is the only sheet wrapper: Expo UI's universal `BottomSheet` (Material
3 `ModalBottomSheet` in its own dialog window) with `RNHostView matchContents` around the React
Native content. `RNHostView` puts the React Native view into Compose through `AndroidView`.
Users: the History preview sheet and the dev-only Demo sheet.

## Acceptance Criteria

| # | Criterion | Result |
|---|---|---|
| A1 | The cause of I8 is identified with evidence | Done (see "Cause of I8") |
| A2 | With the History sheet open in the dev app, `uiautomator dump` lists title, Retry and Share with labels, clickable, correct bounds; `--compressed` too | Met with the sheet opened while other accessibility services are suspended (recipe below). NOT met for a sheet opened normally while FluidVoice's service is on — by Compose's design, not fixable in the app without changing screen-reader behaviour |
| A3 | Touch, system Back, scrim tap, swipe-down still work | Met (A6, A7, A8, A11) |
| A4 | iOS behaves as before | History sheet: met (I3). Demo sheet: better than before (I1 -> I2). Checked with a swapped JS bundle; Demo sheet re-checked on the fresh build of 22:17 |
| A5 | I12: all Demo sheet buttons reachable on Android | Met (A10), also on iOS (I2) |

## Cause of I8

1. Compose UI 1.12.1 (`androidx.compose.ui:ui-android`, pulled in by `@expo/ui`),
   `AndroidComposeView.addAndroidView`, sets an accessibility delegate on every `AndroidView`
   holder. Source (androidx-main, same in the 1.12.1 bytecode, checked with `javap`):

   ```kotlin
   // Prevent TalkBack from trying to focus the AndroidViewHolder.
   // This also prevents UIAutomator from finding nodes, so don't
   // do it if there are no enabled a11y services (which implies that
   // UIAutomator is the one requesting an AccessibilityNodeInfo).
   if (composeAccessibilityDelegate.isEnabled) {
       info.isVisibleToUser = false
   }
   ```

   `isEnabled` = `accessibilityManager.isEnabled && enabledServices.isNotEmpty()`; the service
   list is cached per Compose view and only re-read when the accessibility on/off state or
   touch exploration changes.
2. The phone has an enabled accessibility service since 2026-11-25:
   `settings get secure enabled_accessibility_services` ->
   `app.fluidvoice/.service.InsertAccessibilityService` (FluidVoice 0.1.19, `firstInstallTime
   2026-11-25 21:04:54`). The last snapshots that still listed the sheet buttons are from
   2026-10-18 (`.test-artifacts/tamagui-removal/android/before/android-a11y-history-sheet.txt`:
   `[button] "Retry this deal"`, `[button] "Share this deal"`), before FluidVoice existed on the
   phone. That is the whole "regression": nothing in the app or its dependencies changed it,
   which is why the four compare builds of 2026-12-21 (E1-E4) all showed the same gap.
3. `uiautomator dump` skips every child whose `isVisibleToUser()` is false and logs it. With the
   History sheet open (unchanged build), logcat shows exactly one skipped node
   (`before-history-sheet-dumper-logcat.txt`):
   `Skipping invisible child: … boundsInScreen: Rect(42, 1688 - 1038, 2286); … className: qw6; …
   importantForAccessibility: true; visible: false`. `qw6` is
   `androidx.compose.ui.viewinterop.ViewFactoryHolder` in the R8 mapping
   (`android/app/build/outputs/mapping/release/mapping.txt`), and the rectangle is the sheet's
   content area. So the holder is in the tree at the right place; only the flag hides it.
4. Counter-test, same build, no setting changed: `adb shell uiautomator events` holds a
   UiAutomation connection, and Android suspends the other accessibility services while one is
   connected (`dumpsys accessibility`: `Bound services:{}`). A sheet opened in that state caches
   an empty service list, the holder stays visible, and after ending `uiautomator events`
   (FluidVoice is bound again at once) both dump forms list the full content, 0 skipped nodes.
   agent-device then finds and presses `label="Retry this deal"`.

Not the cause (checked by reading): `pointerEvents="none"` on the sheet's `Host`, the
`TouchDispatchingRootViewGroup` wrapper in `RNHostView.kt`, react-native-screens, any
`importantForAccessibility` / `accessibilityElementsHidden` / `aria-hidden` in the app (there is
none).

Confidence: very high for "why the dumps are empty" (source + bytecode + dumper log + counter-test
on the device). High, but not verified by ear, for "TalkBack users can reach Retry / Share":
that is what the flag is designed for (TalkBack skips the holder and walks its children, which
report `visible: true` — they appear in the dumps as soon as the holder is passed), and it is
how every Compose screen with an embedded `AndroidView` (WebView, map, ad) works.

Store build 1.2.1 (18): same Compose code, so on this phone a test dump of its sheet would look
the same (not checked on the store app, by instruction). Its TalkBack users are affected exactly
as much as the dev build's: most likely not at all.

## Possible approaches

| # | Approach | Pros | Cons | Verdict |
|---|---|---|---|---|
| 1 | No product change; document the cause; teach the testing skill the suspend recipe | Zero risk for real screen-reader users; test labels work again when needed | The acceptance criterion "dump lists the content" holds only with the recipe | **Chosen** |
| 2 | `yarn patch` `@expo/ui` (`RNHostView.kt`): replace the holder's accessibility delegate so it never sets `isVisibleToUser = false` | Plain dumps would list the content with FluidVoice on | Reverts a deliberate Compose decision for all users to please a test tool; TalkBack may then stop on the empty holder; not verifiable without TalkBack; a patch to carry through every `@expo/ui` bump | Rejected |
| 3 | Disable FluidVoice's accessibility service during test sessions | Plain dumps work | A phone setting on Karim's main phone; dictation stops working meanwhile | Karim's call, not needed |
| 4 | Replace the sheet (RN `Modal`, another library) | Content would be plain RN views | Much bigger than the problem; there is no product bug | Rejected |

## Open questions to the user

| # | Question | Options | Recommendation |
|---|---|---|---|
| Q1 | Do you want to confirm by ear that TalkBack reaches Retry / Share? | (a) Yes: Settings -> Accessibility -> TalkBack on, open History, tap a row, swipe right through the sheet, listen for "Retry this deal, button" and "Share this deal, button", double-tap one; TalkBack off again. 2 minutes. (b) No, accept the reasoning | (a) once before the public launch: it is the only part that could not be measured |
| Q2 | Board preview for screen readers: every visible card is three text nodes (rank, suit, suit), e.g. "8", "♠", "♠" — 21 swipes for 7 cards before Retry | (a) one label for the whole preview ("Board preview, 7 columns") or hide it from accessibility; (b) leave | (a) as a small follow-up (F2); not done here (out of scope) |

## UX/UI Considerations

Demo sheet (dev-only): five equal buttons in the first row, the Celebration chips scroll
horizontally inside the sheet width, content starts 16 from the sheet edge like the History
sheet (the sheet's own 18 of side padding on top of Expo UI's 16 cut "Clear seeded" to
"Clear seed…" on Android and two labels on iOS, so it was removed).

## Components

Unchanged: `AppSheet`, `AppButton`. No new component.

## Simplification ideas

- `AppSheet` could pass `matchContents={{ vertical: true }}` (width from the sheet, height from
  the content) so that neither sheet needs its own `width`. Not done: it changes how the shipped
  History sheet is sized on both platforms for a dev-sheet bug; the explicit width is the pattern
  already used and tested. Follow-up F3.

## Steps to implement

| # | Step | Status |
|---|---|---|
| 1 | Read the native sources (`RNHostView.kt`, `ModalBottomSheetView.kt`, `HostView.kt`, universal `BottomSheet`), the app side, the old artifacts | DONE 2026-12-22 |
| 2 | Hypothesis: Compose hides the `AndroidView` holder while an accessibility service is enabled; check the phone | DONE: FluidVoice service enabled since 2026-11-25 |
| 3 | Prove on the phone without a build: dumper log + suspended-services counter-test | DONE |
| 4 | Decide the I8 fix | DONE: no product change (approach 1), comment in `AppSheet.tsx` |
| 5 | I12: explicit width on the Demo sheet content | DONE (`app/(tabs)/index.tsx`) |
| 5b | I12: remove the Demo sheet's own side padding (labels were cut) | DONE after the first device check |
| 6 | Gates: typecheck, lint, format:check, jest | DONE: green after each code edit (51 suites / 606 tests) |
| 7 | Android build + device test (History sheet, Demo sheet, light + dark, dismiss gestures, Retry, Share) | DONE, 2 builds (21:26 width, 21:51 padding), all pass |
| 8 | iOS simulator check (JS change in the Demo sheet) | DONE by bundle swap (pass); real `yarn ios` build passes since 22:18 (S4), Demo sheet re-checked on it |
| 9 | Testing skill rows; I8 / F9 / I12 / F4 in the December plan | DONE |

## Plan: Files to modify

- `components/AppSheet.tsx` (comment)
- `app/(tabs)/index.tsx` (Demo sheet width)
- `.agents/skills/soli-testing/SKILL.md`
- `docs/product/dependency-upgrades-2026-12/dependency-upgrades-2026-12.md`

## Files actually modified

| File | Change |
|---|---|
| `app/(tabs)/index.tsx` | Demo sheet content gets `width: window width - 32` and loses its own side padding (I12); comments say why; the "still open on Android" note is gone |
| `components/AppSheet.tsx` | Comments only: sheet content must set its width; why test dumps do not list the sheet content while an accessibility service is enabled |
| `.agents/skills/soli-testing/SKILL.md` | History sheet row (cause + coordinates + the suspend recipe for labels), `uiautomator dump` gotcha (stale file, "Skipping invisible" log), Demo sheet troubleshooting row, new row for the `exsqlite3` iOS build failure with the JS-bundle swap |
| `docs/product/dependency-upgrades-2026-12/dependency-upgrades-2026-12.md` | I8 closed as a test artifact, I12 fixed, F9 done, F4 reduced; update line in the status block |
| `docs/product/android-sheet-accessibility/android-sheet-accessibility.md` | this plan |

No dependency, lockfile, native or patch change. Nothing committed or staged.

## Intermediary learnings

- 2026-12-22: `uiautomator dump` logs every node it leaves out (`adb logcat -d | grep
  "Skipping invisible"`). That one line would have answered I8 on 2026-12-21 without four
  compare builds.
- 2026-12-22: a UiAutomation connection without the "don't suppress" flag (`uiautomator dump`,
  `uiautomator events`) suspends all other accessibility services while it is connected;
  agent-device's snapshot helper does not (FluidVoice stays bound during its sessions).
- 2026-12-22: `adb shell uiautomator dump` fails without a clear error while agent-device's
  snapshot helper is alive, and the old `/sdcard/*.xml` is then read again. Delete the file
  first and check for "dumped to".
- 2026-12-22: `RNHostView matchContents` (both axes) measures the React Native child without a
  width limit; on Android Compose then centres the over-wide box. Sheet content needs an
  explicit width.
- 2026-12-22: `scripts/android-ready.sh --keep-awake` reported "was 600000" at 21:14 and the
  setting read 60000 seven minutes later: something on the phone resets the screen timeout.
- 2026-12-22: on iOS an explicit content width larger than the sheet's slot is harmless: the
  iOS 27 sheet floats 8 pt inside the screen edges, the slot is about 355 pt on a 402 pt
  screen, and the 370 pt content is laid out at slot width (History and Demo sheet alike).
- 2026-12-22: a JS-only change can be checked on the simulator without a native build:
  `expo export:embed --platform ios --dev false …`, compile with
  `ios/Pods/hermes-engine/destroot/bin/hermesc -emit-binary -O`, copy over `main.jsbundle` in
  the installed app (`xcrun simctl get_app_container booted ch.karimattia.soli app`), relaunch.
  Valid only while the dependencies are the ones the installed binary was built from.
- 2026-12-22: `expo-sqlite`'s podspec copies `vendor/sqlite3/sqlite3.{c,h}` into
  `node_modules/expo-sqlite/ios/` during `pod install`. A `yarn install` that re-creates
  `node_modules` after the last pod install removes them again (here: pods 00:10, the E4
  restore of `node_modules` 00:50).

## Identified issues

| # | Issue | Status |
|---|---|---|
| S1 | I8 (sheet content "missing" from the accessibility tree) | CLOSED as a test artifact, cause above; TalkBack listen open (Q1 / F1) |
| S2 | I12 (Demo sheet wider than the screen) | FIXED, see Testing |
| S3 | History board preview is verbose for screen readers (three text nodes per card) | OPEN, Q2 / F2 |
| S4 | **`yarn ios` fails** (incremental, 2026-12-22 21:36 and 21:43): 63 errors `cannot find 'exsqlite3_…' in scope` in `node_modules/expo-sqlite/ios/*.swift`. First run: `sqlite3.{c,h}` were missing from `node_modules/expo-sqlite/ios/` (see learnings). `cd ios && pod install` put them back (the public header symlink resolves), the second run failed with the same errors; the log shows no compile of `sqlite3.c`. Not caused by this change (JS only; pods and `node_modules` date from the December work). Cause: while `sqlite3.h` was missing, the umbrella header resolved to the SDK's own `sqlite3.h`, and Xcode kept that dependency scan in the SHARED `DerivedData/ModuleCache.noindex` (`ExpoSQLite-*.pcm` + `SQLite3-*.pcm` in one folder, dated to the failed build). Deleting only `DerivedData/Soli-*` was not enough (third failure: `_Builtin_stdarg is needed but has not been provided`) | FIXED 2026-12-22 22:18: deleted those `.pcm` files, `SDKExplicitPrecompiledModules/SQLite3-*.pcm` and `DerivedData/Soli-*`; `yarn ios` then passed (11 m 46 s, `ios/` kept) |
| S5 | The simulator app still carries the JS of 2026-12-22 00:18 (original bundle restored after the check), so its Demo sheet shows the old overflow until the next successful `yarn ios` | RESOLVED by the 22:17 build |

## Testing

Artifacts (git-ignored, `.gitignore` line 66): `.test-artifacts/android-sheet-accessibility/`.
File names: `before-*` = unchanged build of 2026-12-22 00:57, sheet opened normally;
`recipe-*` = same unchanged build, sheet opened with FluidVoice's service suspended;
`first-cut-*` = build of 2026-12-22 21:26 (Demo sheet width only); `after-*` / `final-*` =
build of 21:51 (width + no side padding; the `after-history-*` and `after-retry-*` files are
from the 21:26 build, the History code is the same in both); `ios-*` = simulator;
`*-uiautomator.xml` / `*-uiautomator-compressed.xml` are the two dump forms.

Screenshots to look at: `after-history-sheet-light.png`, `after-demo-sheet-light.png`
(Android), `ios-after-demo-sheet.png`, `ios-before-demo-sheet.png`.

Gates (21:24 and again 21:50 local, after the last code edit): `yarn typecheck`, `yarn lint`,
`yarn format:check`, `yarn jest` (51 suites / 606 tests) — green.

### Android (A065, Android 16, dev app `ch.karimattia.soli.dev`, serial `192.168.1.12:5555`)

Builds: `yarn release` twice, 1 m 27 s (`updated 2026-12-22 21:26:52`) and 1 m 39 s
(`updated 2026-12-22 21:51:37`), `Install verified: versionCode 18`, no "Killed competing build
process" line. The store app was not touched
(`lastUpdateTime 2026-12-14 22:07:37` before and after). No other build, device lock or
agent-device session was present.

| # | Test | Result | What was seen |
|---|---|---|---|
| A1 | History sheet opened normally, `uiautomator dump` (before, and again on the new build) | as known | 13 nodes (compressed 10): only `Close sheet` and `Drag handle` carry a label. Dumper log: one node skipped, class `qw6` = `ViewFactoryHolder`, `Rect(42, 1688 - 1038, 2286)`, `visible: false` |
| A2 | History sheet opened with FluidVoice's service suspended, full dump | PASS | 31 nodes (solved deal) / 73 nodes (deal with cards): `Deal VO56-FEZI`, `Solved`, the details line, `Retry this deal` (Button, clickable, focusable, `[42,2066][531,2160]`), `Share this deal` (`[549,2066][1038,2160]`), plus the preview's cards; bounds match the screenshot; 0 skipped nodes |
| A3 | Same, `uiautomator dump --compressed` | PASS | 18 / 39 nodes, same labelled nodes |
| A4 | Same, agent-device | PASS | `snapshot -i` lists `[button] "Retry this deal"` and `"Share this deal"`; `press 'label="Retry this deal"'` taps (287, 2113) and lands on Play, Moves 0 |
| A5 | The listing survives lock + unlock of the phone and FluidVoice being bound again | PASS | dump repeated about 4 minutes later (the phone had locked in between), same 31 nodes |
| A6 | Dismiss: system Back, scrim tap, swipe-down (History sheet; old and new build) | PASS | app windows 2 -> 1 each time |
| A7 | Retry with a game in progress | PASS | dialog "Retry this deal?" / CANCEL / RETRY; CANCEL keeps the sheet open; RETRY -> Play, Moves 0, Stock 23 |
| A8 | Share | PASS | system share sheet (`com.android.intentresolver/.ChooserActivityLauncher`) with "Play this Klondike deal in Soli (Draw 1): https://karimattia.ch/soli/deal/…?draw=1"; closed with Back, nothing sent |
| A9 | Demo sheet before the fix | I12 reproduced | title and headers span the whole screen width with their text cut off; only the middle of each row is on screen (`5`; `Mid-game scrub` / `Near win`; `Last pass`; `Seed history`), 44 nodes skipped as off-screen (`recipe-demo-sheet-before-fix-light-*.xml`, `before-demo-sheet-light.png`) |
| A10 | Demo sheet after the fix, light (final build) | PASS | all 5 + 2 + 3 buttons, `Random` + chips, `Undo hint` / `Seed history` / `Clear seeded` inside `[42,…][1038,…]`, every label complete; chips scroll sideways inside the sheet; a tap on `Undo hint` closes the sheet. (First cut, width only: content inside `[89,…][991,…]` and "Clear seeded" cut to "Clear seed…" — hence step 5b) |
| A11 | Demo sheet after the fix: Back, scrim tap, swipe-down | PASS | windows 2 -> 1 each time |
| A12 | Dark mode (`cmd uimode night yes`, restored to `no`): Demo sheet and History sheet | PASS | same node lists and bounds; colours as before (`after-*-dark.png`) |
| A13 | History sheet on the final build | PASS | recipe dump: `Deal 5PR3-NDRU`, `Retry this deal`, `Share this deal`, same bounds; Back dismisses |

Node lists, History sheet (deal with cards), full dump:

| Opened normally (before) | Opened with the service suspended |
|---|---|
| `Close sheet` (clickable) | `Close sheet` (clickable) |
| `Drag handle` | `Drag handle` |
| — | `Deal PZ6U-C26R` (text) |
| — | `Incomplete` (text) |
| — | `Today, 00:57 · 80 moves · 0:00 · Draw 1` (text) |
| — | 7 cards x 3 text nodes (`8` `♠` `♠`, `2` `♦` `♦`, …) |
| — | `Retry this deal` (Button, clickable) + text `Retry` |
| — | `Share this deal` (Button, clickable) + text `Share` |

Phone state left as found: light mode, screen timeout 60000 ms, FluidVoice service enabled and
bound, no `uiautomator` process, device lock removed, dev app in the background. Dev-app data
changed: seeded history rows added, a few test games recorded.

### iOS (iPhone 17 Pro simulator, iOS 27.2)

First checked without a native build (S4): the app built and installed on 2026-12-22 00:18
(same dependencies as today) with its `main.jsbundle` replaced by a bundle exported from the
current tree; the original bundle was put back afterwards (md5 equal) and the simulator shut
down as it was found.

| # | Test | Result | What was seen |
|---|---|---|---|
| I1 | Demo sheet, old JS (before) | I12 exists on iOS too | only `5`, `Last pass`, `Seed history` and three chips on screen, 55 elements off-screen (`ios-before-demo-sheet.png`) |
| I2 | Demo sheet, new JS | PASS | title, headers and all buttons inside x 42-679 of 721, full labels; `Undo hint` tap closes the sheet; swipe-down dismisses (`ios-after-demo-sheet.png`) |
| I3 | History sheet, new JS | PASS, as before | opens at content height; tree lists `Deal PZ6U-C26R`, `Incomplete`, the details line, the cards, `Retry this deal`, `Share this deal`; scrim tap dismisses (`ios-after-history-sheet.png`) |

### Not tested

- **TalkBack itself** (not allowed in this run): whether the screen reader reads the sheet and
  activates Retry / Share. F1.
- The store app `ch.karimattia.soli` (not opened, by instruction).
- iOS dark mode, iOS Retry / Share taps (History code is
  unchanged; last tested 2026-12-21).
- A phone without any accessibility service: there a plain dump should list the content without
  the recipe (that is the 2026-10-18 state); not reproducible on this phone without changing a
  setting.

## Follow-ups

| # | Follow-up | Pros | Cons / trade-off | Recommendation |
|---|---|---|---|---|
| F1 | Karim: one TalkBack listen on the History sheet (Q1) | Closes the only unmeasured part | 2 minutes on the phone | Do before the public launch |
| F2 | Give the History board preview one accessibility label, or hide it from accessibility (Q2) | Retry / Share are two swipes away instead of twenty | Small change in `BoardPreview`, needs the translation skill for the label | Small, next UI round |
| F3 | `AppSheet`: `matchContents={{ vertical: true }}` and drop the `width` from both sheets | Width handled once; also correct on tablets, where Material caps the sheet at 640 dp | Changes the sizing path of the shipped History sheet on both platforms; needs a device pass | Worth it with the next sheet change |
| F4 | Optional upstream note to `expo/expo` (docs only): "RNHostView content is hidden from UIAutomator-based tools while an accessibility service is enabled" — draft below | Saves other teams the same hunt | It is Compose behaviour, Expo can only document it | Low priority; nothing was posted |

### Draft for F4 (not posted)

> **Docs: content hosted with `RNHostView` is invisible to UIAutomator-based tools (Appium,
> Maestro, `uiautomator dump`) while any accessibility service is enabled**
>
> `@expo/ui` 58.2.0, Android 16. React Native content inside `RNHostView` (for example in the
> universal `BottomSheet`) is hosted through Compose's `AndroidView`. Compose marks the
> `AndroidView` holder `isVisibleToUser = false` whenever an accessibility service is enabled
> (`AndroidComposeView.addAndroidView`, "Prevent TalkBack from trying to focus the
> AndroidViewHolder. This also prevents UIAutomator from finding nodes …"). On a device with
> such a service (a dictation or password-manager app is enough) UI tests cannot find anything
> inside the host; `uiautomator dump` logs "Skipping invisible child" for the holder. Not a bug
> in Expo UI — a note in the `RNHostView` docs would help. Workaround for tests: open the
> screen while a UiAutomation connection without `FLAG_DONT_SUPPRESS_ACCESSIBILITY_SERVICES`
> is active, or test on a device with no accessibility service enabled.
