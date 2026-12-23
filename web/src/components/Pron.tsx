import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Turtle, Volume2 } from 'lucide-react'
import { pronBn, pronEn, syllables } from '../lib/pron'
import { hasEnAudio, hasJaAudio, speak, speakIn, useJaVoice, useVoiceFor } from '../lib/speech'
import { useSettings } from '../state/store'
import { useT } from '../i18n/ui'

/** Written pronunciation in English respelling and Bangla letters. */
export function PronLine({ romaji, size = 'sm' }: { romaji: string; size?: 'sm' | 'md' }) {
  const { showPron } = useSettings()
  const { t } = useT()
  if (!showPron) return null
  const txt = size === 'md' ? 'text-[0.95rem]' : 'text-[0.82rem]'
  return (
    <div className={`mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 ${txt}`} aria-label={t('pron')}>
      <span className="inline-flex items-baseline gap-1.5" title={t('sayEn')}>
        <span className="rounded bg-ai-soft px-1 text-[0.62rem] font-extrabold tracking-wide text-ai">EN</span>
        <span lang="en" className="font-serif italic text-ai">{pronEn(romaji)}</span>
      </span>
      <span className="inline-flex items-baseline gap-1.5" title={t('sayBn')}>
        <span lang="bn" className="rounded bg-kin-soft px-1 text-[0.62rem] font-extrabold text-kin">বাং</span>
        <span lang="bn" className="text-kin">{pronBn(romaji)}</span>
      </span>
    </div>
  )
}

/** Speaker for the English or Bangla meaning. */
export function MeaningAudio({ text, lang }: { text: string; lang: 'en' | 'bn' }) {
  const voice = useVoiceFor(lang)
  const { t } = useT()
  const [on, setOn] = useState(false)
  const off = voice === 'none' && !(lang === 'en' && hasEnAudio(text))
  const label = off ? t(lang === 'en' ? 'noVoiceEn' : 'noVoiceBn') : t(lang === 'en' ? 'playEn' : 'playBn')
  return (
    <button
      type="button"
      disabled={off}
      title={label}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation()
        setOn(true)
        speakIn(text, lang, 0.95, () => setOn(false))
      }}
      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full align-middle transition-colors disabled:opacity-30 ${on ? 'text-shu' : 'text-ink-3 hover:text-ink'}`}
    >
      <Volume2 size={13} strokeWidth={1.8} />
    </button>
  )
}

/**
 * Duolingo-style syllable player: tiles bounce in turn while the Japanese
 * plays, at normal speed or slowly.
 */
export function SyllablePlayer({ ja, romaji }: { ja: string; romaji: string }) {
  const { rate } = useSettings()
  const { t } = useT()
  const voice = useJaVoice()
  const syl = syllables(romaji)
  const [active, setActive] = useState(-1)
  const [done, setDone] = useState(false)
  const timers = useRef<number[]>([])

  const clear = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => () => clear(), [])

  const play = (r: number) => {
    clear()
    setDone(false)
    const step = 210 / r
    speak(ja, r)
    syl.forEach((_, i) => timers.current.push(window.setTimeout(() => setActive(i), 120 + i * step)))
    timers.current.push(
      window.setTimeout(() => {
        setActive(-1)
        setDone(true)
        timers.current.push(window.setTimeout(() => setDone(false), 900))
      }, 120 + syl.length * step + 150),
    )
  }

  if (!syl.length) return null
  return (
    <div className="rounded-2xl border-2 border-line bg-sheet p-3.5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="eyebrow">{t('listenSyl')}</span>
        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => play(rate)}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky text-sky-k shadow-[0_3px_0_var(--color-sky-e)] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-sky-e)] disabled:opacity-40"
            aria-label={t('play')}
            title={voice === 'none' ? t('noVoice') : t('play')}
          >
            <Volume2 size={17} />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => play(Math.max(0.45, rate * 0.55))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-ai/30 bg-ai-soft text-ai shadow-[0_3px_0_var(--color-sky)] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-sky)] disabled:opacity-40"
            aria-label={t('slow')}
            title={t('slow')}
          >
            <Turtle size={17} />
          </motion.button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {syl.map((s, i) => {
          const on = i === active
          return (
            <motion.div
              key={i}
              animate={on ? { y: -7, scale: 1.12 } : done ? { y: [0, -3, 0], scale: 1 } : { y: 0, scale: 1 }}
              transition={on ? { type: 'spring', stiffness: 600, damping: 14 } : { duration: 0.35, delay: done ? i * 0.03 : 0 }}
              className={`flex min-w-[3.2rem] flex-col items-center rounded-lg border-2 px-2 pb-1 pt-1.5 transition-colors ${
                on ? 'border-ai bg-ai text-paper' : done ? 'border-matcha/50 bg-matcha-soft' : 'border-line-2 border-b-[3px] bg-card'
              }`}
            >
              <span lang="bn" className={`text-base leading-tight ${on ? 'text-paper' : 'text-ink'}`}>{s.bn}</span>
              <span lang="en" className={`font-serif text-[0.72rem] italic ${on ? 'text-paper/80' : 'text-ink-3'}`}>{s.en}</span>
            </motion.div>
          )
        })}
        <AnimatePresence>
          {done && (
            <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, opacity: 0 }} className="self-center text-lg text-matcha" aria-hidden>
              ✓
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-2.5 text-[0.7rem] text-ink-3">{voice === 'none' && !hasJaAudio(ja) ? t('noVoice') : t('ttsNote')}</p>
    </div>
  )
}
