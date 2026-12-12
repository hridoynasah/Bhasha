import { motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { allVocab, course, currentLesson, getLesson } from '../courses'
import { useStore } from '../state/store'
import { useT, type UIKey } from '../i18n/ui'
import { Bar, PageHeader } from '../components/Shell'
import { Link } from '../components/router'
import { Ja } from '../components/Ja'
import { lessonSections, sectionOrder, skillAccuracy, streak, vocabSummary, type SectionKey } from '../lib/progress'
import { addDays, today } from '../lib/srs'

const fade = (i: number) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.05 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } })

export default function Dashboard() {
  const { state } = useStore()
  const { t, num, lang, pick } = useT()
  const lesson01 = currentLesson((l) => { const x = lessonSections(state, l); return x.done === x.total })
  const N = lesson01.number
  const sec = lessonSections(state, lesson01)
  const vocab = vocabSummary(state, allVocab.map((w) => w.id))
  const grammarTotal = course.lessons.reduce((a, l) => a + l.grammar.length, 0)
  const allKana = course.script.all
  const curriculum = course.outline
  const allDue = Object.values(state.srs).filter((c) => c.due <= today()).length
  const acc = skillAccuracy(state)
  const totalFirst = Object.values(acc).reduce((a, b) => a + b.first, 0)
  const totalAttempted = Object.values(acc).reduce((a, b) => a + b.total, 0)
  const kanaRight = allKana.filter((k) => (state.kana[k.h]?.right ?? 0) > 0).length
  const best = state.assessments[`l${N}`]?.best
  const minutesToday = Math.round((state.study[today()] ?? 0) / 60)
  const st = streak(state)
  const locale = lang === 'bn' ? 'bn-BD' : lang === 'ja' ? 'ja-JP' : 'en-GB'
  const dateStr = new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })

  const firstOpen = sectionOrder.find((k) => sec.frac[k] < 1)
  const tabFor: Record<SectionKey, string> = { vocab: 'vocab', grammar: 'grammar', conversation: 'conversation', reading: 'reading', listening: 'listening', practice: 'practice', test: 'test' }

  // Recommendation, derived only from stored progress.
  const rec: { text: UIKey; to: string; label: string } =
    vocab.introduced === 0
      ? { text: 'startHere', to: `/lesson/${N}/vocab`, label: `${t('lesson')} ${num(N)} · ${t('tab_vocab')}` }
      : allDue > 0
        ? { text: 'reviewNow', to: '/review', label: `${num(allDue)} ${t('dueToday')}` }
        : firstOpen
          ? { text: 'continueWith', to: `/lesson/${N}/${tabFor[firstOpen]}`, label: t(`tab_${firstOpen === 'test' ? 'test' : firstOpen}` as UIKey) }
          : { text: 'continueWith', to: '/kana', label: t('nav_kana') }

  // Weak areas: skills under 70% first-try accuracy (min 3 attempts) and missed words.
  const weakSkills = Object.entries(acc).filter(([, v]) => v.total >= 3 && v.first / v.total < 0.7)
  const weakWords = allVocab.filter((w) => state.difficult.includes(w.id)).slice(0, 6)

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today(), i - 6)
    return { d, m: Math.round((state.study[d] ?? 0) / 60) }
  })
  const weekMax = Math.max(10, ...week.map((w) => w.m))

  const ledger: { k: UIKey; v: string; sub?: string }[] = [
    { k: 'wordsMet', v: `${num(vocab.introduced)}`, sub: `/ ${num(allVocab.length)}` },
    { k: 'wordsMastered', v: num(vocab.mastered) },
    { k: 'grammarStudied', v: num(state.grammarViewed.length), sub: `/ ${num(grammarTotal)}` },
    { k: 'practiceAccuracy', v: totalAttempted ? `${num(Math.round((totalFirst / totalAttempted) * 100))}%` : '—', sub: totalAttempted ? `(${num(totalAttempted)})` : t('notYet') },
    { k: 'bestScore', v: best !== undefined ? `${num(best)}%` : '—', sub: best === undefined ? t('notYet') : undefined },
    { k: 'kanaKnown', v: num(kanaRight), sub: `/ ${num(allKana.length)}` },
    { k: 'studyToday', v: `${num(minutesToday)} ${t('min')}` },
    { k: 'streak', v: `${num(st)} ${t('days')}` },
  ]

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader eyebrow={dateStr} title={t('greeting')} titleJa="今日" />

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          {/* Current lesson */}
          <motion.section {...fade(0)} className="sheet relative overflow-hidden p-6 md:p-8">
            <span lang="ja" aria-hidden className="pointer-events-none absolute -right-4 -top-10 font-display text-[11rem] leading-none text-paper-2 select-none">{'一二三四五六七八九十'[N - 1] ?? N}</span>
            <div className="relative">
              <div className="eyebrow">{t('continueWith')}</div>
              <div className="mt-3 flex items-baseline gap-3">
                <span lang="ja" className="font-display text-shu text-lg">第1課</span>
                <Ja m={lesson01.titleJa} className="font-display text-3xl md:text-4xl text-ink" />
              </div>
              <div className="mt-1 font-serif text-xl text-ink-2">{pick(lesson01.title)}</div>

              <ol className="mt-7 grid grid-cols-7 gap-1.5" aria-label={`${num(sec.done)} / ${num(sec.total)} ${t('sectionsDone')}`}>
                {sectionOrder.map((k) => {
                  const f = Math.min(1, sec.frac[k])
                  return (
                    <li key={k}>
                      <Link to={`/lesson/${N}/${tabFor[k]}`} className="group block">
                        <div className="relative h-14 overflow-hidden rounded-md border border-line bg-[#fffdf8]">
                          <motion.div className={`absolute inset-x-0 bottom-0 ${f >= 1 ? 'bg-matcha' : 'bg-ink/80'}`} initial={{ height: 0 }} animate={{ height: `${f * 100}%` }} transition={{ duration: 0.9, delay: 0.2 }} />
                          {f >= 1 && <Check size={16} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-paper" />}
                        </div>
                        <div className="mt-1.5 truncate text-center text-[0.68rem] text-ink-3 group-hover:text-ink">{t(`tab_${k}` as UIKey)}</div>
                      </Link>
                    </li>
                  )
                })}
              </ol>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-ink-3">
                  {num(sec.done)} / {num(sec.total)} {t('sectionsDone')}
                </span>
                <Link to={firstOpen ? `/lesson/${N}/${tabFor[firstOpen]}` : `/lesson/${N}`} className="btn btn-primary">
                  {t('open')} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </motion.section>

          {/* Review + recommendation */}
          <div className="grid gap-6 md:grid-cols-2">
            <motion.section {...fade(1)} className="sheet p-6">
              <div className="eyebrow">{t('queue')}</div>
              {allDue > 0 ? (
                <>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-serif text-5xl text-ink tabular-nums">{num(allDue)}</span>
                    <span className="text-ink-2">{t('dueToday')}</span>
                  </div>
                  <Link to="/review" className="btn btn-shu mt-5">
                    {t('reviewNow')} <ArrowRight size={16} />
                  </Link>
                </>
              ) : (
                <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-2">{t('nothingDue')}</p>
              )}
            </motion.section>
            <motion.section {...fade(2)} className="sheet p-6">
              <div className="eyebrow">{t('next')}</div>
              <div className="mt-3 text-ink-2 text-sm">{t(rec.text)}</div>
              <Link to={rec.to} className="mt-1 flex items-center justify-between gap-2 font-serif text-xl text-ink hover:text-shu">
                {rec.label} <ArrowRight size={18} />
              </Link>
            </motion.section>
          </div>

          {/* Needs attention */}
          <motion.section {...fade(3)} className="sheet p-6">
            <div className="eyebrow">{t('weakAreas')}</div>
            {weakSkills.length === 0 && weakWords.length === 0 ? (
              <p className="mt-3 text-[0.93rem] text-ink-2">{t('noWeak')}</p>
            ) : (
              <div className="mt-3 space-y-3">
                {weakSkills.map(([skill, v]) => (
                  <div key={skill} className="flex items-center gap-3 text-sm">
                    <span className="w-28 text-ink-2">{skill === 'vocab' ? t('tab_vocab') : skill === 'grammar' ? t('tab_grammar') : skill === 'reading' ? t('tab_reading') : t('tab_listening')}</span>
                    <Bar value={v.first / v.total} tone="shu" />
                    <span className="tabular-nums text-ink-3">{num(Math.round((v.first / v.total) * 100))}%</span>
                  </div>
                ))}
                {weakWords.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {weakWords.map((w) => (
                      <Link key={w.id} to="/vocab?deck=difficult" className="rounded-lg border border-shu/30 bg-shu-soft/50 px-2.5 py-1 text-lg">
                        <Ja m={w.ja} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.section>
        </div>

        {/* Ledger */}
        <motion.aside {...fade(1)} className="sheet p-6 md:p-7 self-start">
          <div className="eyebrow">{t('yourRecord')}</div>
          <dl className="mt-4 divide-y divide-line-2">
            {ledger.map((row) => (
              <div key={row.k} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-[0.88rem] text-ink-2">{t(row.k)}</dt>
                <dd className="shrink-0 text-right">
                  <span className="font-serif text-xl tabular-nums text-ink">{row.v}</span>
                  {row.sub && <span className="ml-1 text-xs text-ink-3">{row.sub}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-5">
            <div className="eyebrow mb-3">{t('week')}</div>
            <div className="flex h-24 items-end gap-2" aria-label={t('week')}>
              {week.map((w, i) => (
                <div key={w.d} className="flex flex-1 flex-col items-center gap-1">
                  <motion.div
                    className={`w-full rounded-t-sm ${w.d === today() ? 'bg-shu' : 'bg-ink/70'}`}
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(w.m > 0 ? 6 : 2, (w.m / weekMax) * 72)}px` }}
                    transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                    title={`${w.m} ${t('min')}`}
                  />
                  <span className="text-[0.65rem] text-ink-3">{new Date(w.d + 'T00:00').toLocaleDateString(locale, { weekday: 'narrow' })}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.aside>
      </div>

      {/* Curriculum strip */}
      <motion.section {...fade(4)} className="mt-10">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl text-ink">{t('curriculum')}</h2>
          <div className="flex items-center gap-4 text-xs text-ink-3">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-ink" /> {t('available')}</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border border-line bg-[repeating-linear-gradient(45deg,#e9e2d4_0_2px,transparent_2px_5px)]" /> {t('planned')}</span>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-[repeat(13,minmax(0,1fr))] lg:grid-cols-[repeat(25,minmax(0,1fr))]">
          {curriculum.map((l) => (
            <Link
              key={l.number}
              to={l.available ? `/lesson/${l.number}` : `/path/${l.number}`}
              title={`${l.number}. ${pick(l.title)}`}
              className={`group relative aspect-square overflow-hidden rounded-md border ${l.available ? 'border-ink' : 'border-line bg-[repeating-linear-gradient(45deg,#e9e2d4_0_2px,transparent_2px_6px)]'}`}
            >
              {l.available && <motion.div className="absolute inset-x-0 bottom-0 bg-ink" initial={{ height: 0 }} animate={{ height: `${(getLesson(l.number) ? lessonSections(state, getLesson(l.number)!).overall : 0) * 100}%` }} transition={{ duration: 1, delay: 0.5 }} />}
              <span className={`absolute inset-0 flex items-center justify-center text-sm tabular-nums ${l.available ? 'mix-blend-difference text-paper' : 'text-ink-3 group-hover:text-ink'}`}>{num(l.number)}</span>
            </Link>
          ))}
        </div>
      </motion.section>
    </div>
  )
}
