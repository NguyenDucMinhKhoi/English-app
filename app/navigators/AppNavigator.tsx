/**
 * AppNavigator: Auth flow + Main flow
 */
// external
import { ComponentProps } from "react"
import { NavigationContainer, NavigatorScreenParams } from "@react-navigation/native"
import { createNativeStackNavigator, NativeStackScreenProps } from "@react-navigation/native-stack"

// internal
import Config from "@/config"
import { useAuth } from "@/context/AuthContext"
import { CongratsScreen } from "@/screens/CongratsScreen"
import { ErrorBoundary } from "@/screens/ErrorScreen/ErrorBoundary"
import { ImportCourseScreen } from "@/screens/ImportCourseScreen"
import { LessonListScreen } from "@/screens/LessonListScreen"
import { LessonScreen } from "@/screens/LessonScreen"
import { LoginScreen } from "@/screens/LoginScreen"
import { WelcomeScreen } from "@/screens/WelcomeScreen"
import { useAppTheme } from "@/theme/context"

// main tab + types
import { MainTabNavigator } from "./MainTabNavigator"
// eslint-disable-next-line import/order
import type { MainTabParamList } from "./MainTabNavigator"

// cuối cùng: navigation utilities
import { navigationRef, useBackButtonHandler } from "./navigationUtilities"

// (Tuỳ chọn) nếu muốn giữ demo để debug thì import, còn không thì xoá import đi
// import { DemoNavigator, DemoTabParamList } from "./DemoNavigator"

/** ----- Route params ----- */
export type AppStackParamList = {
  Login: undefined
  Welcome: undefined
  Main: NavigatorScreenParams<MainTabParamList>
  LessonList: { courseId?: string } | undefined
  Lesson: { lessonId: string; courseId?: string }
  Congrats: { xp: number; courseId: string; lessonId?: string }
  ImportCourse: undefined
  // Demo?: NavigatorScreenParams<DemoTabParamList> // (tuỳ chọn) giữ lại nếu cần
  // IGNITE_GENERATOR_ANCHOR_APP_STACK_PARAM_LIST
}

const exitRoutes = Config.exitRoutes

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<
  AppStackParamList,
  T
>

const Stack = createNativeStackNavigator<AppStackParamList>()

const AppStack = () => {
  const { isAuthenticated } = useAuth()
  const {
    theme: { colors },
  } = useAppTheme()

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        navigationBarColor: colors.background,
        contentStyle: { backgroundColor: colors.background },
      }}
      initialRouteName={isAuthenticated ? "Welcome" : "Login"}
    >
      {isAuthenticated ? (
        <>
          {/* Onboarding / chào mừng */}
          <Stack.Screen name="Welcome" component={WelcomeScreen} />

          {/* Flow chính: Home/Profile (bottom tabs) */}
          <Stack.Screen name="Main" component={MainTabNavigator} />

          {/* Lesson flow (đi từ Home → LessonList → Lesson) */}
          <Stack.Screen name="LessonList" component={LessonListScreen} />
          <Stack.Screen name="Lesson" component={LessonScreen} />

          <Stack.Screen name="Congrats" component={CongratsScreen} />

          <Stack.Screen name="ImportCourse" component={ImportCourseScreen} />

          {/* (Tuỳ chọn) Giữ demo để debug:
          <Stack.Screen name="Demo" component={DemoNavigator} />
          */}
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
        </>
      )}

      {/* IGNITE_GENERATOR_ANCHOR_APP_STACK_SCREENS */}
    </Stack.Navigator>
  )
}

export interface NavigationProps
  extends Partial<ComponentProps<typeof NavigationContainer<AppStackParamList>>> {}

export const AppNavigator = (props: NavigationProps) => {
  const { navigationTheme } = useAppTheme()
  useBackButtonHandler((routeName) => exitRoutes.includes(routeName))

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme} {...props}>
      <ErrorBoundary catchErrors={Config.catchErrors}>
        <AppStack />
      </ErrorBoundary>
    </NavigationContainer>
  )
}
