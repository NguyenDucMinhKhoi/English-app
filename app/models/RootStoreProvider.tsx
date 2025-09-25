// app/models/RootStoreProvider.tsx
import { createContext, useEffect, useState, type PropsWithChildren } from "react"

import { setupRootStore } from "./setup-root-store"

export const RootStoreContext = createContext<any>(null)

type RootStoreProviderProps = PropsWithChildren<{}>

export function RootStoreProvider({ children }: RootStoreProviderProps) {
  const [store, setStore] = useState<any>(null)

  useEffect(() => {
    ;(async () => {
      const _store = await setupRootStore()
      setStore(_store)
    })()
  }, [])

  if (!store) return null

  return <RootStoreContext.Provider value={store}>{children}</RootStoreContext.Provider>
}
