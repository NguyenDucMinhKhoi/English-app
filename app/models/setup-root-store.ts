// app/models/setup-root-store.ts
import { onSnapshot } from "mobx-state-tree"
import { MMKV } from "react-native-mmkv"

import { RootStore, type RootSnapshotOut } from "./RootStore"

const STORAGE_KEY = "rootstore.snapshot"
const storage = new MMKV()

let _store: any = null

export async function setupRootStore() {
  // 1) Load snapshot nếu có
  const snapStr = storage.getString(STORAGE_KEY)
  const snapshot: RootSnapshotOut | undefined = snapStr ? JSON.parse(snapStr) : undefined

  // 2) Tạo store từ snapshot (hoặc rỗng)
  const rootStore = RootStore.create(snapshot ?? {})

  // 3) Persist tự động
  onSnapshot(rootStore, (snap) => {
    storage.set(STORAGE_KEY, JSON.stringify(snap))
    if (__DEV__) {
      console.tron.display({ name: "MST snapshot", value: snap, important: true })
    }
  })

  // 4) (Tuỳ chọn) Bootstrap từ API – không chặn render
  //    Bạn có thể gọi ở đây, hoặc làm thủ công trong màn "ImportCourseScreen"
  // void bootstrapFromAPI(rootStore)  // <- nếu muốn auto nạp dữ liệu lần đầu

  _store = rootStore
  return rootStore
}

export function getRootStore() {
  return _store
}
