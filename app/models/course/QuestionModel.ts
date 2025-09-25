import { types } from "mobx-state-tree"

export const QuestionModel = types.model("Question", {
  id: types.identifier,
  prompt: types.string, // câu hỏi hiển thị
  options: types.array(types.string),
  answer: types.number, // index đúng
  tips: types.maybe(types.string),
})
export type QuestionSnapshot = typeof QuestionModel.Type
