import type { Course } from '../types'
import { curriculum } from './curriculum'
import { allKana, kanaRows } from './kana'
import { kanjiN5 } from './kanji'
import lesson01 from './lesson01'
import lesson02 from './lesson02'
import lesson03 from './lesson03'
import lesson04 from './lesson04'
import lesson05 from './lesson05'
import lesson06 from './lesson06'
import lesson07 from './lesson07'
import lesson08 from './lesson08'
import lesson09 from './lesson09'
import lesson10 from './lesson10'
import lesson11 from './lesson11'
import lesson12 from './lesson12'
import lesson13 from './lesson13'
import lesson14 from './lesson14'
import lesson15 from './lesson15'

const lessons = [lesson01, lesson02, lesson03, lesson04, lesson05, lesson06, lesson07, lesson08, lesson09, lesson10, lesson11, lesson12, lesson13, lesson14, lesson15]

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
