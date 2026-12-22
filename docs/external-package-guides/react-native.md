# React Native Guide

Last refreshed: 2026-12-14 (RN 0.88.2)

## Scope

- Package/tool: `react-native`
- This is the canonical Soli guide for this package or tool.
- Add future source refreshes here instead of creating task- or feature-prefixed guide files.

## Current guidance

Use this for React Native version compatibility and upgrade notes. The app moved from
RN 0.86.0 (Expo SDK 57) to RN 0.88.0 (Expo SDK 58) on 2026-10-17; native validation
remains required for upgrade work.

RN primitives are the UI layer since the 2026-10-18 Tamagui removal. Screens do not style raw
`Text`/`Pressable` where a wrapper exists: `components/AppText.tsx` (RN `Text` + theme colour
from `usePalette()`; variants `body` 15/23/400, `caption` 14/23 muted, `title` 16/700, `plain`
= colour only), `components/AppButton.tsx` (RN `Pressable`, 36 px / radius 7 / pressed
background+border, `accessibilityRole="button"`), `src/theme/tokens.ts` (`PALETTE` light/dark
literals, `usePalette()` on `useColorScheme()`, `SPACE` = the former `$1..$5` space tokens).
Layout is RN `View` + `StyleSheet` (`flexDirection: 'row'`, numeric `gap`); no Stack/Row wrapper
on purpose. `TextStyle.fontWeight` is a literal union — type weight constants `as const`.

## Detailed guidance

The sections below are the definitive combined notes for this package or tool. Keep version-specific context when it affects compatibility, but update this single file instead of adding task- or feature-prefixed guides.

### RN 0.88.0 -> 0.88.2 (2026-12-14, Expo 58.1.3's pinned version)

Sources: https://github.com/facebook/react-native/blob/main/CHANGELOG.md (v0.88.1),
https://github.com/facebook/react-native/releases/tag/v0.88.2. Patch releases, no JS API change.
`@react-native/jest-preset` follows at `^0.88.2`. Items that can show on Soli's screens:

- 0.88.1 Yoga: flex-shrink blow-up with tiny positive float residuals fixed; measured text keeps
  its pixel size when rounding to the pixel grid (card ranks, HUD badges — expect identical or
  sub-pixel-different layout).
- 0.88.1 iOS: React Native's C/C++/Obj-C is compiled with `-O2` instead of `-Os` in Release
  (speed over size; the iOS binary may grow slightly); text without a background colour no
  longer draws a transparent background; `StatusBar` style/visibility works on iOS 27 with
  `UIViewControllerBasedStatusBarAppearance = YES`; safe-area offset fix for views with a
  `filter`.
- 0.88.1 Android text: wrong measured width after reapplying `fontVariationSettings` on a
  reused `Paint`; underline/strikethrough crash past a truncated layout.
- 0.88.2 all platforms: `RuntimeScheduler` deadlock when a task destructor schedules work during
  error cleanup; the touch responder is released when a touch ends after its view unmounted
  (cards are RN `Pressable`s — `CardVisual.tsx` — that can unmount mid-touch when a tap moves
  them, so this is the fix closest to the board).
- 0.88.2 Android: last text line no longer disappears on Android 15+ when glyphs overhang their
  advance; text decorations redraw after frame-neutral updates; `addViewAt` crash with
  `startViewTransition`; removing `accessibilityValue` no longer drops `accessibilityLabel`;
  `fetch` responses are not Base64-encoded for DevTools without a debugger.
- 0.88.2 iOS: `NativeDeviceInfo.getConstants` data race crash; `RCTInstance` invalidation
  deadlock; recycled view containers reconciled before Fabric unmount ownership checks.
- RN 0.89 (2026-12-09) is SDK 59's version — not adopted, see `expo.md`.

### SDK 58 React Native Notes (RN 0.86 -> 0.88, skipping 0.87)

- Package: `react-native`
- Retrieved: 2026-10-17
- Primary docs:
  - https://reactnative.dev/blog/2026/08/11/react-native-0.87
  - https://reactnative.dev/blog/2026/10/19/react-native-0.88
  - https://expo.dev/changelog/sdk-58
  - https://reactnative.dev/docs/strict-typescript-api

#### Target facts

- Expo SDK 58 pins `react-native@0.88.0` (stable on npm 2026-10-15 14:08 UTC). SDK 57
  skipped nothing; SDK 58 skips RN 0.87, so both release notes apply.
- Hermes V1 is the engine (`260318099.0.4`); the Hermes V1 memory regression from
  RN 0.86.0/0.86.1 is fixed.
- Toolchain minimums from RN 0.87: Node 22.13+, Kotlin 2.0+, `compileSdk`/`buildTools` 37,
  AGP 9 supported (default in the SDK 58 template), Metro 0.87.

#### RN 0.87 breaking changes and whether Soli is affected

| Change | Soli |
| --- | --- |
| Strict TypeScript API is the default (`react-native/Libraries/*` deep imports no longer typed) | Not affected: no deep imports in `app/`, `components/`, `src/`; `expo/tsconfig.base` already set `customConditions: ["react-native"]` |
| `InteractionManager` removed | Not used (`expo-router@57` used it internally; `58` does not) |
| `Touchable` root export, `Modal animated`, `StatusBar backgroundColor/translucent/networkActivityIndicatorVisible`, `NativeMethods` types, boolean `keyboardShouldPersistTaps` removed | Not used (`StatusBar` comes from `expo-status-bar`) |
| `useColorScheme()` returns `ColorSchemeName \| null`, never `'unspecified'` | Already typed for `null` (`app/_layout.tsx`, `components/Provider.tsx`, `FeltBackground.tsx`, `useKlondikeGame.ts`) |

#### RN 0.88 notes

- "No user-facing breaking changes" (third release in a row).
- W3C `EventTarget` dispatch is on by default; `ScrollView` programmatic scrolls no longer
  cancel touches in enclosing scroll views; variable font support; `ArrayBuffer` for Java
  TurboModules.
- iOS: UIKit scene life cycle (`SceneDelegate`) is generated by Expo prebuild; cold-start
  deep links route through it (smoke `yarn deeplink --ios --cold`).
- Runtime deep imports that third parties still use exist in 0.88:
  `Libraries/Renderer/shims/ReactFabric.js` (`@tamagui/portal`, wrapped in try/catch) and
  `Libraries/Utilities/codegenNativeComponent.js` (`react-native-svg`).
  `Libraries/Interaction/InteractionManager.js` is gone.

#### Expo-specific upgrade rule

Let `npx expo install --fix` pin `react-native`; never bump it independently of the Expo
SDK line. Native validation (fresh iOS simulator build and Android release build) remains
mandatory after any RN change.

### SDK 57 React Native Notes

- Package: `react-native`
- Retrieved: 2026-07-04
- Primary docs:
  - https://reactnative.dev/blog/2026/06/11/react-native-0.86
  - https://reactnative.dev/versions
  - https://reactnative.dev/docs/upgrading
  - https://docs.expo.dev/versions/latest/
  - https://expo.dev/changelog/sdk-57

## Target facts

- Soli enters the SDK 57 upgrade on `react-native@0.85.3`.
- Expo SDK 57 maps to React Native `0.86`.
- npm metadata reports `react-native@0.86.0` as the latest stable release.
- React remains `19.2.3` across Expo SDK 56 and SDK 57.
- Expo's latest SDK matrix keeps the minimum Node.js version at `22.13.x`.

## React Native 0.86 notes relevant to Soli

- React Native 0.86 has no user-facing breaking changes from 0.85.
- The release focuses on Android 15+ edge-to-edge fixes, React Native DevTools
  improvements, rendering/layout/animation fixes, accessibility fixes, and Android
  input/navigation/image fixes.
- Deprecations to watch for in app or dependencies:
  - `ViewUtil.getUIManagerType`
  - the second argument of `AppRegistry.setComponentProviderInstrumentationHook`
- Android BackHandler behavior changed only by adding an event object argument and fixing
  callback re-registration on API 36+. Existing callbacks that ignore the argument should
  continue to work.
- Safe areas, status/navigation bars, modals, keyboard behavior, Android back behavior,
  and animation-heavy gameplay should be smoke-tested on fresh native builds.

## Expo-specific upgrade rule

For Soli, do not independently pin React Native outside the Expo SDK 57 matrix. Let
`npx expo install expo@^57.0.0 --fix` align the supported RN version and then validate
with Expo Doctor plus native builds.

### SDK 55 React Native Notes

- **Package**: `react-native`
- **Retrieved**: 2026-03-02
- **Primary docs**:
  - React Native 0.83 release: https://reactnative.dev/blog/2026/01/21/version-0.83
  - Expo SDK 55 compatibility matrix: https://docs.expo.dev/versions/v55.0.0/

## Version Alignment for SDK 55
- Target `react-native@0.83.x` (Expo-managed exact alignment via `expo install --fix`)

## 0.83 Upgrade Notes Relevant to This Repo
- React Native team indicates no intentional user-facing breaking changes in 0.83.
- Internal platform and dependency updates still require full verification of animations, gestures, and navigation.
- For Expo projects, prefer Expo’s upgrade tooling over manual React Native template merges.

## Practical Verification Areas
- Gesture + animation interactions (`react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`)
- Navigation transitions and drawer behavior
- Web export compatibility (`react-native-web`)
- iOS/Android native build sanity checks

## Usage Notes
- Treat RN version updates as potentially behavioral even without explicit breaking API notes.
- Run both automated and smoke checks on gameplay flows after dependency alignment.

## Refresh check (2026-07-03)

- Status: historical SDK 55 / React Native 0.83 guide. Keep it as old-task context.
- Current repo state: Soli resolves `react-native@0.85.3`, which is the Expo SDK 56 React
  Native line.
- Current upstream: React Native 0.86 is now the latest stable release and Expo SDK 57 maps
  to React Native 0.86. RN 0.86 is reported by the RN team as having no user-facing
  breaking changes, with Android edge-to-edge and DevTools improvements.
- Superseding guide: use `react-native.md` for current SDK 56 facts.
- Sources:
  - https://reactnative.dev/blog/2026/04/07/react-native-0.85
  - https://reactnative.dev/blog/2026/06/11/react-native-0.86
  - https://docs.expo.dev/versions/latest/

### SDK 56 React Native Notes

- Package: `react-native`
- Retrieved: 2026-06-14
- Refreshed: 2026-07-03
- Primary docs:
  - https://reactnative.dev/versions
  - https://reactnative.dev/blog/2026/04/07/react-native-0.85
  - https://reactnative.dev/blog/2026/06/11/react-native-0.86
  - https://reactnative.dev/docs/upgrading
  - https://docs.expo.dev/versions/v56.0.0/
  - https://docs.expo.dev/versions/latest/
  - https://expo.dev/changelog/sdk-57

## Target facts

- Soli currently resolves `react-native@0.85.3`.
- Expo SDK 56 maps to React Native `0.85`.
- React Native `0.86` is now latest upstream and Expo SDK 57 maps to React Native `0.86`.
- React Native `0.85` highlights:
  - New Shared Animation Backend.
  - React Native DevTools improvements.
  - Metro TLS support.
- React Native `0.85` breaking changes called out by the official release post:
  - React Native's direct Jest preset moved to `@react-native/jest-preset`.
  - Node.js versions before `20.19.4` are no longer supported by React Native.
  - `StyleSheet.absoluteFillObject` was removed.
  - Several legacy native internals were removed or deprecated.

## Expo-specific upgrade rule

For Expo projects, React Native's own upgrading docs point back to the Expo SDK
upgrade walkthrough. Do not independently pin a React Native version outside the SDK
matrix unless there is a documented Expo-supported reason.

## Repo usage notes

- Soli no longer has a direct `StyleSheet.absoluteFillObject` usage in `app`, `src`, or
  `components`; current hits use the supported `StyleSheet.absoluteFill`.
- Soli uses `jest-expo`, and `@react-native/jest-preset@0.85.3` is installed because
  `jest-expo` needs the extracted RN 0.85 preset package.
- Test animation-heavy flows after upgrade because the new animation backend can
  affect gameplay feel even when APIs compile.
- RN 0.86 release notes say the upgrade from RN 0.85 should not require app-code changes,
  but Soli should still validate safe areas, BackHandler, modals, and Android 15+
  edge-to-edge behavior when planning SDK 57.

## Example code change

```tsx
const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(9, 14, 22, 0.12)',
  },
})
```

## Refresh check (2026-07-03)

- Status: current for Soli's SDK 56 / RN 0.85.3 baseline.
- Forward-looking note: React Native 0.86 / SDK 57 is the next upgrade line, not a patch
  to apply inside this guide.

### `Share` (added 2026-10-12)

- Source: https://reactnative.dev/docs/share (read 2026-10-12) +
  `node_modules/react-native/Libraries/Share/Share.js` (0.86).
- `Share.share(content, options?)` → `Promise<{ action, activityType? }>`. iOS resolves with
  `Share.sharedAction` or `Share.dismissedAction`; **Android always resolves with
  `sharedAction`** (no dismiss signal). Rejects only on native failure — Soli treats the call
  as fire-and-forget and devLogs a rejection.
- `content`: at least one of `url` / `message`. **iOS** shares both as separate activity
  items (`url` gets the link preview, URL-only targets such as Reminders still work);
  `title` is the iOS subject-ish title. **Android** reads only `message` (+ `title` for the
  chooser) — a `url` field is ignored, so put the URL inside `message` there. Hence the
  platform split in `app/(tabs)/history.tsx` `handleShare`.
- `options`: `dialogTitle` (Android chooser title), `subject` (iOS mail), `excludedActivityTypes`,
  `tintColor`, `anchor` (iPad popover) — all optional, none used.
- "Some share options will not appear or work on the iOS simulator" — Messages/Mail are
  missing there; Copy / Notes / AirDrop still show, enough to verify the payload.
