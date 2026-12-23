import type { CSSProperties, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Check, Headphones, Layers, MessageCircle, Puzzle, Target, Trophy } from 'lucide-react'
import type { SectionKey } from '../lib/progress'

// Bright fills used across the app: [colour, edge, text on top].
const TONES = {
  green: ['#6fdc1c', '#4ba908', '#123a00'],
  sky: ['#4cc3ff', '#1595d3', '#06324a'],
  orange: ['#ffa53d', '#d67805', '#472600'],
  purple: ['#bd94ff', '#8857df', '#2b0f5e'],
  pink: ['#ff8fae', '#dc537a', '#550a22'],
  sun: ['#ffd447', '#d5a300', '#443300'],
} as const
export type Tone = keyof typeof TONES

/** Sets --c/--e/--k for .banner, .disc, .fill and .btn-solid. */
export const tone = (k: Tone) => {
  const [c, e, t] = TONES[k]
  return { '--c': c, '--e': e, '--k': t } as CSSProperties
}

export const sectionLook: Record<SectionKey, { tone: Tone; icon: typeof Layers }> = {
  vocab: { tone: 'sky', icon: Layers },
  grammar: { tone: 'purple', icon: Puzzle },
  conversation: { tone: 'sun', icon: MessageCircle },
  reading: { tone: 'orange', icon: BookOpen },
  listening: { tone: 'pink', icon: Headphones },
  practice: { tone: 'green', icon: Target },
  test: { tone: 'sun', icon: Trophy },
}

/** Sideways offsets that make a column of discs wind like a trail. */
const WAVE = [0, 48, 72, 48, 0, -48, -72, -48]
export const wave = (i: number): CSSProperties => ({ translate: `${WAVE[i % WAVE.length]}px 0` })

/** A round, pressable step on a path. `value` (0–1) draws a progress ring. */
export function Disc({ value, look, next = false, children }: { value: number; look: Tone; next?: boolean; children: ReactNode }) {
  const partial = value > 0 && value < 1
  return (
    <span className={`disc ${value > 0 || next ? 'lit' : ''} ${next && !partial ? 'next' : ''}`} style={tone(look)}>
      {partial && (
        <svg aria-hidden viewBox="0 0 108 100" className="pointer-events-none absolute -left-4 -top-3 h-[100px] w-[108px] max-w-none">
          <ellipse cx="54" cy="50" rx="50" ry="46" fill="none" stroke="var(--color-line)" strokeWidth="6" />
          <motion.ellipse cx="54" cy="50" rx="50" ry="46" fill="none" stroke="var(--e)" strokeWidth="6" strokeLinecap="round" transform="rotate(-90 54 50)" initial={{ pathLength: 0 }} animate={{ pathLength: value }} transition={{ duration: 0.8 }} />
        </svg>
      )}
      {children}
      {value >= 1 && (
        <span className="absolute -bottom-3 -right-1 grid h-8 w-8 place-items-center rounded-full border-2 border-line bg-sheet text-matcha">
          <Check size={18} strokeWidth={4} aria-hidden />
        </span>
      )}
    </span>
  )
}

/** Daru, a daruma doll: the app's mascot. Decorative. */
export function Daru({ size = 112, className = '' }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 200 200" className={`shrink-0 ${className}`}>
      <ellipse cx="100" cy="184" rx="62" ry="9" fill="var(--color-line)" />
      <path d="M100 16c50 0 80 36 80 86 0 48-32 80-80 80s-80-32-80-80c0-50 30-86 80-86z" fill="#f0475c" />
      <path d="M150 34c19 16 30 40 30 68 0 48-32 80-80 80-12 0-23-2-33-6 60-4 98-44 83-142z" fill="#cf2f4a" />
      <path d="M56 32q14-12 34-14" fill="none" stroke="#ff9aa6" strokeWidth="8" strokeLinecap="round" />
      <path d="M100 48c36 0 56 14 56 38s-22 40-56 40-56-16-56-40 20-38 56-38z" fill="#fff1df" />
      <path d="M58 66q14-13 30-5M142 66q-14-13-30-5" fill="none" stroke="#33363f" strokeWidth="8" strokeLinecap="round" />
      <circle cx="76" cy="86" r="11" fill="#33363f" /><circle cx="124" cy="86" r="11" fill="#33363f" />
      <circle cx="80" cy="82" r="4" fill="#fff" /><circle cx="128" cy="82" r="4" fill="#fff" />
      <circle cx="59" cy="100" r="7" fill="#ffb3bd" /><circle cx="141" cy="100" r="7" fill="#ffb3bd" />
      <path d="M88 101q12 15 24 0z" fill="#33363f" stroke="#33363f" strokeWidth="4" strokeLinejoin="round" />
      <path d="M52 142q-6 16 8 26M148 142q6 16-8 26M76 146q24 14 48 0M82 162q18 9 36 0" fill="none" stroke="#ffd447" strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}
