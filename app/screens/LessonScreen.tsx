import { useMemo, useState } from "react"
import { Pressable, View, ViewStyle, TextStyle } from "react-native"
import { useNavigation, useRoute } from "@react-navigation/native"
import { observer } from "mobx-react-lite"

import { Button } from "@/components/Button"
import { ProgressBar } from "@/components/ProgressBar"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useStores } from "@/models/helpers/useStores"
import { useAppTheme } from "@/theme/context"
import { ThemedStyle } from "@/theme/types"

type RouteParams = { lessonId: string; courseId?: string }

export const LessonScreen = observer(function LessonScreen() {
  const nav = useNavigation<any>()
  const { params } = useRoute<any>() as { params: RouteParams }
  const { themed } = useAppTheme()
  const { courseStore, progress } = useStores()

  const courseId = params?.courseId ?? "basics-1"
  const lesson = courseStore.lessonById(params.lessonId)
  const questions = lesson?.questions ?? []

  const [qIndex, setQIndex] = useState(0)
  const q = questions[qIndex]
  const [picked, setPicked] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [hearts, setHearts] = useState(3)

  const correct = picked !== null && q ? picked === q.answer : false
  const atLastQuestion = qIndex >= questions.length - 1

  const bar = useMemo(
    () => (questions.length ? (qIndex + (checked ? 1 : 0)) / questions.length : 0),
    [qIndex, checked, questions.length],
  )

  function applyProgressAndGoCongrats() {
    // ✅ cập nhật progress MST (persist tự động)
    progress.completeLesson(courseId, params.lessonId, !!correct)

    // ✅ mở khoá bài tiếp theo của course
    courseStore.enforceUnlockLinear(progress.completedLessonIds.slice(), courseId)

    nav.navigate("Congrats", {
      xp: correct ? 10 : 5,
      courseId,
      lessonId: params.lessonId,
    })
  }

  function onCheck() {
    if (picked === null) return
    setChecked(true)
    if (!correct) setHearts((h) => Math.max(0, h - 1))
  }

  function onTryAgain() {
    setChecked(false)
  }

  function onNext() {
    if (!checked) return
    if (!atLastQuestion) {
      setQIndex((i) => i + 1)
      setPicked(null)
      setChecked(false)
    } else {
      applyProgressAndGoCongrats()
      setPicked(null)
      setChecked(false)
    }
  }

  if (!lesson || questions.length === 0) {
    return (
      <Screen preset="fixed" safeAreaEdges={["top"]} contentContainerStyle={themed($container)}>
        <Text preset="heading">Lesson</Text>
        <Text>Không tìm thấy câu hỏi cho bài học này.</Text>
      </Screen>
    )
  }

  return (
    <Screen preset="scroll" safeAreaEdges={["top"]} contentContainerStyle={themed($container)}>
      <View style={themed($topRow)}>
        <Text preset="bold">🔥 Streak</Text>
        <Text>❤️ {hearts}</Text>
        <Text>⭐ XP sẽ +{checked ? (correct ? 10 : 5) : 0}</Text>
      </View>

      <ProgressBar value={bar} style={themed($progressTop)} />

      <Text preset="heading" style={themed($title)}>{`Lesson: ${lesson.title}`}</Text>

      <View style={themed($questionCard)}>
        <Text size="md" preset="bold">
          {q.prompt}
        </Text>
      </View>

      <View style={themed($options)}>
        {q.options.map(
          (
            op:
              | string
              | number
              | bigint
              | boolean
              | Promise<string | number | bigint | boolean | null | undefined>
              | null
              | undefined,
            i: number,
          ) => {
            const isPicked = picked === i
            const showCorrect = checked && i === q.answer
            const showWrongPicked = checked && isPicked && !correct

            return (
              <Pressable
                key={i}
                onPress={() => !checked && setPicked(i)}
                style={themed([
                  $optionCard,
                  isPicked && !checked ? $optionSelected : undefined,
                  showCorrect ? $optionCorrect : undefined,
                  showWrongPicked ? $optionWrong : undefined,
                ])}
                accessibilityRole="button"
                accessibilityState={{ selected: isPicked }}
              >
                <Text preset="bold" style={themed($optionLabel)}>
                  {String.fromCharCode(65 + i)}
                </Text>
                <Text>{op}</Text>
              </Pressable>
            )
          },
        )}
      </View>

      {checked && (
        <View style={themed([$feedback, correct ? $feedbackOk : $feedbackErr])}>
          <Text preset="bold">{correct ? "✅ Chính xác!" : "❌ Chưa đúng, thử lại nhé."}</Text>
          {!correct && q.tips ? (
            <Text size="xs" style={themed($feedbackHint)}>
              Gợi ý: {q.tips}
            </Text>
          ) : null}
        </View>
      )}

      {!checked ? (
        <Button
          text="Kiểm tra"
          onPress={onCheck}
          style={themed($footerBtn)}
          disabled={picked === null}
        />
      ) : correct ? (
        <Button
          text={atLastQuestion ? "Hoàn thành" : "Câu tiếp"}
          onPress={onNext}
          style={themed($footerBtn)}
        />
      ) : (
        <View style={themed($footerRow)}>
          <Button text="Thử lại" onPress={onTryAgain} style={themed($footerBtnHalf)} />
          <Button
            text={atLastQuestion ? "Hoàn thành" : "Bỏ qua"}
            onPress={onNext}
            style={themed($footerBtnHalf)}
          />
        </View>
      )}
    </Screen>
  )
})

/* styles – dùng lại bộ styles “đẹp” bạn đã có */
const $container: ThemedStyle<ViewStyle> = ({ spacing }) => ({ padding: spacing.lg })
const $topRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: spacing.xs,
})
const $progressTop: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginBottom: spacing.sm })
const $title: ThemedStyle<TextStyle> = ({ spacing }) => ({ marginBottom: spacing.md })
const $questionCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: colors.separator,
  padding: spacing.lg,
  marginBottom: spacing.md,
})
const $options: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  rowGap: spacing.sm,
  marginBottom: spacing.sm,
})
const $optionCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.md,
  backgroundColor: colors.palette.neutral100,
  borderWidth: 1,
  borderColor: colors.separator,
  borderRadius: 14,
  paddingVertical: spacing.md,
  paddingHorizontal: spacing.md,
})
const $optionSelected: ThemedStyle<ViewStyle> = ({ colors }) => ({ borderColor: colors.tint })
const $optionCorrect: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.successBackground,
  borderColor: colors.success,
})
const $optionWrong: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.errorBackground,
  borderColor: colors.error,
})
const $optionLabel: ThemedStyle<TextStyle> = () => ({
  width: 26,
  textAlign: "center",
  borderRadius: 8,
})
const $feedback: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  borderRadius: 12,
  padding: spacing.md,
  marginTop: spacing.sm,
  marginBottom: spacing.sm,
})
const $feedbackOk: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.successBackground,
  borderWidth: 1,
  borderColor: colors.success,
})
const $feedbackErr: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.errorBackground,
  borderWidth: 1,
  borderColor: colors.error,
})
const $feedbackHint: ThemedStyle<TextStyle> = ({ colors }) => ({
  marginTop: 4,
  color: colors.textDim,
})
const $footerBtn: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginTop: spacing.md })
const $footerRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  gap: spacing.sm,
  marginTop: spacing.md,
})
const $footerBtnHalf: ThemedStyle<ViewStyle> = () => ({ flex: 1 })
