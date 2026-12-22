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
export function AppSheet({ children, isPresented, onDismiss }: AppSheetProps) {
  return (
    <BottomSheet isPresented={isPresented} onDismiss={onDismiss}>
      <RNHostView matchContents>{children}</RNHostView>
    </BottomSheet>
  )
}
