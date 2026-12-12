import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { course } from '../courses'
import type { ScriptChar as Kana } from '../courses/types'

const kanaRows = course.script.rows
const allKana = course.script.all
import { useStore } from '../state/store'
import { useT } from '../i18n/ui'
import { AudioButton, Explain } from '../components/Ja'
import { PageHeader } from '../components/Shell'
import { StrokeOrder, WritingCanvas } from '../components/Writing'
import { shuffle } from '../lib/text'

type Script = 'h' | 'k'

export default function KanaStudio() {
  const { t } = useT()
  const [script, setScript] = useState<Script>('h')
  const [view, setView] = useState<'chart' | 'quiz'>('chart')
  const [sel, setSel] = useState<Kana>(allKana[0])
  const { state } = useStore()

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader eyebrow={t('chart')} title={t('nav_kana')} titleJa={script === 'h' ? 'ひらがな' : 'カタカナ'}>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-full border border-line bg-sheet p-1">
            {(['h', 'k'] as Script[]).map((s) => (
              <button key={s} aria-pressed={script === s} onClick={() => setScript(s)} className={`relative rounded-full px-4 py-1.5 text-sm ${script === s ? 'text-paper' : 'text-ink-2'}`}>
                {script === s && <motion.span layoutId="script" className="absolute inset-0 rounded-full bg-ink" />}
                <span className="relative">{s === 'h' ? t('hiragana') : t('katakana')}</span>
              </button>
            ))}
          </div>
          <div className="flex rounded-full border border-line bg-sheet p-1">
            {(['chart', 'quiz'] as const).map((v) => (
              <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`relative rounded-full px-4 py-1.5 text-sm ${view === v ? 'text-paper' : 'text-ink-2'}`}>
                {view === v && <motion.span layoutId="kview" className="absolute inset-0 rounded-full bg-shu" />}
                <span className="relative">{v === 'chart' ? t('chart') : t('quiz')}</span>
              </button>
            ))}
          </div>
        </div>
      </PageHeader>

      {view === 'chart' ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
          <div className="sheet overflow-x-auto p-3 md:p-5">
            <table className="w-full border-separate border-spacing-1.5">
              <tbody>
                {kanaRows.map((row, ri) => (
                  <tr key={ri}>
                    {row.cells.map((c, ci) => {
                      if (!c) return <td key={ci} />
                      const ch = script === 'h' ? c.h : c.k
                      const active = sel.h === c.h
                      const known = (state.kana[c.h]?.right ?? 0) > 0
                      return (
                        <td key={ci}>
                          <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSel(c)}
                            aria-pressed={active}
                            className={`relative flex h-16 w-full min-w-14 flex-col items-center justify-center rounded-lg border transition-colors ${active ? 'border-ink bg-ink text-paper' : 'border-line-2 bg-[#fffdf8] hover:border-ink-3'}`}
                          >
                            <span lang="ja" className="font-jp text-2xl leading-none">{ch}</span>
                            <span className={`mt-1 text-[0.68rem] ${active ? 'text-paper/70' : 'text-ink-3'}`}>{c.romaji}</span>
                            {known && !active && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-matcha" aria-hidden />}
                          </motion.button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AnimatePresence mode="wait">
            <motion.aside key={sel.h + script} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-6 lg:w-[300px]">
              <div className="flex items-center gap-4">
                <span lang="ja" className="font-jp text-6xl text-ink">{script === 'h' ? sel.h : sel.k}</span>
                <div>
                  <div className="font-serif text-2xl text-ink">{sel.romaji}</div>
                  <div className="text-sm text-ink-3">{t('banglaSound')}: <span lang="bn" className="text-lg text-ink">{sel.bn}</span></div>
                </div>
                <div className="ml-auto"><AudioButton text={sel.h} size="lg" /></div>
              </div>
              {sel.note && <p className="text-sm text-ink-2"><Explain t={sel.note} block /></p>}
              <div>
                <div className="eyebrow mb-2">{t('strokeOrder')}</div>
                <StrokeOrder ch={script === 'h' ? sel.h : sel.k} />
              </div>
              <div>
                <div className="eyebrow mb-2">{t('writeHere')}</div>
                <WritingCanvas ch={script === 'h' ? sel.h : sel.k} size={240} />
              </div>
            </motion.aside>
          </AnimatePresence>
        </div>
      ) : (
        <KanaQuiz script={script} />
      )}
    </div>
  )
}

function KanaQuiz({ script }: { script: Script }) {
  const { t, num } = useT()
  const { recordKana } = useStore()
  const controls = useAnimationControls()
  const [round, setRound] = useState(0)
  const qs = useMemo(
    () =>
      shuffle(allKana).slice(0, 12).map((k) => ({
        k,
        options: shuffle([k, ...shuffle(allKana.filter((x) => x.romaji !== k.romaji)).slice(0, 3)]),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round, script],
  )
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)

  if (i >= qs.length)
    return (
      <div className="sheet mx-auto max-w-lg px-6 py-12 text-center">
        <div className="eyebrow">{t('score')}</div>
        <div className="mt-2 font-serif text-5xl">{num(score)} <span className="text-2xl text-ink-3">/ {num(qs.length)}</span></div>
        <button className="btn btn-primary mt-6" onClick={() => { setRound((r) => r + 1); setI(0); setScore(0); setPicked(null) }}><RotateCcw size={15} /> {t('newRound')}</button>
      </div>
    )
  const { k, options } = qs[i]
  const pick = (o: Kana) => {
    if (picked) return
    const ok = o.h === k.h
    setPicked(o.h)
    recordKana(k.h, ok)
    if (ok) setScore((s) => s + 1)
    else controls.start({ x: [0, -7, 7, -4, 4, 0], transition: { duration: 0.35 } })
  }
  return (
    <motion.div animate={controls} className="sheet mx-auto max-w-lg p-6 md:p-8">
      <div className="mb-2 flex justify-between text-sm text-ink-3">
        <span>{t('whichSound')}</span>
        <span>{num(i + 1)} / {num(qs.length)}</span>
      </div>
      <div className="genko mx-auto my-6 flex h-44 w-44 items-center justify-center rounded-xl border border-line">
        <span lang="ja" className="font-jp text-8xl text-ink">{script === 'h' ? k.h : k.k}</span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {options.map((o) => {
          const st = !picked ? 'idle' : o.h === k.h ? 'right' : o.h === picked ? 'wrong' : 'dim'
          return (
            <button key={o.h} disabled={!!picked} onClick={() => pick(o)} className={`rounded-xl border px-4 py-3 text-xl font-serif transition-colors ${st === 'right' ? 'border-matcha bg-matcha-soft' : st === 'wrong' ? 'border-shu bg-shu-soft' : st === 'dim' ? 'border-line opacity-50' : 'border-line bg-[#fffdf8] hover:border-ink-3'}`}>
              {o.romaji}
            </button>
          )
        })}
      </div>
      {picked && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex items-center justify-between">
          <span className={`flex items-center gap-1.5 ${picked === k.h ? 'text-matcha' : 'text-shu'}`}>
            {picked === k.h ? <Check size={17} /> : <X size={17} />}
            <span lang="bn">{k.bn}</span> · {k.romaji}
          </span>
          <div className="flex items-center gap-2">
            <AudioButton text={k.h} size="sm" />
            <button className="btn btn-primary" autoFocus onClick={() => { setPicked(null); setI(i + 1) }}>{t('continue')} <ArrowRight size={15} /></button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
