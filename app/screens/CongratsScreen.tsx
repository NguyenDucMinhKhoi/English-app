import { FC, useEffect, useMemo, useRef } from "react"
import {
  Animated,
  Easing,
  Image,
  ImageStyle,
  Platform,
  StyleSheet,
  View,
  ViewStyle,
  TextStyle,
} from "react-native"
import { useNavigation, useRoute } from "@react-navigation/native"

import { Button } from "@/components/Button"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

type RouteParams = { xp: number; courseId: string; lessonId?: string }
const trophy = require("@assets/images/logo.png")

export const CongratsScreen: FC = () => {
  const nav = useNavigation<any>()
  const { params } = useRoute<any>() as { params: RouteParams }
  const { themed } = useAppTheme()

  // ---- Faster confetti: single driver ----
  // fewer pieces on Android for smoother feel
  const NUM = Platform.OS === "android" ? 16 : 22

  // pre-generate seeds (pure JS data, not Animated)
  const seeds = useMemo(
    () =>
      new Array(NUM).fill(0).map(() => ({
        x: Math.random(), // 0..1 width
        // each item gets its own phase & speed multipliers
        phase: Math.random() * Math.PI * 2,
        speed: 0.85 + Math.random() * 0.5, // fall speed factor
        rotSpeed: 1 + Math.random() * 1.5,
        scale: 0.7 + Math.random() * 0.9,
        emoji: ["🎉", "🎊", "✨", "💥"][Math.floor(Math.random() * 4)],
      })),
    [NUM],
  )

  // single animated value drives all pieces
  const progress = useRef(new Animated.Value(0)).current

  useEffect(() => {
    progress.setValue(0)
    Animated.timing(progress, {
      toValue: 1,
      duration: Platform.OS === "android" ? 1400 : 1600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [progress])

  function goToLessonList() {
    nav.reset({ index: 0, routes: [{ name: "Main" as never }] })
    nav.navigate("LessonList", { courseId: params.courseId })
  }

  return (
    <Screen preset="fixed" safeAreaEdges={["top"]} contentContainerStyle={themed($root)}>
      {/* Confetti overlay */}
      <View style={themed($confettiLayer)} pointerEvents="none">
        {seeds.map((s, i) => {
          // vertical fall (from -60 to ~screen height)
          const translateY = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [-60, 620 * s.speed],
          })
          // small horizontal sway using sine approximation via two rotations
          const translateX = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, (Math.sin(s.phase) * 40) | 0],
          })
          const rotate = progress.interpolate({
            inputRange: [0, 1],
            outputRange: ["0deg", `${360 * s.rotSpeed}deg`],
          })

          return (
            <Animated.Text
              key={i}
              style={[
                themed($confetti),
                {
                  left: `${s.x * 100}%`,
                  transform: [{ translateY }, { translateX }, { rotate }, { scale: s.scale }],
                },
              ]}
            >
              {s.emoji}
            </Animated.Text>
          )
        })}
      </View>

      {/* Content */}
      <View style={themed($header)}>
        <Image source={trophy} style={themed($trophy)} resizeMode="contain" />
        <Text preset="heading" style={themed($title)}>{`Tuyệt vời! +${params?.xp ?? 0} XP`}</Text>
        <Text size="sm" style={themed($subtitle)} text="Bạn đã hoàn thành bài học." />
      </View>

      <View style={themed($ctaBox)}>
        <Button preset="reversed" text="Về danh sách bài" onPress={goToLessonList} />
      </View>
    </Screen>
  )
}

/* styles */
const $root: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  padding: spacing.lg,
  justifyContent: "space-between",
  flex: 1,
  position: "relative",
})

const $header: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  alignItems: "center",
  marginTop: spacing.xl,
})

const $trophy: ThemedStyle<ImageStyle> = () => ({ width: 96, height: 96 })
const $title: ThemedStyle<TextStyle> = ({ spacing }) => ({
  marginTop: spacing.md,
  textAlign: "center",
})
const $subtitle: ThemedStyle<TextStyle> = ({ spacing, colors }) => ({
  marginTop: spacing.xs,
  textAlign: "center",
  color: colors.textDim,
})
const $ctaBox: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  gap: spacing.sm,
  marginBottom: spacing.xl,
})

const $confettiLayer: ThemedStyle<ViewStyle> = () => ({
  ...StyleSheet.absoluteFillObject,
  zIndex: 10,
})
const $confetti: ThemedStyle<TextStyle> = () => ({
  position: "absolute",
  top: 0,
  fontSize: 22,
})
