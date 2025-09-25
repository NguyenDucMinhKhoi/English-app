import { types } from "mobx-state-tree"

import { LessonModel } from "./LessonModel"

export const CourseModel = types.model("Course", {
  id: types.identifier,
  slug: types.string, // vd: "basics-1"
  title: types.string, // tên khoá
  lessons: types.array(LessonModel),
})
export type CourseSnapshot = typeof CourseModel.Type
