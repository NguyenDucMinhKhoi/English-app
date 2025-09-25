import { FC, useMemo } from "react"
import { Image, ImageStyle, TextStyle, View, ViewStyle } from "react-native"
import type { NavigatorScreenParams } from "@react-navigation/native"
import { useMMKVNumber, useMMKVString } from "react-native-mmkv"

import { Button } from "@/components/Button"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useAuth } from "@/context/AuthContext"
import type { AppStackScreenProps } from "@/navigators/AppNavigator"
import type { MainTabParamList } from "@/navigators/MainTabNavigator"
import { useAppTheme } from "@/theme/context"
import { $styles } from "@/theme/styles"
import type { ThemedStyle } from "@/theme/types"
import { useHeader } from "@/utils/useHeader"
import { useSafeAreaInsetsStyle } from "@/utils/useSafeAreaInsetsStyle"

const welcomeLogo = require("@assets/images/logo.png")

/**
 * Keys lưu tiến trình đơn giản bằng MMKV.
 * Sau này bạn thay bằng API/DB thật thì chỉ cần đổi chỗ đọc.
 */
const MMKV_KEYS = {
  streakDays: "progress.streakDays",
  lastCourseId: "progress.lastCourseId",
  lastLessonId: "progress.lastLessonId",
  xp: "progress.xp",
} as const

interface WelcomeScreenProps extends AppStackScreenProps<"Welcome"> {}

export const WelcomeScreen: FC<WelcomeScreenProps> = ({ navigation }) => {
  const { themed } = useAppTheme()
  const { logout, authEmail } = useAuth()

  // Header có nút Logout
  useHeader({ rightTx: "common:logOut", onRightPress: logout }, [logout])

  const $bottomContainerInsets = useSafeAreaInsetsStyle(["bottom"])

  // Đọc dữ liệu mock từ MMKV (nếu chưa có -> mặc định 0/undefined)
  const [streakDays] = useMMKVNumber(MMKV_KEYS.streakDays)
  const [xp] = useMMKVNumber(MMKV_KEYS.xp)
  const [lastCourseId] = useMMKVString(MMKV_KEYS.lastCourseId)
  const [lastLessonId] = useMMKVString(MMKV_KEYS.lastLessonId)

  // Greeting theo thời gian
  const greeting = useMemo(() => {
    const h = new Date().getHours()
    if (h < 12) return "Chào buổi sáng"
    if (h < 18) return "Chào buổi chiều"
    return "Chào buổi tối"
  }, [])

  // Nhãn & workflow cho nút chính
  const primaryLabel = lastLessonId ? `Tiếp tục: ${lastLessonId}` : "Bắt đầu học"
  function onPrimary() {
    if (lastLessonId) {
      // Tiếp tục bài gần nhất (nếu có)
      navigation.replace("Main", { screen: "Home" } as NavigatorScreenParams<MainTabParamList>)
      navigation.navigate("Lesson", { lessonId: lastLessonId })
    } else {
      // Chưa có tiến trình -> bắt đầu Basics-1
      navigation.replace("Main", { screen: "Home" } as NavigatorScreenParams<MainTabParamList>)
      navigation.navigate("LessonList", { courseId: lastCourseId ?? "basics-1" })
    }
  }

  function onBrowse() {
    navigation.navigate("LessonList", { courseId: lastCourseId ?? "basics-1" })
  }

  return (
    <Screen preset="fixed" contentContainerStyle={$styles.flex1}>
      {/* HERO */}
      <View style={themed($topContainer)}>
        <Image style={themed($logo)} source={welcomeLogo} resizeMode="contain" />

        <View style={themed($badge)}>
          <Text preset="bold" size="xs" text="NEW" />
        </View>

        <Text style={themed($title)} preset="heading" text="EnglishApp" />
        <Text
          style={themed($tagline)}
          preset="subheading"
          text={`${greeting}${authEmail ? `, ${authEmail}` : ""}. Học mỗi ngày, giỏi dần từng chút.`}
        />

        {/* Streak / XP card */}
        <View style={themed($progressCard)}>
          <Text preset="bold">Streak</Text>
          <Text text={`${streakDays ?? 0} 🔥 ngày liên tiếp`} />
          <Text size="xs" style={themed($dimText)} text={`XP: ${xp ?? 0}`} />
        </View>
      </View>

      {/* CTA ZONE */}
      <View style={themed([$bottomContainer, $bottomContainerInsets])}>
        <Text size="md" text="psst — Học 5–10 phút/ngày để giữ streak nhé!" />

        <Button
          testID="start-learning-button"
          preset="reversed"
          text={primaryLabel}
          onPress={onPrimary}
          style={themed($primaryCta)}
          accessibilityLabel="Bắt đầu hoặc tiếp tục bài học"
        />

        <Button
          text="Xem khóa học"
          onPress={onBrowse}
          style={themed($secondaryCta)}
          accessibilityLabel="Mở danh sách khóa học"
        />
      </View>
    </Screen>
  )
}

/** ===================== styles ===================== */

const $topContainer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexShrink: 1,
  flexGrow: 1,
  flexBasis: "56%",
  justifyContent: "center",
  paddingHorizontal: spacing.lg,
})

const $logo: ThemedStyle<ImageStyle> = ({ spacing }) => ({
  height: 64,
  width: "100%",
  marginBottom: spacing.xxl,
})

const $badge: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  alignSelf: "flex-start",
  backgroundColor: colors.successBackground ?? colors.palette.primary100,
  paddingHorizontal: spacing.xs,
  paddingVertical: 4,
  borderRadius: 8,
  marginBottom: spacing.sm,
})

const $title: ThemedStyle<TextStyle> = ({ spacing }) => ({
  marginBottom: spacing.xs,
})

const $tagline: ThemedStyle<TextStyle> = ({ spacing, colors }) => ({
  color: colors.textDim,
  marginBottom: spacing.lg,
})

const $dimText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $progressCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: 16,
  padding: spacing.md,
  borderWidth: 1,
  borderColor: colors.separator,
  rowGap: 4,
})

const $bottomContainer: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexShrink: 1,
  flexGrow: 0,
  flexBasis: "44%",
  backgroundColor: colors.palette.neutral100,
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  paddingHorizontal: spacing.lg,
  justifyContent: "space-around",
})

const $primaryCta: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  marginTop: spacing.sm,
})

const $secondaryCta: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  marginTop: spacing.xs,
  backgroundColor: colors.palette.neutral100,
  borderWidth: 1,
  borderColor: colors.border,
})
