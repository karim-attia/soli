import { type ReactElement } from 'react'
import { BottomSheet, RNHostView } from '@expo/ui'

type AppSheetProps = {
  children: ReactElement
  isPresented: boolean
  onDismiss: () => void
}

// No `snapPoints` on purpose: the sheet sizes itself to its content. iOS always did that;
// on Android @expo/ui 58.1.0 changed it (expo/expo#54486, picked up 2026-12-14): a sheet
// without snap points used to open at Material's partially expanded detent, so long content
// sat below the fold (the "detent" notes in the Demo sheet of app/(tabs)/index.tsx date
// from then), and now skips that detent and opens at content height. If a sheet ever needs
// a fixed height, pass `snapPoints` through here rather than padding the content.
//
// Width: `matchContents` measures the child without a width limit, so sheet content must
// set its own width (window width - 32, Expo UI pads 16 per side) — see both call sites.
//
// Android a11y (docs/product/android-sheet-accessibility): the hosted RN content IS in the
// accessibility tree. While any accessibility service is enabled (TalkBack, or FluidVoice
// on the test phone) Compose marks the AndroidView holder "not visible to user" so screen
// readers skip the holder itself, and `uiautomator dump` / agent-device then drop the
// holder with its whole subtree: their dumps end at "Drag handle". A test-tool artifact,
// not a gap to patch here (from the Compose source + dumps; not yet tried with TalkBack on).
export function AppSheet({ children, isPresented, onDismiss }: AppSheetProps) {
  return (
    <BottomSheet isPresented={isPresented} onDismiss={onDismiss}>
      <RNHostView matchContents>{children}</RNHostView>
    </BottomSheet>
  )
}
