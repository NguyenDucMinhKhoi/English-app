import { types } from "mobx-state-tree"

import { CourseStore } from "./course/CourseStore"

// === ProgressStore gom toàn bộ tiến trình người dùng ===
export const ProgressStore = types
  .model("ProgressStore", {
    xp: types.optional(types.number, 0),
    streakDays: types.optional(types.number, 0),
    completedLessonIds: types.optional(types.array(types.string), []),
    lastCourseId: types.maybe(types.string),
    lastLessonId: types.maybe(types.string),
  })
  .actions((self) => ({
    markLessonDone(lessonId: string) {
      if (!self.completedLessonIds.includes(lessonId)) {
        self.completedLessonIds.push(lessonId)
      }
    },
    completeLesson(courseId: string, lessonId: string, isCorrect: boolean) {
      self.xp += isCorrect ? 10 : 5
      self.streakDays += 1
      self.lastCourseId = courseId
      self.lastLessonId = lessonId
      this.markLessonDone(lessonId)
    },
    resetAll() {
      self.xp = 0
      self.streakDays = 0
      self.completedLessonIds.clear()
      self.lastCourseId = undefined
      self.lastLessonId = undefined
    },
  }))

export const RootStore = types.model("RootStore", {
  courseStore: types.optional(CourseStore, { courses: [] }),
  progress: types.optional(ProgressStore, {}),
})

export type RootInstance = typeof RootStore.Type
export type RootSnapshotIn = typeof RootStore.CreationType
export type RootSnapshotOut = typeof RootStore.SnapshotType
