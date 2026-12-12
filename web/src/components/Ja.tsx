import { Fragment, useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2 } from 'lucide-react'
import type { JaSentence, Tri } from '../courses/types'
import { parseRuby } from '../lib/text'
import { hasJaAudio, speak, useJaVoice } from '../lib/speech'
import { useSettings } from '../state/store'
import { useT } from '../i18n/ui'
import { MeaningAudio, PronLine } from './Pron'

/** Japanese text honouring the kanji / furigana settings. */
export function Ja({ m, className = '', forceFurigana }: { m: string; className?: string; forceFurigana?: boolean }) {
  const { showKanji, showFurigana } = useSettings()
  const segs = parseRuby(m)
  return (
    <span lang="ja" className={className}>
      {segs.map((s, i) =>
        !s.reading ? (
          <Fragment key={i}>{s.base}</Fragment>
        ) : !showKanji ? (
          <Fragment key={i}>{s.reading}</Fragment>
        ) : showFurigana || forceFurigana ? (
          <ruby key={i}>
            {s.base}
            <rt>{s.reading}</rt>
          </ruby>
        ) : (
          <Fragment key={i}>{s.base}</Fragment>
        ),
      )}
    </span>
  )
}

/** en / bn content according to the explanation-language setting. */
export function Explain({ t, className = '', block = false }: { t: Tri; className?: string; block?: boolean }) {
  const { explain } = useSettings()
  if (explain === 'en') return <span lang="en" className={className}>{t.en}</span>
  if (explain === 'bn') return <span lang="bn" className={className}>{t.bn}</span>
  const Tag = block ? 'div' : 'span'
  return (
    <Tag className={className}>
      <span lang="en" className={block ? 'block' : ''}>{t.en}</span>
      {block ? null : <span className="text-ink-3"> · </span>}
      <span lang="bn" className={block ? 'block text-ink-2 mt-0.5' : 'text-ink-2'}>{t.bn}</span>
    </Tag>
  )
}

export function AudioButton({ text, size = 'md', label }: { text: string; size?: 'sm' | 'md' | 'lg'; label?: string }) {
  const voice = useJaVoice()
  const { rate } = useSettings()
  const { t } = useT()
  const [playing, setPlaying] = useState(false)
  const dims = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9'
  const icon = size === 'sm' ? 14 : size === 'lg' ? 22 : 17
  const disabled = voice === 'none' && !hasJaAudio(text)
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      disabled={disabled}
      title={disabled ? t('noVoice') : (label ?? t('play'))}
      aria-label={disabled ? t('noVoice') : (label ?? t('play'))}
      onClick={(e) => {
        e.stopPropagation()
        setPlaying(true)
        speak(text, rate, () => setPlaying(false))
      }}
      className={`relative inline-flex ${dims} shrink-0 items-center justify-center rounded-full border border-line bg-sheet text-ink-2 transition-colors hover:border-shu hover:text-shu disabled:opacity-40`}
    >
      {playing && (
        <motion.span
          className="absolute inset-0 rounded-full border border-shu"
          initial={{ scale: 1, opacity: 0.7 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
      <Volume2 size={icon} strokeWidth={1.8} />
    </motion.button>
  )
}

/** A Japanese sentence with optional romaji / English / Bangla lines below. */
export function Sentence({
  s,
  size = 'md',
  audio = true,
  hideTranslations = false,
}: {
  s: JaSentence
  size?: 'sm' | 'md' | 'lg'
  audio?: boolean
  hideTranslations?: boolean
}) {
  const { showEn, showBn, showRomaji } = useSettings()
  const jaSize = size === 'lg' ? 'text-2xl md:text-[1.7rem] leading-[2.2]' : size === 'sm' ? 'text-base leading-[2]' : 'text-lg md:text-xl leading-[2.1]'
  return (
    <div className="flex items-start gap-3">
      {audio && (
        <div className="pt-2">
          <AudioButton text={s.ja} size="sm" />
        </div>
      )}
      <div className="min-w-0">
        <Ja m={s.ja} className={`${jaSize} text-ink`} />
        {showRomaji && <div className="text-sm italic text-ink-3 font-serif">{s.romaji}</div>}
        {!hideTranslations && <PronLine romaji={s.romaji} />}
        {!hideTranslations && (
          <div className="mt-0.5 space-y-0.5 text-[0.93rem]">
            {showEn && <div lang="en" className="text-ink-2">{s.en} <MeaningAudio text={s.en} lang="en" /></div>}
            {showBn && <div lang="bn" className="text-ink-2">{s.bn} <MeaningAudio text={s.bn} lang="bn" /></div>}
          </div>
        )}
      </div>
    </div>
  )
}
