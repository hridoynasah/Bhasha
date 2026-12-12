// SM-2 spaced repetition, with "forgot" cards returning to today's queue.

export interface SrsCard {
  id: string
  ef: number
  interval: number
  reps: number
  due: string // YYYY-MM-DD
  lapses: number
  reviews: number
  last?: string
}

export type Rating = 'forgot' | 'hard' | 'medium' | 'easy'
const Q: Record<Rating, number> = { forgot: 1, hard: 3, medium: 4, easy: 5 }

export const today = (d = new Date()) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number)
  return today(new Date(y, m - 1, d + n))
}

export function newCard(id: string): SrsCard {
  return { id, ef: 2.5, interval: 0, reps: 0, due: today(), lapses: 0, reviews: 0 }
}

export function review(card: SrsCard, rating: Rating): SrsCard {
  const q = Q[rating]
  const c = { ...card, reviews: card.reviews + 1, last: today() }
  if (q < 3) {
    c.reps = 0
    c.interval = 0
    c.lapses += 1
  } else {
    c.reps += 1
    if (c.reps === 1) c.interval = rating === 'easy' ? 3 : 1
    else if (c.reps === 2) c.interval = rating === 'hard' ? 3 : 6
    else c.interval = Math.round(c.interval * c.ef * (rating === 'hard' ? 0.8 : rating === 'easy' ? 1.3 : 1))
  }
  c.ef = Math.max(1.3, c.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)))
  c.due = addDays(today(), c.interval)
  return c
}

export const isDue = (c: SrsCard) => c.due <= today()
export const isMastered = (c: SrsCard) => c.interval >= 21
export const isLearned = (c: SrsCard) => c.reps >= 1
