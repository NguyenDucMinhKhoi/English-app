import { Image, ImageStyle, TextStyle, View, ViewStyle } from "react-native"
import { useNavigation } from "@react-navigation/native"

import { Button } from "@/components/Button"
import { ListItem } from "@/components/ListItem"
import { ProgressBar } from "@/components/ProgressBar"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import { ThemedStyle } from "@/theme/types"

const owl = require("@assets/images/logo.png")

const COURSES = [
  { id: "basics-1", title: "Basics 1", lessons: 6, progress: 0.3 },
  { id: "food", title: "Food", lessons: 8, progress: 0.0 },
  { id: "travel", title: "Travel", lessons: 7, progress: 0.0 },
]

export function HomeScreen() {
  const nav = useNavigation<any>()
  const { themed } = useAppTheme()

  return (
    <Screen preset="scroll" safeAreaEdges={["top"]} contentContainerStyle={themed($container)}>
      {/* hero */}
      <View style={themed($hero)}>
        <Image source={owl} style={themed($owl)} resizeMode="contain" />
        <View style={themed($heroRight)}>
          <Text preset="heading">Xin chào!</Text>
          <Text size="sm" tx="home:tagline" text="Học mỗi ngày để giữ streak nhé." />
          <View style={themed($streakCard)}>
            <Text preset="bold">Streak</Text>
            <Text>0 🔥 ngày liên tiếp</Text>
            <ProgressBar value={0.1} style={themed($streakProgress)} />
          </View>
        </View>
      </View>

      {/* CTA tiếp tục */}
      <Button
        text="Tiếp tục học"
        preset="reversed"
        onPress={() => nav.navigate("LessonList", { courseId: "basics-1" })}
        style={themed($continueBtn)}
      />

      {/* danh sách khóa */}
      <Text preset="bold" style={themed($sectionTitle)}>
        Khoá học
      </Text>
      <View>
        {COURSES.map((c) => (
          <ListItem
            key={c.id}
            style={themed($courseItem)}
            LeftComponent={
              <View style={themed($courseLeft)}>
                <Text preset="bold">{c.title}</Text>
                <Text size="xs" text={`${c.lessons} bài`} />
                <ProgressBar value={c.progress} style={themed($courseProgress)} />
              </View>
            }
            RightComponent={
              <Text text={c.progress > 0 ? `${Math.round(c.progress * 100)}%` : "Bắt đầu"} />
            }
            onPress={() => nav.navigate("LessonList", { courseId: c.id })}
          />
        ))}
      </View>
    </Screen>
  )
}

/* styles */
const $container: ThemedStyle<ViewStyle> = ({ spacing }) => ({ padding: spacing.lg })
const $hero: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.md,
  marginBottom: spacing.lg,
})
const $owl: ThemedStyle<ImageStyle> = () => ({ width: 72, height: 72 })
const $heroRight: ThemedStyle<ViewStyle> = ({ spacing }) => ({ flex: 1, gap: spacing.xs })
const $streakCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  padding: spacing.md,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: colors.separator,
  gap: 4,
})
const $streakProgress: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginTop: spacing.xs })
const $continueBtn: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginVertical: spacing.md })
const $sectionTitle: ThemedStyle<TextStyle> = () => ({ marginVertical: 8 })
const $courseItem: ThemedStyle<ViewStyle> = () => ({ marginBottom: 8 })
const $courseLeft: ThemedStyle<ViewStyle> = () => ({ flex: 1, gap: 2 })
const $courseProgress: ThemedStyle<ViewStyle> = () => ({ marginTop: 4 })
