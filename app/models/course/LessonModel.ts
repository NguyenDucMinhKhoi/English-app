import { types } from "mobx-state-tree"

import { QuestionModel } from "./QuestionModel"

export const LessonModel = types.model("Lesson", {
  id: types.identifier,
  title: types.string,
  icon: types.optional(types.string, "📘"),
  minutes: types.optional(types.string, "5–7p"),
  locked: types.optional(types.boolean, false),
  crown: types.optional(types.number, 0),
  questions: types.array(QuestionModel),
})
export type LessonSnapshot = typeof LessonModel.Type
