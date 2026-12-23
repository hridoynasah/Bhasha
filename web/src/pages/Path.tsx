import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { course, currentLesson, getLesson } from '../courses'
import { useStore } from '../state/store'
import { useT } from '../i18n/ui'
import { Bar, PageHeader } from '../components/Shell'
import { Disc, tone, wave, type Tone } from '../components/Fun'
import { Link } from '../components/router'
import { lessonSections } from '../lib/progress'

// The outline is shown in units of five lessons, each with its own colour.
const UNIT = 5
const unitTones: Tone[] = ['green', 'sky', 'purple', 'orange', 'pink']

export default function Path({ focus }: { focus?: number }) {
  const { state } = useStore()
  const { t, pick, num, lang } = useT()
  const [open, setOpen] = useState<number | null>(focus ?? null)
  const curriculum = course.outline
  const current = currentLesson((l) => { const x = lessonSections(state, l); return x.done === x.total }).number
  const units = Array.from({ length: Math.ceil(curriculum.length / UNIT) }, (_, u) => curriculum.slice(u * UNIT, (u + 1) * UNIT))

  useEffect(() => {
    if (focus) {
      setOpen(focus)
      setTimeout(() => document.getElementById(`lesson-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120)
    }
  }, [focus])

  return (
    <div className="mx-auto max-w-2xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader eyebrow={t('appTag')} title={t('nav_path')} titleJa="道のり" />
      <p className="-mt-4 mb-10 max-w-2xl text-ink-2 leading-relaxed">{t('path_intro')}</p>

      {units.map((unit, u) => {
        const look = unitTones[u % unitTones.length]
        const range = `${num(unit[0].number)}–${num(unit[unit.length - 1].number)}`
        return (
          <section key={u} className="mb-6">
            <h2 className="banner px-5 py-4 text-center font-serif text-xl" style={tone(look)}>
              {lang === 'ja' ? `第${range}課` : `${t('lessons')} ${range}`}
            </h2>
            <ol className="flex flex-col items-center gap-5 py-8">
              {unit.map((l, i) => {
                const isOpen = open === l.number
                const built = getLesson(l.number)
                const sec = built ? lessonSections(state, built) : { done: 0, total: 7, overall: 0 }
                const next = l.number === current && sec.overall < 1
                const ringed = next || (sec.overall > 0 && sec.overall < 1)
                return (
                  <motion.li
                    key={l.number}
                    id={`lesson-${l.number}`}
                    className={`flex w-full flex-col items-center ${next ? 'pt-14' : ''}`}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-20px' }}
                    transition={{ duration: 0.3 }}
                  >
                    <button className="stop relative flex w-52 flex-col items-center text-center" style={wave(u * UNIT + i)} onClick={() => setOpen(isOpen ? null : l.number)} aria-expanded={isOpen}>
                      {next && <span className="flag absolute -top-14 z-10 whitespace-nowrap">{t('nav_lesson')}</span>}
                      <Disc value={sec.overall} look={look} next={next}><span className="text-2xl tabular-nums">{num(l.number)}</span></Disc>
                      <span lang="ja" className={`font-display leading-snug ${ringed ? 'mt-8' : 'mt-4'}`}>{l.titleJa}</span>
                      {lang !== 'ja' && <span className="text-[0.95rem] font-bold leading-snug text-ink-3">{pick(l.title)}</span>}
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="w-full overflow-hidden">
                          <div className="sheet mt-4 p-5">
                            {l.available ? (
                              <div className="mb-4 flex items-center gap-3">
                                <Bar value={sec.overall} />
                                <span className="whitespace-nowrap text-sm text-ink-3">{num(sec.done)}/{num(sec.total)} {t('sectionsDone')}</span>
                              </div>
                            ) : (
                              <p className="mb-4 text-sm text-ink-3">{t('planned')}</p>
                            )}
                            <h3 className="eyebrow mb-2">{t('grammarPoints')}</h3>
                            <ul className="flex flex-wrap gap-2">
                              {l.grammar.map((g) => (
                                <li key={g} lang="ja" className="rounded-xl border-2 border-line px-2.5 py-1 text-ink">{g}</li>
                              ))}
                            </ul>
                            {l.available && (
                              <Link to={`/lesson/${l.number}`} className="btn btn-primary mb-1 mt-5 w-full">
                                {t('open')} <ArrowRight size={18} strokeWidth={3} />
                              </Link>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
