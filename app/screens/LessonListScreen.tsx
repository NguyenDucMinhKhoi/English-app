import { useMemo, useState, type FC, useEffect } from "react"
import { Pressable, View, type ViewStyle, type TextStyle } from "react-native"
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native"
import { observer } from "mobx-react-lite"

import { Button } from "@/components/Button"
import { ProgressBar } from "@/components/ProgressBar"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useStores } from "@/models/helpers/useStores"
import { useAppTheme } from "@/theme/context"
import { type ThemedStyle } from "@/theme/types"

// ---- Types ----
type Filter = "all" | "not-started" | "in-progress" | "done"
type AppRouteParams = { params?: { courseId?: string } }

type LessonVM = {
  id: string
  title: string
  icon: string
  minutes: string
  locked?: boolean
  crown?: number
  total: number
  done: number
}

export const LessonListScreen: FC = observer(function LessonListScreen() {
  const nav = useNavigation<any>()
  const { params } = useRoute<RouteProp<AppRouteParams>>() // { courseId? }
  const { themed } = useAppTheme()
  const { courseStore, progress } = useStores()

  const [filter, setFilter] = useState<Filter>("all")
  const courseId = params?.courseId ?? "basics-1"

  // Lấy lessons từ store
  const lessons = courseStore.lessonsFor(courseId)

  // gọi rule khi vào màn hoặc khi completed thay đổi
  useEffect(() => {
    courseStore.enforceUnlockLinear(progress.completedLessonIds.slice(), courseId)
  }, [courseId, courseStore, progress.completedLessonIds])

  // Map sang ViewModel có type rõ ràng
  const computed: LessonVM[] = useMemo(
    () =>
      lessons.map(
        (l: {
          id: any
          title: any
          icon: any
          minutes: any
          locked: any
          crown: number
          questions: string | any[]
        }): LessonVM => {
          const total = l.questions.length
          const done = progress.completedLessonIds.includes(l.id) ? total : 0
          return {
            id: l.id,
            title: l.title,
            icon: l.icon,
            minutes: l.minutes,
            locked: l.locked,
            crown: l.crown,
            total,
            done,
          }
        },
      ),
    [lessons, progress.completedLessonIds],
  )

  const overall = useMemo(() => {
    const t = computed.reduce((s, x) => s + x.total, 0)
    const d = computed.reduce((s, x) => s + x.done, 0)
    return t ? d / t : 0
  }, [computed])

  const filtered: LessonVM[] = useMemo(() => {
    switch (filter) {
      case "not-started":
        return computed.filter((l) => l.done === 0)
      case "in-progress":
        return computed.filter((l) => l.done > 0 && l.done < l.total)
      case "done":
        return computed.filter((l) => l.done === l.total)
      default:
        return computed
    }
  }, [computed, filter])

  function onOpenLesson(lessonId: string, locked?: boolean) {
    if (locked) return
    nav.navigate("Lesson", { lessonId, courseId })
  }

  return (
    <Screen preset="scroll" safeAreaEdges={["top"]} contentContainerStyle={themed($container)}>
      {/* Header progress + CTA */}
      <View style={themed($top)}>
        <View style={themed($titleRow)}>
          <Text preset="heading">Lessons – {courseId}</Text>
          <Text size="xs" style={themed($muted)}>{`${Math.round(overall * 100)}%`}</Text>
        </View>
        <ProgressBar value={overall} style={themed($topProgress)} />
        <Button
          text="Tiếp tục học"
          preset="reversed"
          onPress={() => {
            const cont =
              filtered.find((l) => l.done > 0 && l.done < l.total) ??
              filtered.find((l) => !l.locked)
            if (cont) onOpenLesson(cont.id, cont.locked)
          }}
          style={themed($continueBtn)}
        />
      </View>

      {/* Filter chips */}
      <View style={themed($chips)}>
        <Chip text="Tất cả" active={filter === "all"} onPress={() => setFilter("all")} />
        <Chip
          text="Chưa học"
          active={filter === "not-started"}
          onPress={() => setFilter("not-started")}
        />
        <Chip
          text="Đang học"
          active={filter === "in-progress"}
          onPress={() => setFilter("in-progress")}
        />
        <Chip text="Xong" active={filter === "done"} onPress={() => setFilter("done")} />
      </View>

      {/* Grid bài học */}
      <View style={themed($grid)}>
        {filtered.map((l) => {
          const progress = l.total ? l.done / l.total : 0
          const isDone = l.done === l.total
          const isProgress = l.done > 0 && !isDone

          return (
            <Pressable
              key={l.id}
              onPress={() => onOpenLesson(l.id, l.locked)}
              style={themed([$card, l.locked ? $cardLocked : undefined])}
            >
              <Text style={themed($icon)}>{l.icon}</Text>
              <Text preset="bold" numberOfLines={1} style={themed($cardTitle)}>
                {l.title}
              </Text>
              <View style={themed($metaRow)}>
                <Text size="xs" style={themed($muted)}>
                  {l.minutes}
                </Text>
                {typeof l.crown === "number" && l.crown > 0 ? (
                  <Text size="xs">🥇 x{l.crown}</Text>
                ) : isDone ? (
                  <Text size="xs">✅</Text>
                ) : isProgress ? (
                  <Text size="xs">⏳</Text>
                ) : null}
              </View>
              <ProgressBar value={progress} style={themed($cardProgress)} />
              {l.locked && (
                <View style={themed($lockBadge)}>
                  <Text size="xs">🔒 Locked</Text>
                </View>
              )}
            </Pressable>
          )
        })}
      </View>
    </Screen>
  )
})

/** Mini Chip component (không thêm lib) */
function Chip({ text, active, onPress }: { text: string; active?: boolean; onPress: () => void }) {
  const { themed } = useAppTheme()
  return (
    <Pressable onPress={onPress} style={themed([$chip, active ? $chipActive : undefined])}>
      <Text size="xs">{text}</Text>
    </Pressable>
  )
}

/* ===================== styles ===================== */
const $container: ThemedStyle<ViewStyle> = ({ spacing }) => ({ padding: spacing.lg })
const $top: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginBottom: spacing.lg })
const $titleRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
})
const $muted: ThemedStyle<TextStyle> = ({ colors }) => ({ color: colors.textDim })
const $topProgress: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginTop: spacing.xs })
const $continueBtn: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginTop: spacing.sm })

const $chips: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  flexWrap: "wrap",
  gap: spacing.xs,
  marginBottom: spacing.md,
})

const $chip: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  paddingHorizontal: spacing.sm,
  paddingVertical: 6,
  borderRadius: 999,
  backgroundColor: colors.palette.neutral100,
  borderWidth: 1,
  borderColor: colors.separator,
})
const $chipActive: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.successBackground ?? colors.palette.primary100,
})

const $grid: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  flexWrap: "wrap",
  gap: spacing.md,
})

const $card: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  width: "47%",
  backgroundColor: colors.palette.neutral100,
  borderRadius: 16,
  padding: spacing.md,
  borderWidth: 1,
  borderColor: colors.separator,
})
const $cardLocked: ThemedStyle<ViewStyle> = () => ({
  opacity: 0.6,
})

const $icon: ThemedStyle<TextStyle> = ({ spacing }) => ({ fontSize: 24, marginBottom: spacing.xs })
const $cardTitle: ThemedStyle<TextStyle> = ({ spacing }) => ({ marginBottom: spacing.xs })
const $metaRow: ThemedStyle<ViewStyle> = () => ({
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
})
const $cardProgress: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginTop: spacing.xs })

const $lockBadge: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  position: "absolute",
  top: spacing.sm,
  right: spacing.sm,
  paddingHorizontal: spacing.xs,
  paddingVertical: 2,
  borderRadius: 8,
  backgroundColor: colors.palette.neutral200,
})
