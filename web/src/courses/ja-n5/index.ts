import type { Course } from '../types'
import { curriculum } from './curriculum'
import { allKana, kanaRows } from './kana'
import { kanjiN5 } from './kanji'
import lesson01 from './lesson01'
import lesson02 from './lesson02'
import lesson03 from './lesson03'
import lesson04 from './lesson04'
import lesson05 from './lesson05'

const lessons = [lesson01, lesson02, lesson03, lesson04, lesson05]

const japaneseN5: Course = {
  id: 'ja-n5',
  speechLang: 'ja-JP',
  language: { en: 'Japanese', bn: 'জাপানি', native: '日本語' },
  level: 'N5',
  title: { en: 'Japanese · N5', bn: 'জাপানি · N5' },
  outline: curriculum.map((l) => ({ ...l, available: lessons.some((x) => x.number === l.number) })),
  lessons,
  script: { rows: kanaRows, all: allKana },
  characters: kanjiN5,
}

export default japaneseN5
