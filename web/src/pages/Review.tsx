import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import lesson01 from '../data/lesson01'
import { useStore } from '../state/store'
import { useT } from '../i18n/ui'
import { AudioButton, Ja, Sentence } from '../components/Ja'
import { PageHeader } from '../components/Shell'
import { Link } from '../components/router'
import { addDays, isMastered, today, type Rating } from '../lib/srs'
import { Hanamaru } from '../components/Hanamaru'

const ratings: { r: Rating; cls: string }[] = [
  { r: 'forgot', cls: 'border-shu/40 text-shu-deep hover:bg-shu-soft' },
  { r: 'hard', cls: 'border-kin/40 text-kin hover:bg-kin-soft' },
  { r: 'medium', cls: 'border-ai/30 text-ai hover:bg-ai-soft' },
  { r: 'easy', cls: 'border-matcha/40 text-matcha hover:bg-matcha-soft' },
]

export default function Review() {
  const { state, rateCard, set } = useStore()
  const { t, num, lang } = useT()
  const [shown, setShown] = useState(false)
  const [reviewedNow, setReviewedNow] = useState(0)

  const due = useMemo(
    () => Object.values(state.srs).filter((c) => c.due <= today()).sort((a, b) => a.due.localeCompare(b.due) || a.reviews - b.reviews),
    [state.srs],
  )
  const card = due[0]
  const w = card && lesson01.vocab.find((x) => x.id === card.id)
  const cards = Object.values(state.srs)
  const notIntro = lesson01.vocab.filter((x) => !state.srs[x.id])
  const forecast = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today(), i + 1)
    return { d, n: cards.filter((c) => c.due === d).length }
  })
  const fmax = Math.max(1, ...forecast.map((f) => f.n))
  const locale = lang === 'bn' ? 'bn-BD' : lang === 'ja' ? 'ja-JP' : 'en-GB'

  const rate = (r: Rating) => {
    if (!card) return
    rateCard(card.id, r)
    setShown(false)
    setReviewedNow((n) => n + 1)
  }

  const intervalLabel = (r: Rating) => {
    if (!card) return ''
    if (r === 'forgot') return lang === 'ja' ? '今日' : lang === 'bn' ? 'আজ' : 'today'
    const reps = card.reps + 1
    const d = reps === 1 ? (r === 'easy' ? 3 : 1) : reps === 2 ? (r === 'hard' ? 3 : 6) : Math.round(card.interval * card.ef * (r === 'hard' ? 0.8 : r === 'easy' ? 1.3 : 1))
    return `${num(d)}${lang === 'ja' ? '日後' : lang === 'bn' ? ' দিন' : 'd'}`
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader eyebrow={t('queue')} title={t('nav_review')} titleJa="復習" />
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <AnimatePresence mode="wait">
            {card && w ? (
              <motion.div key={card.id + card.reviews} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="sheet p-6 md:p-8">
                <div className="flex items-center justify-between text-sm text-ink-3">
                  <span>{num(due.length)} {t('dueToday')}</span>
                  <AudioButton text={w.ja} size="sm" />
                </div>
                <div className="flex min-h-40 items-center justify-center py-6">
                  <Ja m={w.ja} className="text-5xl md:text-6xl leading-[1.6]" />
                </div>
                <AnimatePresence>
                  {shown && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
                      <div className="border-t border-line-2 pt-5 text-center">
                        <div lang="ja" className="text-ink-3">{w.kana} · <span className="font-serif italic">{w.romaji}</span></div>
                        <div lang="en" className="mt-1 font-serif text-2xl text-ink">{w.en}</div>
                        <div lang="bn" className="text-xl text-ink-2">{w.bn}</div>
                        <div className="mt-5 text-left rounded-xl bg-paper-2/60 p-4"><Sentence s={w.example} size="sm" /></div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="mt-6">
                  {!shown ? (
                    <button className="btn btn-primary w-full !py-3" onClick={() => setShown(true)} autoFocus>{t('showAnswer')}</button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {ratings.map(({ r, cls }) => (
                        <button key={r} onClick={() => rate(r)} className={`btn flex-col !gap-0 !rounded-xl border bg-sheet !py-2.5 ${cls}`}>
                          <span>{t(r)}</span>
                          <span className="text-[0.7rem] opacity-70">{intervalLabel(r)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="sheet flex flex-col items-center p-10 text-center">
                {reviewedNow > 0 && <Hanamaru size={110} />}
                <p className="mt-3 font-serif text-2xl text-ink">{reviewedNow > 0 ? t('sessionDone') : t('nothingDue')}</p>
                {notIntro.length > 0 && (
                  <div className="mt-6 space-y-3">
                    <p className="text-sm text-ink-3">{num(notIntro.length)} {t('notIntroduced')}</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <Link to="/vocab?mode=cards" className="btn btn-primary">{t('mode_cards')} <ArrowRight size={15} /></Link>
                      <button
                        className="btn btn-ghost"
                        onClick={() => set((s) => ({ ...s, srs: { ...s.srs, ...Object.fromEntries(notIntro.map((x) => [x.id, { id: x.id, ef: 2.5, interval: 0, reps: 0, due: today(), lapses: 0, reviews: 0 }])) } }))}
                      >
                        {t('introduceAll')}
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-4 text-xs leading-relaxed text-ink-3">{t('srsExplain')}</p>
        </section>

        <aside className="space-y-6">
          <div className="sheet p-6">
            <dl className="divide-y divide-line-2">
              {[
                [t('inDeck'), cards.length],
                [t('learning'), cards.filter((c) => c.reps > 0 && !isMastered(c)).length],
                [t('mastered'), cards.filter(isMastered).length],
                [t('lapses'), cards.filter((c) => c.lapses > 0).length],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex justify-between py-2.5">
                  <dt className="text-sm text-ink-2">{k}</dt>
                  <dd className="font-serif text-xl tabular-nums">{num(v as number)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="sheet p-6">
            <div className="eyebrow mb-4">{t('forecast')}</div>
            <div className="flex h-28 items-end gap-2">
              {forecast.map((f, i) => (
                <div key={f.d} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[0.65rem] tabular-nums text-ink-3">{f.n ? num(f.n) : ''}</span>
                  <motion.div className="w-full rounded-t-sm bg-ai" initial={{ height: 0 }} animate={{ height: `${f.n ? Math.max(4, (f.n / fmax) * 72) : 2}px` }} transition={{ delay: i * 0.05 }} />
                  <span className="text-[0.65rem] text-ink-3">{new Date(f.d + 'T00:00').toLocaleDateString(locale, { weekday: 'narrow' })}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
