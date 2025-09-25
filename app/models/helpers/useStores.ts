import { useContext } from "react"

import { RootStoreContext } from "../RootStoreProvider"

export function useStores() {
  return useContext(RootStoreContext)
}
