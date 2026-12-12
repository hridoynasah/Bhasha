import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { course } from '../courses'
import type { KanjiEntry } from '../courses/types'
import { useStore } from '../state/store'
import { useT } from '../i18n/ui'
import { AudioButton, Ja } from '../components/Ja'
import { PageHeader } from '../components/Shell'
import { StrokeOrder, WritingCanvas } from '../components/Writing'
import { shuffle } from '../lib/text'

const all = course.characters ?? []
const key = (ch: string) => `kanji:${ch}`

export default function KanjiStudio() {
  const { t, num } = useT()
  const [view, setView] = useState<'list' | 'quiz'>('list')
  const [sel, setSel] = useState<KanjiEntry>(all[0])
  const { state } = useStore()
  const known = all.filter((k) => (state.kana[key(k.ch)]?.right ?? 0) > 0).length

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader eyebrow={`JLPT N5 · ${num(all.length)} · ${t('kanjiKnown')} ${num(known)}`} title={t('nav_kanji')} titleJa="漢字">
        <div className="flex rounded-full border border-line bg-sheet p-1">
          {(['list', 'quiz'] as const).map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`relative rounded-full px-4 py-1.5 text-sm ${view === v ? 'text-paper' : 'text-ink-2'}`}>
              {view === v && <motion.span layoutId="kjview" className="absolute inset-0 rounded-full bg-shu" />}
              <span className="relative">{v === 'list' ? t('chart') : t('quiz')}</span>
            </button>
          ))}
        </div>
      </PageHeader>

      {view === 'list' ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
          <div className="sheet grid grid-cols-5 gap-1.5 self-start p-3 sm:grid-cols-8 md:p-5 xl:grid-cols-10">
            {all.map((k) => {
              const active = sel.ch === k.ch
              const isKnown = (state.kana[key(k.ch)]?.right ?? 0) > 0
              return (
                <motion.button
                  key={k.ch}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSel(k)}
                  aria-pressed={active}
                  title={k.en}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-lg border transition-colors ${active ? 'border-ink bg-ink text-paper' : 'border-line-2 bg-[#fffdf8] hover:border-ink-3'}`}
                >
                  <span lang="ja" className="font-display text-2xl leading-none md:text-3xl">{k.ch}</span>
                  {isKnown && !active && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-matcha" aria-hidden />}
                </motion.button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.aside key={sel.ch} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-5 lg:w-[320px]">
              <div className="flex items-start gap-4">
                <span lang="ja" className="font-display text-7xl leading-none text-ink">{sel.ch}</span>
                <div className="min-w-0">
                  <div className="font-serif text-xl text-ink">{sel.en}</div>
                  <div lang="bn" className="text-lg text-ink-2">{sel.bn}</div>
                  <div className="mt-1 text-xs text-ink-3">{num(sel.strokes)} {t('strokes')}</div>
                </div>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                <dt className="eyebrow pt-0.5">{t('onReading')}</dt>
                <dd lang="ja" className="font-jp text-ink">{sel.on.join('・') || '—'}</dd>
                <dt className="eyebrow pt-0.5">{t('kunReading')}</dt>
                <dd lang="ja" className="font-jp text-ink">{sel.kun.join('・') || '—'}</dd>
              </dl>
              <div>
                <div className="eyebrow mb-2">{t('example')}</div>
                <ul className="space-y-2">
                  {sel.words.map((w) => (
                    <li key={w.ja} className="flex items-center gap-3 rounded-lg border border-line-2 bg-[#fffdf8] px-3 py-2">
                      <AudioButton text={w.ja} size="sm" />
                      <div className="min-w-0">
                        <Ja m={w.ja} className="font-jp text-lg text-ink" />
                        <div className="text-xs text-ink-3"><span className="font-serif italic">{w.romaji}</span> · {w.en} · <span lang="bn">{w.bn}</span></div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="eyebrow mb-2">{t('strokeOrder')}</div>
                <StrokeOrder ch={sel.ch} />
              </div>
              <div>
                <div className="eyebrow mb-2">{t('writeHere')}</div>
                <WritingCanvas ch={sel.ch} size={240} />
              </div>
            </motion.aside>
          </AnimatePresence>
        </div>
      ) : (
        <KanjiQuiz />
      )}
    </div>
  )
}

function KanjiQuiz() {
  const { t, pick, num } = useT()
  const { recordKana } = useStore()
  const [round, setRound] = useState(0)
  const qs = useMemo(
    () =>
      shuffle(all).slice(0, 10).map((k) => ({
        k,
        options: shuffle([k, ...shuffle(all.filter((x) => x.ch !== k.ch)).slice(0, 3)]),
      })),
    [round],
  )
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)

  if (i >= qs.length) {
    return (
      <div className="sheet mx-auto max-w-md p-8 text-center">
        <div className="font-display text-5xl text-ink">{num(score)} / {num(qs.length)}</div>
        <button className="btn btn-primary mt-6" onClick={() => { setRound(round + 1); setI(0); setScore(0); setPicked(null) }}>
          <RotateCcw size={16} /> {t('newRound')}
        </button>
      </div>
    )
  }

  const q = qs[i]
  const choose = (o: KanjiEntry) => {
    if (picked) return
    const ok = o.ch === q.k.ch
    setPicked(o.ch)
    if (ok) setScore(score + 1)
    recordKana(key(q.k.ch), ok)
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-4 text-center text-sm text-ink-3">{num(i + 1)} / {num(qs.length)} · {t('kanjiQuizPrompt')}</div>
      <motion.div key={q.k.ch} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sheet mb-6 flex h-44 items-center justify-center">
        <span lang="ja" className="font-display text-8xl text-ink">{q.k.ch}</span>
      </motion.div>
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((o) => {
          const right = picked && o.ch === q.k.ch
          const wrong = picked === o.ch && o.ch !== q.k.ch
          return (
            <motion.button
              key={o.ch}
              whileTap={{ scale: 0.97 }}
              animate={wrong ? { x: [0, -6, 6, -4, 4, 0] } : {}}
              onClick={() => choose(o)}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${right ? 'border-matcha bg-matcha-soft' : wrong ? 'border-shu bg-shu-soft' : 'border-line bg-sheet hover:border-ink-3'}`}
            >
              <span>{pick({ en: o.en, bn: o.bn })}</span>
              {right && <Check size={18} className="text-matcha" />}
              {wrong && <X size={18} className="text-shu" />}
            </motion.button>
          )
        })}
      </div>
      {picked && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="text-sm text-ink-2">
            <Ja m={q.k.words[0].ja} className="font-jp" /> — {pick({ en: q.k.words[0].en, bn: q.k.words[0].bn })}
          </div>
          <button className="btn btn-primary" onClick={() => { setI(i + 1); setPicked(null) }}>
            {t('continue')} <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
