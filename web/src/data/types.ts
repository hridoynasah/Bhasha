// Core content types. Japanese text uses a light ruby markup:
//   "{先生|せんせい}です" → 先生 with the reading せんせい over it.
// Everything outside braces is plain kana / punctuation.

export type Lang = 'en' | 'bn' | 'ja'
export type Tri = { en: string; bn: string }
export type TriList = { en: string[]; bn: string[] }

export interface JaSentence {
  ja: string
  romaji: string
  en: string
  bn: string
}

export type Category =
  | 'pronoun'
  | 'person'
  | 'occupation'
  | 'place'
  | 'question'
  | 'expression'
  | 'suffix'
  | 'country'
  | 'answer'

export interface VocabItem {
  id: string
  lesson: number
  ja: string
  kana: string
  romaji: string
  en: string
  bn: string
  category: Category
  note?: Tri
  example: JaSentence
  related?: string[]
  /** extra accepted answers when typing the meaning */
  acceptEn?: string[]
  acceptBn?: string[]
}

export interface StructurePart {
  ja: string
  label: Tri
}

export interface GrammarPoint {
  id: string
  pattern: string
  title: Tri
  meaning: Tri
  explanation: TriList
  structure: StructurePart[]
  compare: { ja: string; en: string; bn: string; note: Tri }
  examples: JaSentence[]
  mistakes: { wrong: string; right: string; why: Tri }[]
}

export interface Person {
  id: string
  ja: string
  en: string
  bn: string
  role: Tri
}

export interface DialogueLine {
  speaker: string
  s: JaSentence
}

export interface Dialogue {
  title: Tri
  scene: Tri
  lines: DialogueLine[]
}

export type Skill = 'vocab' | 'grammar' | 'reading' | 'listening'

export interface ChoiceOption {
  ja?: string
  text?: Tri
}

export interface ChoiceExercise {
  kind: 'choice'
  id: string
  skill: Skill
  instruction: Tri
  ja?: string
  /** kana or markup to be spoken instead of shown (listening) */
  audio?: string
  context?: Tri
  options: ChoiceOption[]
  answer: number
  explain: Tri
}

export interface OrderExercise {
  kind: 'order'
  id: string
  skill: Skill
  instruction: Tri
  meaning: Tri
  /** tokens in the correct order (markup allowed) */
  tokens: string[]
  explain: Tri
}

export interface TypeExercise {
  kind: 'type'
  id: string
  skill: Skill
  instruction: Tri
  prompt?: Tri
  audio?: string
  /** accepted Japanese answers (kana or kanji, spacing ignored) */
  acceptJa: string[]
  /** accepted romaji answers (spacing ignored) */
  acceptRomaji: string[]
  model: string
  explain: Tri
}

export type Exercise = ChoiceExercise | OrderExercise | TypeExercise

export interface ReadingText {
  title: Tri
  body: JaSentence[]
  questions: ChoiceExercise[]
}

export interface Lesson {
  number: number
  title: Tri
  titleJa: string
  objectives: TriList
  cast: Person[]
  vocab: VocabItem[]
  grammar: GrammarPoint[]
  dialogue: Dialogue
  reading: ReadingText
  listening: Exercise[]
  practice: Exercise[]
  assessment: Exercise[]
  culture: Tri
}

export interface LessonOutline {
  number: number
  titleJa: string
  title: Tri
  grammar: string[]
  available: boolean
}
