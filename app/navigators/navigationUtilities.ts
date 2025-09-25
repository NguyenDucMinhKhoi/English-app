import { useEffect, useRef, useState } from "react"
import { BackHandler, Linking, Platform } from "react-native"
import {
  NavigationState,
  PartialState,
  createNavigationContainerRef,
} from "@react-navigation/native"

import Config from "@/config"
import type { PersistNavigationConfig } from "@/config/config.base"
import * as storage from "@/utils/storage"
import { useIsMounted } from "@/utils/useIsMounted"

import type { AppStackParamList, NavigationProps } from "./AppNavigator"

/**
 * Ref tới root NavigationContainer
 * Dùng trong trường hợp cần điều hướng ngoài context của hook useNavigation
 * (ưu tiên dùng useNavigation khi có thể)
 */
export const navigationRef = createNavigationContainerRef<AppStackParamList>()

/**
 * Lấy tên route đang active (hỗ trợ nested navigators)
 */
export function getActiveRouteName(
  state: NavigationState | PartialState<NavigationState>,
): keyof AppStackParamList | string {
  const route = state.routes[state.index ?? 0]

  if (!("state" in route) || !route.state) {
    // top-level route
    return route.name as keyof AppStackParamList
  }

  // nested navigator → đệ quy
  return getActiveRouteName(route.state as NavigationState)
}

const iosExit = () => false

/**
 * Handle nút Back trên Android:
 * - Nếu ở các màn hình cho phép thoát → thoát app
 * - Nếu không → goBack()
 */
export function useBackButtonHandler(canExit: (routeName: string) => boolean) {
  // dùng ref để không phải re-register listener mỗi khi canExit đổi
  const canExitRef = useRef(Platform.OS !== "android" ? iosExit : canExit)

  useEffect(() => {
    canExitRef.current = canExit
  }, [canExit])

  useEffect(() => {
    const onBackPress = () => {
      if (!navigationRef.isReady()) return false

      const routeName = getActiveRouteName(navigationRef.getRootState())

      // được phép thoát app?
      if (canExitRef.current(String(routeName))) {
        BackHandler.exitApp()
        return true
      }

      // không thoát → quay lại nếu có thể
      if (navigationRef.canGoBack()) {
        navigationRef.goBack()
        return true
      }

      return false
    }

    const sub = BackHandler.addEventListener("hardwareBackPress", onBackPress)
    return () => sub.remove()
  }, [])
}

/**
 * Xác định trạng thái mặc định cho việc khôi phục navigation state
 * (tắt/bật theo config + môi trường dev/prod)
 */
function navigationRestoredDefaultState(persistNavigation: PersistNavigationConfig) {
  if (persistNavigation === "always") return false
  if (persistNavigation === "dev" && __DEV__) return false
  if (persistNavigation === "prod" && !__DEV__) return false
  // các trường hợp còn lại → không restore mặc định
  return true
}

/**
 * Hook lưu/khôi phục navigation state vào storage
 */
export function useNavigationPersistence(s: typeof storage, persistenceKey: string) {
  const [initialNavigationState, setInitialNavigationState] =
    useState<NavigationProps["initialState"]>()
  const isMounted = useIsMounted()

  const initRestored = navigationRestoredDefaultState(Config.persistNavigation)
  const [isRestored, setIsRestored] = useState(initRestored)

  const routeNameRef = useRef<keyof AppStackParamList | string | undefined>(undefined)

  const onNavigationStateChange = (state?: NavigationState) => {
    const prev = routeNameRef.current
    if (state) {
      const current = getActiveRouteName(state)

      if (prev !== current && __DEV__) {
        // có thể thay console.log bằng analytics/event tracking sau này
        console.log("[NAV]", current)
      }

      routeNameRef.current = current
      s.save(persistenceKey, state)
    }
  }

  const restoreState = async () => {
    try {
      const initialUrl = await Linking.getInitialURL()
      // chỉ restore khi KHÔNG mở app từ deep link
      if (!initialUrl) {
        const saved = (await s.load(persistenceKey)) as NavigationProps["initialState"] | null
        if (saved) setInitialNavigationState(saved)
      }
    } finally {
      if (isMounted()) setIsRestored(true)
    }
  }

  useEffect(() => {
    if (!isRestored) restoreState()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { onNavigationStateChange, restoreState, isRestored, initialNavigationState }
}

/**
 * Điều hướng không cần prop navigation (dùng thận trọng)
 */
export function navigate<RouteName extends keyof AppStackParamList>(
  name: RouteName,
  params?: AppStackParamList[RouteName],
) {
  if (navigationRef.isReady()) {
    // cast về any để tránh lỗi TS overload
    ;(navigationRef.navigate as any)(name, params)
  }
}

/**
 * Quay lại nếu có thể
 */
export function goBack() {
  if (navigationRef.isReady() && navigationRef.canGoBack()) {
    navigationRef.goBack()
  }
}

/**
 * Reset root navigation state (ví dụ sau khi login)
 */
export function resetRoot(
  state: Parameters<typeof navigationRef.resetRoot>[0] = {
    index: 0,
    routes: [{ name: "Welcome" as keyof AppStackParamList } as any],
  },
) {
  if (navigationRef.isReady()) {
    navigationRef.resetRoot(state)
  }
}
