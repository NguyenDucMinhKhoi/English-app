/* eslint-disable react-native/no-inline-styles */
import { useState } from "react"
import { View, ViewStyle } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { useMutation } from "@tanstack/react-query"

import { Button } from "@/components/Button"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { TextField } from "@/components/TextField"
import { useStores } from "@/models/helpers/useStores"
import { buildCourse, buildLessonFromWords } from "@/services/courseImport"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

function parseWords(input: string): string[] {
  return Array.from(
    new Set(
      input
        .split(/[,\n]/g) // cho phép phẩy hoặc xuống dòng
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    ),
  )
}

export function ImportCourseScreen() {
  const { themed } = useAppTheme()
  const nav = useNavigation<any>()
  const { courseStore, progress } = useStores()

  // mẫu mặc định
  const [wordsInput, setWordsInput] = useState("apple, orange, banana, grape")
  const [slug, setSlug] = useState("vocab-pack-1")
  const [title, setTitle] = useState("Vocab Pack 1")

  /** Tạo 1 lesson và thêm vào 1 course sẵn có (mặc định basics-1) */
  const lessonMutation = useMutation({
    mutationFn: async (payload: { courseSlug: string; words: string[] }) => {
      if (!payload.words.length) throw new Error("Empty words")
      // đảm bảo course tồn tại
      courseStore.ensureCourse(payload.courseSlug, "Basics")
      return buildLessonFromWords(payload.words)
    },
    onSuccess: (lesson, { courseSlug }) => {
      courseStore.addLessonToCourse(courseSlug, lesson)
      courseStore.enforceUnlockLinear(progress.completedLessonIds.slice(), courseSlug)
      // mở về list của course đó để xem kết quả
      nav.navigate("LessonList", { courseId: courseSlug })
    },
  })

  /** Tạo 1 course mới, chia words thành nhiều lesson */
  const courseMutation = useMutation({
    mutationFn: async (payload: { slug: string; title: string; words: string[] }) => {
      if (!payload.words.length) throw new Error("Empty words")
      // chia words thành 2 bài (bạn có thể thay chunk size)
      const mid = Math.ceil(payload.words.length / 2)
      const lessonsInput = [payload.words.slice(0, mid), payload.words.slice(mid)]
      return buildCourse(payload.slug, payload.title, lessonsInput)
    },
    onSuccess: (course) => {
      courseStore.addCourse(course)
      courseStore.enforceUnlockLinear(progress.completedLessonIds.slice(), course.slug)
      nav.navigate("LessonList", { courseId: course.slug })
    },
  })

  const words = parseWords(wordsInput)

  return (
    <Screen preset="scroll" safeAreaEdges={["top"]} contentContainerStyle={themed($container)}>
      <Text preset="heading">Import từ Dictionary API</Text>

      <Text preset="bold">Words (comma / newline)</Text>
      <TextField
        value={wordsInput}
        onChangeText={setWordsInput}
        multiline
        numberOfLines={3}
        containerStyle={themed($field)}
        placeholder="apple, orange, banana…"
      />
      <Text size="xs" text={`Số từ: ${words.length}`} />

      <View style={themed($row)}>
        <View style={{ flex: 1 }}>
          <Text preset="bold">Course slug</Text>
          <TextField value={slug} onChangeText={setSlug} placeholder="vocab-pack-1" />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1 }}>
          <Text preset="bold">Course title</Text>
          <TextField value={title} onChangeText={setTitle} placeholder="Vocab Pack 1" />
        </View>
      </View>

      <Button
        text={lessonMutation.isPending ? "Đang tạo lesson…" : "Thêm 1 lesson vào course basics-1"}
        onPress={() =>
          lessonMutation.mutate({
            courseSlug: "basics-1",
            words,
          })
        }
        disabled={lessonMutation.isPending || words.length === 0}
        style={themed($btn)}
      />

      <Button
        text={courseMutation.isPending ? "Đang tạo course…" : "Tạo course mới từ words"}
        onPress={() =>
          courseMutation.mutate({
            slug,
            title,
            words,
          })
        }
        disabled={courseMutation.isPending || !slug.trim() || !title.trim() || words.length === 0}
        style={themed($btn)}
      />

      {(lessonMutation.isError || courseMutation.isError) && (
        <Text preset="bold" text="Có lỗi khi gọi API. Thử lại nhé." />
      )}
      {(lessonMutation.isSuccess || courseMutation.isSuccess) && (
        <Text text="Đã thêm dữ liệu vào store ✅" />
      )}
    </Screen>
  )
}

const $container: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  padding: spacing.lg,
  gap: spacing.md,
})
const $field: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  marginTop: spacing.xs,
  marginBottom: spacing.md,
})
const $row: ThemedStyle<ViewStyle> = () => ({
  flexDirection: "row",
  alignItems: "flex-start",
  marginBottom: 8,
})
const $btn: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginTop: spacing.sm })
