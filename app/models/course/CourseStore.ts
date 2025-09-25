import { types, SnapshotIn, Instance } from "mobx-state-tree"

import { CourseModel } from "./CourseModel"

export const CourseStore = types
  .model("CourseStore", {
    courses: types.array(CourseModel),
  })
  .views((self) => ({
    courseBySlug(slug: string) {
      return self.courses.find((c) => c.slug === slug)
    },
    lessonsFor(slug: string) {
      return this.courseBySlug(slug)?.lessons ?? []
    },
    lessonById(lessonId: string) {
      for (const c of self.courses) {
        const f = c.lessons.find((l) => l.id === lessonId)
        if (f) return f
      }
      return undefined
    },
  }))
  .actions((self) => {
    function loadSeed(seed: { courses: SnapshotIn<typeof CourseModel>[] }) {
      self.courses.clear()
      seed.courses.forEach((cSnap) => {
        self.courses.push(CourseModel.create(cSnap))
      })
    }

    function ensureCourse(slug: string, title = slug): Instance<typeof CourseModel> {
      let c = self.courses.find((x) => x.slug === slug) as Instance<typeof CourseModel> | undefined
      if (!c) {
        c = CourseModel.create({
          id: `c_${Date.now()}`,
          slug,
          title,
          lessons: [],
        })
        self.courses.push(c)
      }
      return c
    }

    function addCourse(course: SnapshotIn<typeof CourseModel>) {
      self.courses.push(CourseModel.create(course))
    }

    function addLessonToCourse(slug: string, lesson: any) {
      const course = ensureCourse(slug, "Basics")
      // lesson là snapshot -> push trực tiếp, MST sẽ cast đúng
      course.lessons.push(lesson as any)
    }

    function addQuestionToLesson(lessonId: string, question: any) {
      for (const c of self.courses) {
        const l = c.lessons.find((ls) => ls.id === lessonId)
        if (l) {
          l.questions.push(question as any)
          return
        }
      }
    }

    function unlockLesson(lessonId: string) {
      for (const c of self.courses) {
        const l = c.lessons.find((ls) => ls.id === lessonId)
        if (l) {
          l.locked = false
          return
        }
      }
    }

    /** 🔑 Mở khoá tuyến tính */
    function enforceUnlockLinear(completedLessonIds: string[], courseSlug: string) {
      const course = self.courses.find((c) => c.slug === courseSlug)
      if (!course || course.lessons.length === 0) return
      course.lessons.forEach((lesson, idx) => {
        if (idx === 0) lesson.locked = false
        else {
          const prev = course.lessons[idx - 1]
          lesson.locked = !completedLessonIds.includes(prev.id)
        }
      })
    }

    return {
      loadSeed,
      ensureCourse,
      addCourse,
      addLessonToCourse,
      addQuestionToLesson,
      unlockLesson,
      enforceUnlockLinear,
    }
  })
