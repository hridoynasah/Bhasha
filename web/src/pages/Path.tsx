import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { course, getLesson } from '../courses'
import { useStore } from '../state/store'
import { useT } from '../i18n/ui'
import { Bar, PageHeader } from '../components/Shell'
import { Link } from '../components/router'
import { lessonSections } from '../lib/progress'

export default function Path({ focus }: { focus?: number }) {
  const { state } = useStore()
  const { t, pick, num, lang } = useT()
  const [open, setOpen] = useState<number | null>(focus ?? null)
  const curriculum = course.outline

  useEffect(() => {
    if (focus) {
      setOpen(focus)
      setTimeout(() => document.getElementById(`lesson-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120)
    }
  }, [focus])

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader eyebrow={t('appTag')} title={t('nav_path')} titleJa="道のり" />
      <p className="-mt-4 mb-10 max-w-2xl text-ink-2 leading-relaxed">{t('path_intro')}</p>

      <ol className="relative">
        <span aria-hidden className="absolute left-[23px] top-3 bottom-3 w-px bg-line" />
        {curriculum.map((l, i) => {
          const isOpen = open === l.number
          const built = getLesson(l.number)
          const sec = built ? lessonSections(state, built) : { done: 0, total: 7, overall: 0 }
          return (
            <motion.li
              key={l.number}
              id={`lesson-${l.number}`}
              className="relative pl-16 pb-3"
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: Math.min(i, 6) * 0.03 }}
            >
              <span
                className={`absolute left-0 top-2 flex h-12 w-12 items-center justify-center rounded-full border text-sm tabular-nums ${
                  l.available ? (sec.done === sec.total ? 'border-matcha bg-matcha text-paper' : 'border-ink bg-ink text-paper') : 'border-line bg-paper text-ink-3'
                }`}
              >
                {num(l.number)}
              </span>
              <div className={`rounded-xl border transition-colors ${l.available ? 'sheet' : isOpen ? 'border-line bg-sheet' : 'border-transparent hover:border-line hover:bg-sheet/50'}`}>
                <button className="flex w-full items-center gap-4 px-4 py-3.5 text-left" onClick={() => setOpen(isOpen ? null : l.number)} aria-expanded={isOpen}>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <span lang="ja" className={`font-display text-xl ${l.available ? 'text-ink' : 'text-ink-2'}`}>{l.titleJa}</span>
                      <span className="text-[0.95rem] text-ink-2">{lang === 'ja' ? '' : pick(l.title)}</span>
                    </div>
                    {l.available ? (
                      <div className="mt-2 flex items-center gap-3">
                        <Bar value={sec.overall} tone={sec.done === sec.total ? 'matcha' : 'ink'} className="max-w-xs" />
                        <span className="text-xs text-ink-3 whitespace-nowrap">{num(sec.done)}/{num(sec.total)} {t('sectionsDone')}</span>
                      </div>
                    ) : (
                      <div className="mt-0.5 text-xs text-ink-3">{t('planned')}</div>
                    )}
                  </div>
                  <ChevronDown size={18} className={`shrink-0 text-ink-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="border-t border-line-2 px-4 py-4">
                        <div className="eyebrow mb-2">{t('grammarPoints')}</div>
                        <ul className="flex flex-wrap gap-2">
                          {l.grammar.map((g) => (
                            <li key={g} lang="ja" className="rounded-md border border-line bg-[#fffdf8] px-2.5 py-1 text-[0.95rem] text-ink">
                              {g}
                            </li>
                          ))}
                        </ul>
                        {l.available && (
                          <Link to={`/lesson/${l.number}`} className="btn btn-primary mt-4">
                            {t('open')} <ArrowRight size={16} />
                          </Link>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}
