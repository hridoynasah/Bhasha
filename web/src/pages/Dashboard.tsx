import { motion } from 'framer-motion'
import { ArrowRight, Flame, Timer } from 'lucide-react'
import { allVocab, course, currentLesson, getLesson } from '../courses'
import { useStore } from '../state/store'
import { useT, type UIKey } from '../i18n/ui'
import { Bar } from '../components/Shell'
import { Daru, Disc, sectionLook, tone, wave } from '../components/Fun'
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
  ]

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:px-10">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-11">
        <div>
          {/* Greeting, with the recommendation derived from stored progress */}
          <motion.header {...fade(0)} className="mb-6 flex items-center gap-4">
            <Daru className="h-24 w-24 md:h-28 md:w-28" />
            <div className="bubble min-w-0">
              <div className="eyebrow">{dateStr}</div>
              <h1 className="font-serif text-2xl leading-tight text-ink">{t('greeting')}</h1>
              <p className="mt-1 text-ink-2">
                {t(rec.text)}:{' '}
                <Link to={rec.to} className="font-extrabold text-ai underline decoration-2 underline-offset-4">{rec.label}</Link>
              </p>
            </div>
          </motion.header>

          {/* Current lesson: a banner, then its sections as a winding path */}
          <motion.section {...fade(1)}>
            <div className="banner flex items-center justify-between gap-4 px-5 py-4" style={tone('green')}>
              <div className="min-w-0">
                <div className="font-extrabold"><span lang="ja" className="!font-bold">第{N}課</span> · {num(sec.done)}/{num(sec.total)} {t('sectionsDone')}</div>
                <h2 className="mt-0.5"><Ja m={lesson01.titleJa} className="font-display text-2xl [&_rt]:text-inherit" /></h2>
                <div className="font-bold">{pick(lesson01.title)}</div>
              </div>
              <Link to={firstOpen ? `/lesson/${N}/${tabFor[firstOpen]}` : `/lesson/${N}`} className="btn shrink-0 [--c:#fff] [--e:#4ba908] [--k:#123a00]">
                {t('open')} <ArrowRight size={18} strokeWidth={3} />
              </Link>
            </div>

            <ol className="flex flex-col items-center gap-5 overflow-x-clip pb-6 pt-8">
              {sectionOrder.map((k, i) => {
                const { tone: look, icon: Icon } = sectionLook[k]
                const next = k === firstOpen
                return (
                  <li key={k} style={wave(i)} className={next ? 'pt-14' : ''}>
                    <Link to={`/lesson/${N}/${tabFor[k]}`} className="stop relative flex w-44 flex-col items-center text-center">
                      {next && <span className="flag absolute -top-14 z-10 whitespace-nowrap">{sec.overall === 0 ? t('startHere') : t('continue')}</span>}
                      <Disc value={Math.min(1, sec.frac[k])} look={look} next={next}><Icon size={34} strokeWidth={2.6} aria-hidden /></Disc>
                      <span className={`font-extrabold leading-tight ${next || (sec.frac[k] > 0 && sec.frac[k] < 1) ? 'mt-8' : 'mt-4'}`}>{t(`tab_${k}` as UIKey)}</span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          </motion.section>
        </div>

        <aside className="space-y-5">
          <motion.section {...fade(1)} className="sheet grid grid-cols-2 gap-3 p-5">
            {[
              { icon: Flame, look: 'orange' as const, v: num(st), l: t('days'), full: t('streak'), on: st > 0 },
              { icon: Timer, look: 'sky' as const, v: num(minutesToday), l: t('min'), full: t('studyToday'), on: minutesToday > 0 },
            ].map(({ icon: Icon, look, v, l, full, on }) => (
              <div key={full} className="flex flex-col gap-1">
                <div className="flex items-center gap-2" style={tone(look)}>
                  <Icon size={34} strokeWidth={2.4} aria-hidden className={on ? 'fill-[var(--c)] text-[var(--e)]' : 'fill-line text-edge'} />
                  <span className="font-serif text-2xl tabular-nums leading-none">{v} <span className="text-base">{l}</span></span>
                </div>
                <span className="text-sm text-ink-3">{full}</span>
              </div>
            ))}
          </motion.section>

          <motion.section {...fade(2)} className="sheet p-5">
            <h2 className="font-serif text-lg">{t('queue')}</h2>
            {allDue > 0 ? (
              <>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-serif text-4xl text-ink tabular-nums">{num(allDue)}</span>
                  <span className="text-ink-2">{t('dueToday')}</span>
                </div>
                <Link to="/review" className="btn btn-shu mt-4 w-full">
                  {t('reviewNow')} <ArrowRight size={18} strokeWidth={3} />
                </Link>
              </>
            ) : (
              <p className="mt-2 text-[0.95rem] text-ink-2">{t('nothingDue')}</p>
            )}
          </motion.section>

          {/* Needs attention */}
          <motion.section {...fade(3)} className="sheet p-5">
            <h2 className="font-serif text-lg">{t('weakAreas')}</h2>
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
                      <Link key={w.id} to="/vocab?deck=difficult" className="rounded-2xl border-2 border-shu/30 bg-shu-soft/50 px-2.5 py-1 text-lg">
                        <Ja m={w.ja} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.section>

          {/* Ledger */}
          <motion.section {...fade(4)} className="sheet p-5">
          <h2 className="font-serif text-lg">{t('yourRecord')}</h2>
          <dl className="mt-1 divide-y-2 divide-line-2">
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
                    className={`w-full rounded-lg ${w.m === 0 ? 'bg-line' : w.d === today() ? 'bg-go' : 'bg-sky'}`}
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(w.m > 0 ? 10 : 6, (w.m / weekMax) * 72)}px` }}
                    transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                    title={`${w.m} ${t('min')}`}
                  />
                  <span className="text-xs text-ink-3">{new Date(w.d + 'T00:00').toLocaleDateString(locale, { weekday: 'narrow' })}</span>
                </div>
              ))}
            </div>
          </div>
          </motion.section>
        </aside>
      </div>

      {/* Curriculum strip */}
      <motion.section {...fade(5)} className="mt-10">
        <h2 className="mb-4 font-serif text-2xl text-ink">{t('curriculum')}</h2>
        <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-[repeat(13,minmax(0,1fr))]">
          {curriculum.map((l) => {
            const built = getLesson(l.number)
            const f = built ? lessonSections(state, built).overall : 0
            return (
              <Link
                key={l.number}
                to={l.available ? `/lesson/${l.number}` : `/path/${l.number}`}
                title={`${l.number}. ${pick(l.title)}${l.available ? '' : ` (${t('planned')})`}`}
                className={`opt relative flex aspect-square items-center justify-center overflow-hidden ${f >= 1 ? '!border-go-e !bg-go text-go-k' : l.number === N ? '!border-sky bg-ai-soft text-ai' : l.available ? 'text-ink' : 'border-dashed text-ink-3'}`}
              >
                {f > 0 && f < 1 && <motion.span aria-hidden className="absolute inset-x-0 bottom-0 bg-go/45" initial={{ height: 0 }} animate={{ height: `${f * 100}%` }} transition={{ duration: 0.8, delay: 0.4 }} />}
                <span className="relative font-black tabular-nums">{num(l.number)}</span>
              </Link>
            )
          })}
        </div>
      </motion.section>
    </div>
  )
}
