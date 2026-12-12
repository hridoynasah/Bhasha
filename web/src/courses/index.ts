import type { Course, Lesson, VocabItem } from './types'
import japaneseN5 from './ja-n5'

// Register new language packs here (e.g. Korean TOPIK I). The app reads the
// active course through these helpers only.
export const courses: Course[] = [japaneseN5]
export const course: Course = courses[0]

export const getLesson = (n: number): Lesson | undefined => course.lessons.find((l) => l.number === n)
export const firstLesson = course.lessons[0]
export const allVocab: VocabItem[] = course.lessons.flatMap((l) => l.vocab)
export const findWord = (id: string) => allVocab.find((w) => w.id === id)
export const lastLessonNumber = course.lessons[course.lessons.length - 1].number

/** The lesson to continue: the first one not fully complete, else the last. */
export function currentLesson(done: (l: Lesson) => boolean): Lesson {
  return course.lessons.find((l) => !done(l)) ?? course.lessons[course.lessons.length - 1]
}
