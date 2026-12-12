import type { Lesson } from '../courses/types'
import type { State } from '../state/store'
import { isLearned, isMastered, today, addDays } from './srs'

export type SectionKey = 'vocab' | 'grammar' | 'conversation' | 'reading' | 'listening' | 'practice' | 'test'
export const sectionOrder: SectionKey[] = ['vocab', 'grammar', 'conversation', 'reading', 'listening', 'practice', 'test']

export function lessonSections(s: State, l: Lesson) {
  const solved = (ids: string[]) => ids.filter((id) => s.exercises[id]?.correct).length
  const vocabIntro = l.vocab.filter((w) => s.srs[w.id]).length
  const grammarSeen = l.grammar.filter((g) => s.grammarViewed.includes(g.id)).length
  const reading = solved(l.reading.questions.map((q) => q.id))
  const listening = solved(l.listening.map((q) => q.id))
  const practice = solved(l.practice.map((q) => q.id))
  const best = s.assessments[`l${l.number}`]?.best ?? 0
  const frac: Record<SectionKey, number> = {
    vocab: vocabIntro / l.vocab.length,
    grammar: grammarSeen / l.grammar.length,
    conversation: s.sections[`l${l.number}:conversation`] ? 1 : 0,
    reading: reading / l.reading.questions.length,
    listening: listening / l.listening.length,
    practice: practice / l.practice.length,
    test: best >= 70 ? 1 : 0,
  }
  const done = sectionOrder.filter((k) => frac[k] >= 1).length
  return { frac, done, total: sectionOrder.length, overall: sectionOrder.reduce((a, k) => a + Math.min(1, frac[k]), 0) / sectionOrder.length }
}

export function vocabSummary(s: State, ids: string[]) {
  const cards = ids.map((id) => s.srs[id]).filter(Boolean)
  return {
    introduced: cards.length,
    learned: cards.filter(isLearned).length,
    mastered: cards.filter(isMastered).length,
    due: cards.filter((c) => c.due <= today()).length,
    lapsed: cards.filter((c) => c.lapses > 0).length,
  }
}

export function streak(s: State) {
  const active = (d: string) => (s.study[d] ?? -1) >= 0 && d in s.study
  let d = today()
  if (!active(d)) d = addDays(d, -1)
  let n = 0
  while (active(d)) {
    n++
    d = addDays(d, -1)
  }
  return n
}

/** First-try accuracy per skill, only counting exercises attempted. */
export function skillAccuracy(s: State) {
  const by: Record<string, { first: number; total: number }> = {}
  for (const r of Object.values(s.exercises)) {
    const b = (by[r.skill] ??= { first: 0, total: 0 })
    b.total++
    if (r.firstTry) b.first++
  }
  return by
}
