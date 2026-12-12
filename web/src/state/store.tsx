import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Lang } from '../courses/types'
import { newCard, review, today, type Rating, type SrsCard } from '../lib/srs'

// Local-first persistence. Everything the dashboard shows is derived from this
// object; nothing is invented. A future backend can sync the same shape.

export interface Settings {
  uiLang: Lang
  explain: 'en' | 'bn' | 'both'
  showEn: boolean
  showBn: boolean
  showRomaji: boolean
  showFurigana: boolean
  showKanji: boolean
  showPron: boolean
  rate: number
  theme: 'system' | 'light' | 'dark'
}

export interface ExerciseRecord {
  attempts: number
  correct: boolean
  firstTry: boolean
  skill: string
}

export interface State {
  version: 1
  settings: Settings
  srs: Record<string, SrsCard>
  bookmarks: string[]
  difficult: string[]
  vocabStats: Record<string, { right: number; wrong: number }>
  grammarViewed: string[]
  exercises: Record<string, ExerciseRecord>
  sections: Record<string, boolean>
  assessments: Record<string, { best: number; last: number; attempts: number; date: string }>
  kana: Record<string, { right: number; wrong: number }>
  study: Record<string, number> // seconds of active study per day
  notes: Record<string, string>
}

const KEY = 'bhasha:v1'
const OLD_KEYS = ['bhashapoth:v1', 'kotoba-michi:v1']

const defaults: State = {
  version: 1,
  settings: { uiLang: 'en', explain: 'both', showEn: true, showBn: true, showRomaji: false, showFurigana: true, showKanji: true, showPron: true, rate: 0.9, theme: 'system' },
  srs: {},
  bookmarks: [],
  difficult: [],
  vocabStats: {},
  grammarViewed: [],
  exercises: {},
  sections: {},
  assessments: {},
  kana: {},
  study: {},
  notes: {},
}

function load(): { state: State; error: string | null } {
  try {
    const raw = localStorage.getItem(KEY) ?? OLD_KEYS.map((k) => localStorage.getItem(k)).find(Boolean) ?? null
    if (!raw) return { state: defaults, error: null }
    const parsed = JSON.parse(raw) as Partial<State>
    return { state: { ...defaults, ...parsed, settings: { ...defaults.settings, ...parsed.settings } }, error: null }
  } catch {
    return { state: defaults, error: 'Saved progress could not be read, so the app started fresh.' }
  }
}

interface Ctx {
  state: State
  storageError: string | null
  set: (fn: (s: State) => State) => void
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
  rateCard: (id: string, r: Rating) => void
  introduce: (id: string) => void
  recordVocab: (id: string, ok: boolean) => void
  toggleBookmark: (id: string) => void
  toggleDifficult: (id: string, on?: boolean) => void
  recordExercise: (id: string, skill: string, ok: boolean) => void
  markSection: (key: string, done?: boolean) => void
  viewGrammar: (id: string) => void
  recordAssessment: (lesson: number, pct: number) => void
  recordKana: (ch: string, ok: boolean) => void
  touch: () => void
  reset: () => void
}

const StoreCtx = createContext<Ctx | null>(null)

const toggle = (arr: string[], id: string, on?: boolean) => {
  const has = arr.includes(id)
  const want = on ?? !has
  return want ? (has ? arr : [...arr, id]) : arr.filter((x) => x !== id)
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [{ state: initial, error }] = useState(load)
  const [state, setState] = useState<State>(initial)
  const [storageError, setStorageError] = useState<string | null>(error)
  const lastActive = useRef(Date.now())

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      setStorageError('Progress could not be saved in this browser (storage is full or blocked).')
    }
  }, [state])

  // Active study time: counted in 15 s steps while the tab is visible and the
  // learner has interacted within the last 90 s.
  useEffect(() => {
    const mark = () => (lastActive.current = Date.now())
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }))
    const t = setInterval(() => {
      if (document.visibilityState !== 'visible' || Date.now() - lastActive.current > 90_000) return
      const d = today()
      setState((s) => ({ ...s, study: { ...s.study, [d]: (s.study[d] ?? 0) + 15 } }))
    }, 15_000)
    return () => {
      evs.forEach((e) => window.removeEventListener(e, mark))
      clearInterval(t)
    }
  }, [])

  const set = useCallback((fn: (s: State) => State) => setState(fn), [])

  const api = useMemo<Ctx>(() => {
    const touchDay = (s: State): State => {
      const d = today()
      return s.study[d] ? s : { ...s, study: { ...s.study, [d]: 0 } }
    }
    return {
      state,
      storageError,
      set,
      setSetting: (k, v) => set((s) => ({ ...s, settings: { ...s.settings, [k]: v } })),
      rateCard: (id, r) =>
        set((s) => {
          const card = review(s.srs[id] ?? newCard(id), r)
          const difficult = r === 'forgot' || r === 'hard' ? toggle(s.difficult, id, true) : r === 'easy' ? toggle(s.difficult, id, false) : s.difficult
          return touchDay({ ...s, srs: { ...s.srs, [id]: card }, difficult })
        }),
      introduce: (id) => set((s) => (s.srs[id] ? s : touchDay({ ...s, srs: { ...s.srs, [id]: newCard(id) } }))),
      recordVocab: (id, ok) =>
        set((s) => {
          const st = s.vocabStats[id] ?? { right: 0, wrong: 0 }
          return touchDay({
            ...s,
            srs: s.srs[id] ? s.srs : { ...s.srs, [id]: newCard(id) },
            vocabStats: { ...s.vocabStats, [id]: ok ? { ...st, right: st.right + 1 } : { ...st, wrong: st.wrong + 1 } },
            difficult: ok ? s.difficult : toggle(s.difficult, id, true),
          })
        }),
      toggleBookmark: (id) => set((s) => ({ ...s, bookmarks: toggle(s.bookmarks, id) })),
      toggleDifficult: (id, on) => set((s) => ({ ...s, difficult: toggle(s.difficult, id, on) })),
      recordExercise: (id, skill, ok) =>
        set((s) => {
          const prev = s.exercises[id]
          const rec: ExerciseRecord = prev
            ? { ...prev, attempts: prev.attempts + 1, correct: prev.correct || ok }
            : { attempts: 1, correct: ok, firstTry: ok, skill }
          return touchDay({ ...s, exercises: { ...s.exercises, [id]: rec } })
        }),
      markSection: (key, done = true) => set((s) => ({ ...s, sections: { ...s.sections, [key]: done } })),
      viewGrammar: (id) => set((s) => (s.grammarViewed.includes(id) ? s : { ...s, grammarViewed: [...s.grammarViewed, id] })),
      recordAssessment: (lesson, pct) =>
        set((s) => {
          const k = `l${lesson}`
          const prev = s.assessments[k]
          return touchDay({
            ...s,
            assessments: { ...s.assessments, [k]: { best: Math.max(prev?.best ?? 0, pct), last: pct, attempts: (prev?.attempts ?? 0) + 1, date: today() } },
          })
        }),
      recordKana: (ch, ok) =>
        set((s) => {
          const st = s.kana[ch] ?? { right: 0, wrong: 0 }
          return touchDay({ ...s, kana: { ...s.kana, [ch]: ok ? { ...st, right: st.right + 1 } : { ...st, wrong: st.wrong + 1 } } })
        }),
      touch: () => set(touchDay),
      reset: () => set(() => ({ ...defaults, settings: state.settings })),
    }
  }, [state, storageError, set])

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const c = useContext(StoreCtx)
  if (!c) throw new Error('useStore outside provider')
  return c
}

export const useSettings = () => useStore().state.settings
