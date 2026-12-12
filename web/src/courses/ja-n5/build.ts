// Small builders that keep the lesson files readable.
import type { Category, ChoiceExercise, JaSentence, OrderExercise, Skill, Tri, TypeExercise, VocabItem } from '../types'

export const T = (en: string, bn: string): Tri => ({ en, bn })
export const s = (ja: string, romaji: string, en: string, bn: string): JaSentence => ({ ja, romaji, en, bn })

export const vocabFor = (lesson: number) =>
  (id: string, ja: string, kana: string, romaji: string, en: string, bn: string, category: Category, example: JaSentence, extra: Partial<VocabItem> = {}): VocabItem =>
    ({ id: `l${lesson}-${id}`, lesson, ja, kana, romaji, en, bn, category, example, ...extra })

export const I = {
  particle: T('Choose the particle.', 'সঠিক কণা বেছে নিন।'),
  word: T('Choose the right word.', 'সঠিক শব্দটি বেছে নিন।'),
  order: T('Put the words in order.', 'শব্দগুলো সঠিক ক্রমে সাজান।'),
  write: T('Write in Japanese (kana, kanji or romaji).', 'জাপানিতে লিখুন (কানা, কানজি বা রোমাজি)।'),
  tf: T('True or false?', 'সত্য না মিথ্যা?'),
  meaning: T('What does this mean?', 'এর অর্থ কী?'),
  listen: T('Listen. What does the speaker say?', 'শুনুন। বক্তা কী বললেন?'),
  dictation: T('Dictation: type what you hear, in kana or romaji.', 'শ্রুতলিখন: যা শুনলেন তা কানা বা রোমাজিতে লিখুন।'),
  answer: T('Choose the right answer.', 'সঠিক উত্তরটি বেছে নিন।'),
}

type Extra = { ja?: string; audio?: string; context?: Tri }

/** Multiple choice with Japanese options. */
export const cj = (id: string, skill: Skill, instruction: Tri, options: string[], answer: number, explain: Tri, extra: Extra = {}): ChoiceExercise =>
  ({ kind: 'choice', id, skill, instruction, options: options.map((ja) => ({ ja })), answer, explain, ...extra })

/** Multiple choice with English/Bangla options. */
export const ct = (id: string, skill: Skill, instruction: Tri, options: [string, string][], answer: number, explain: Tri, extra: Extra = {}): ChoiceExercise =>
  ({ kind: 'choice', id, skill, instruction, options: options.map(([en, bn]) => ({ text: { en, bn } })), answer, explain, ...extra })

export const tf = (id: string, ja: string, isTrue: boolean, explain: Tri): ChoiceExercise =>
  ct(id, 'reading', I.tf, [['True', 'সত্য'], ['False', 'মিথ্যা']], isTrue ? 0 : 1, explain, { ja })

export const ord = (id: string, meaning: Tri, tokens: string[], explain: Tri): OrderExercise =>
  ({ kind: 'order', id, skill: 'grammar', instruction: I.order, meaning, tokens, explain })

export const wr = (id: string, prompt: Tri, acceptJa: string[], acceptRomaji: string[], model: string, explain: Tri): TypeExercise =>
  ({ kind: 'type', id, skill: 'grammar', instruction: I.write, prompt, acceptJa, acceptRomaji, model, explain })

export const dict = (id: string, audio: string, acceptJa: string[], acceptRomaji: string[], explain: Tri): TypeExercise =>
  ({ kind: 'type', id, skill: 'listening', instruction: I.dictation, audio, acceptJa, acceptRomaji, model: audio, explain })

export const P = (ja: string, en: string, bn: string) => ({ ja, label: T(en, bn) })
