import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Bookmark, BookmarkCheck, Check, ChevronDown, Eye, EyeOff, Mic, Pause, Play } from 'lucide-react'
import { findWord, getLesson } from '../courses'
import type { Exercise, GrammarPoint, Lesson, Person, VocabItem } from '../courses/types'
import { useSettings, useStore } from '../state/store'
import { useT, type UIKey } from '../i18n/ui'
import { AudioButton, Explain, Ja, Sentence } from '../components/Ja'
import { Bar } from '../components/Shell'
import { sectionLook, tone } from '../components/Fun'
import { Link, navigate } from '../components/router'
import { ExerciseCard, ExerciseSet } from '../components/Exercise'
import { Hanamaru } from '../components/Hanamaru'
import { MeaningAudio, PronLine, SyllablePlayer } from '../components/Pron'
import { lessonSections, type SectionKey } from '../lib/progress'
import { getRecognizer, recognitionSupported, speak } from '../lib/speech'
import { normJa, similarity, surface } from '../lib/text'

// The lesson being shown. LessonPage is keyed by lesson number (see App), so
// it remounts on change and every child below reads the same lesson.
let L: Lesson = getLesson(1)!
type Tab = 'overview' | SectionKey
const tabs: Tab[] = ['overview', 'vocab', 'grammar', 'conversation', 'reading', 'listening', 'practice', 'test']

export default function LessonPage({ n, tab: tabParam }: { n: number; tab?: string }) {
  L = getLesson(n)!
  const tab: Tab = (tabs as string[]).includes(tabParam ?? '') ? (tabParam as Tab) : 'overview'
  const { t, pick, num } = useT()
  const { state } = useStore()
  const sec = lessonSections(state, L)
  // Keep the active tab in view when the row is wider than the screen.
  const tabBar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const bar = tabBar.current
    const el = bar?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (bar && el) bar.scrollLeft = el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2
  }, [tab])

  return (
    <div className="mx-auto max-w-5xl px-5 pt-8 pb-16 md:px-10 md:pt-12">
      <header className="mb-6">
        <div className="eyebrow">
          <Link to="/path" className="hover:text-ink">{t('nav_path')}</Link> / {t("lesson")} {num(L.number)}
        </div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-3">
              <span lang="ja" className="font-display text-xl text-shu">第{L.number}課</span>
              <h1><Ja m={L.titleJa} className="font-display text-4xl md:text-5xl text-ink" /></h1>
            </div>
            <div className="mt-1 font-serif text-xl text-ink-2">{pick(L.title)}</div>
          </div>
          <div className="w-48">
            <Bar value={sec.overall} tone={sec.done === sec.total ? 'matcha' : 'ink'} />
            <div className="mt-1.5 text-right text-xs text-ink-3">{num(sec.done)}/{num(sec.total)} {t('sectionsDone')}</div>
          </div>
        </div>
      </header>

      <div ref={tabBar} role="tablist" aria-label={t('lesson')} className="sticky top-16 lg:top-0 z-20 -mx-5 mb-8 flex gap-2 overflow-x-auto border-b-2 border-line bg-paper px-5 py-3 [scrollbar-width:none] md:-mx-10 md:px-10">
        {tabs.map((k) => {
          const active = k === tab
          const Icon = k === 'overview' ? null : sectionLook[k].icon
          const complete = k !== 'overview' && sec.frac[k] >= 1
          return (
            <Link
              key={k}
              to={`/lesson/${L.number}/${k}`}
              role="tab"
              aria-selected={active}
              className="chip shrink-0 !px-2.5"
            >
              {complete ? <Check size={17} strokeWidth={4} className="text-matcha" /> : Icon && <Icon size={17} strokeWidth={2.5} style={{ color: `var(--e)`, ...tone(sectionLook[k as SectionKey].tone) }} aria-hidden />}
              {t(`tab_${k}` as UIKey)}
            </Link>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
          {tab === 'overview' && <Overview />}
          {tab === 'vocab' && <VocabTab />}
          {tab === 'grammar' && <GrammarTab />}
          {tab === 'conversation' && <ConversationTab />}
          {tab === 'reading' && <ReadingTab />}
          {tab === 'listening' && <ListeningTab />}
          {tab === 'practice' && <PracticeTab />}
          {tab === 'test' && <TestTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function NextSection({ to }: { to: Tab }) {
  const { t } = useT()
  return (
    <div className="mt-10 flex justify-end">
      <Link to={`/lesson/${L.number}/${to}`} className="btn btn-ghost">
        {t(`tab_${to}` as UIKey)} <ArrowRight size={16} />
      </Link>
    </div>
  )
}

function PersonName({ p }: { p: Person }) {
  const { uiLang } = useSettings()
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <Ja m={p.ja} className="font-bold text-ink" />
      {uiLang !== 'ja' && <span className="text-xs text-ink-3" lang={uiLang}>{uiLang === 'bn' ? p.bn : p.en}</span>}
    </span>
  )
}

/* ---------------- Overview ---------------- */
function Overview() {
  const { t } = useT()
  const { explain } = useSettings()
  const objs = explain === 'bn' ? L.objectives.bn.map((bn) => ({ bn })) : L.objectives.en.map((en, i) => ({ en, bn: explain === 'both' ? L.objectives.bn[i] : undefined }))
  return (
    <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
      <section>
        <h2 className="font-serif text-2xl text-ink mb-5">{t('objectives')}</h2>
        <ol className="space-y-4">
          {objs.map((o, i) => (
            <motion.li key={i} className="flex gap-4" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i }}>
              <span className="font-display text-shu text-lg leading-7 w-5 shrink-0">{'一二三四五'[i]}</span>
              <div>
                {'en' in o && o.en && <p lang="en" className="text-ink leading-7">{o.en}</p>}
                {o.bn && <p lang="bn" className="text-ink-2">{o.bn}</p>}
              </div>
            </motion.li>
          ))}
        </ol>
        <div className="mt-10 rounded-2xl bg-kin-soft px-5 py-4">
          <div className="eyebrow mb-1.5">{t('culture')}</div>
          <Explain t={L.culture} block className="text-[0.95rem] leading-relaxed text-ink-2 space-y-1.5" />
        </div>
      </section>
      <section>
        <h2 className="font-serif text-2xl text-ink mb-5">{t('cast')}</h2>
        <ul className="divide-y divide-line-2 sheet">
          {L.cast.map((p) => (
            <li key={p.id} className="px-5 py-3.5">
              <PersonName p={p} />
              <div className="text-sm text-ink-3"><Explain t={p.role} /></div>
            </li>
          ))}
        </ul>
        <Link to={`/lesson/${L.number}/vocab`} className="btn btn-primary mt-6">
          {t('tab_vocab')} <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  )
}

/* ---------------- Vocabulary ---------------- */
const catOrder: VocabItem['category'][] = ['pronoun', 'demonstrative', 'person', 'thing', 'verb', 'adjective', 'adverb', 'transport', 'time', 'number', 'suffix', 'occupation', 'place', 'question', 'answer', 'expression', 'country']
const catLabel: Record<VocabItem['category'], { en: string; bn: string; ja: string }> = {
  pronoun: { en: 'People & pronouns', bn: 'ব্যক্তি ও সর্বনাম', ja: '人・代名詞' },
  person: { en: 'People', bn: 'ব্যক্তি', ja: '人' },
  suffix: { en: 'Name & number suffixes', bn: 'নাম ও সংখ্যার প্রত্যয়', ja: '接尾語' },
  occupation: { en: 'Occupations', bn: 'পেশা', ja: '職業' },
  place: { en: 'Places & organisations', bn: 'স্থান ও প্রতিষ্ঠান', ja: '場所・組織' },
  question: { en: 'Question words', bn: 'প্রশ্নবাচক শব্দ', ja: '疑問詞' },
  answer: { en: 'Yes & no', bn: 'হ্যাঁ ও না', ja: 'はい・いいえ' },
  expression: { en: 'Expressions', bn: 'প্রকাশভঙ্গি', ja: '表現' },
  country: { en: 'Countries', bn: 'দেশ', ja: '国' },
  demonstrative: { en: 'This, that & where', bn: 'এটা, ওটা, এখানে', ja: 'こそあど' },
  thing: { en: 'Things', bn: 'জিনিসপত্র', ja: 'もの' },
  time: { en: 'Time & days', bn: 'সময় ও দিন', ja: '時・日' },
  verb: { en: 'Verbs', bn: 'ক্রিয়া', ja: '動詞' },
  transport: { en: 'Getting around', bn: 'যাতায়াত', ja: '交通' },
  number: { en: 'Numbers', bn: 'সংখ্যা', ja: '数' },
  adjective: { en: 'Adjectives', bn: 'বিশেষণ', ja: '形容詞' },
  adverb: { en: 'How much & how often', bn: 'পরিমাণ ও কতবার', ja: '副詞' },
}

export function VocabRow({ w }: { w: VocabItem }) {
  const { state, toggleBookmark } = useStore()
  const { showEn, showBn, showRomaji, showKanji, showFurigana } = useSettings()
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const marked = state.bookmarks.includes(w.id)
  const hasKanji = /\{/.test(w.ja)
  return (
    <li className="group">
      <div className="flex items-center gap-3 px-4 py-3 md:px-5">
        <AudioButton text={w.ja} size="sm" />
        <div role="button" tabIndex={0} className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-left" onClick={() => setOpen(!open)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!open) } }} aria-expanded={open}>
          <div className="w-40 shrink-0 md:w-56">
            <Ja m={w.ja} className="text-xl text-ink" />
            {hasKanji && showKanji && !showFurigana && <div lang="ja" className="text-xs text-ink-3">{w.kana}</div>}
            {showRomaji && <div className="text-xs italic text-ink-3 font-serif">{w.romaji}</div>}
            <PronLine romaji={w.romaji} />
          </div>
          <div className="min-w-0 flex-1 text-[0.93rem]">
            {showEn && <div lang="en" className="text-ink">{w.en} <MeaningAudio text={w.en} lang="en" /></div>}
            {showBn && <div lang="bn" className="text-ink-2">{w.bn} <MeaningAudio text={w.bn} lang="bn" /></div>}
          </div>
          <ChevronDown size={16} className={`shrink-0 text-ink-3 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
        <button onClick={() => toggleBookmark(w.id)} aria-pressed={marked} aria-label={t('bookmark')} title={t('bookmark')} className={`shrink-0 rounded-full p-1.5 transition-colors ${marked ? 'text-shu' : 'text-ink-3 hover:text-ink'}`}>
          {marked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mx-4 mb-4 space-y-3 rounded-lg bg-paper-2/60 px-4 py-3 md:mx-5">
              <SyllablePlayer ja={w.ja} romaji={w.romaji} />
              {w.note && <Explain t={w.note} block className="text-sm text-ink-2" />}
              <div>
                <div className="eyebrow mb-1">{t('example')}</div>
                <Sentence s={w.example} size="sm" />
              </div>
              {w.related && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="eyebrow">{t('related')}</span>
                  {w.related.map((id) => {
                    const r = findWord(id)
                    return r ? <Ja key={id} m={r.ja} className="rounded border border-line bg-sheet px-2 py-0.5" /> : null
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

function VocabTab() {
  const { t, lang } = useT()
  const { state } = useStore()
  const introduced = L.vocab.filter((w) => state.srs[w.id]).length
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 banner px-5 py-4" style={tone('sky')}>
        <div className="text-[0.95rem]">
          <span className="font-serif text-2xl tabular-nums">{introduced}</span>
          <span className="opacity-70"> / {L.vocab.length} · {t('wordsMet')}</span>
        </div>
        <Link to="/vocab?mode=cards" className="btn">
          {t('mode_cards')} <ArrowRight size={16} />
        </Link>
      </div>
      <div className="space-y-8">
        {catOrder.map((c) => {
          const words = L.vocab.filter((w) => w.category === c)
          if (!words.length) return null
          return (
            <section key={c}>
              <h3 className="eyebrow mb-2" lang={lang}>{catLabel[c][lang]}</h3>
              <ul className="sheet divide-y divide-line-2">
                {words.map((w) => (
                  <VocabRow key={w.id} w={w} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <NextSection to="grammar" />
    </div>
  )
}

/* ---------------- Grammar ---------------- */
function GrammarTab() {
  const { viewGrammar, state } = useStore()
  const [sel, setSel] = useState(L.grammar[0].id)
  useEffect(() => { viewGrammar(sel) }, [sel])
  const g = L.grammar.find((x) => x.id === sel)!
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Grammar points" className="md:sticky md:top-32 self-start">
        <ol className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-col md:gap-1">
          {L.grammar.map((p, i) => {
            const active = p.id === sel
            const seen = state.grammarViewed.includes(p.id)
            return (
              <li key={p.id} className="shrink-0">
                <button
                  onClick={() => setSel(p.id)}
                  aria-current={active}
                  className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-bold transition-colors ${active ? 'seg-on' : 'hover:bg-paper-2'}`}
                >
                  <span className={`text-xs tabular-nums ${active ? 'text-shu' : 'text-ink-3'}`}>{i + 1}</span>
                  <span lang="ja" className={`whitespace-nowrap text-[1.02rem] ${active ? 'text-ink' : 'text-ink-2'}`}>{p.pattern}</span>
                  {seen && !active && <Check size={13} className="ml-auto text-matcha" />}
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
      <AnimatePresence mode="wait">
        <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
          <GrammarDetail g={g} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function GrammarDetail({ g }: { g: GrammarPoint }) {
  const { t } = useT()
  const { explain } = useSettings()
  return (
    <article className="space-y-10">
      <header>
        <div className="eyebrow">{t('pattern')}</div>
        <h2 lang="ja" className="mt-2 font-display text-4xl md:text-5xl text-ink">{g.pattern}</h2>
        <div className="mt-3 text-lg text-ink-2"><Explain t={g.meaning} block /></div>
      </header>

      <section>
        <div className="eyebrow mb-3">{t('structure')}</div>
        <div className="flex flex-wrap items-stretch gap-2">
          {g.structure.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 * i, type: 'spring', stiffness: 260, damping: 24 }}
              className={`flex flex-col items-center rounded-2xl border-2 px-4 pt-3 pb-2.5 ${i === g.structure.length - 1 ? 'border-shu/40 bg-shu-soft/50' : 'border-line bg-sheet'}`}
            >
              <Ja m={p.ja} className="text-2xl text-ink" />
              <span className="mt-1 text-center text-xs text-ink-3"><Explain t={p.label} block /></span>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <div className="eyebrow mb-3">{t('howItWorks')}</div>
        <div className={`grid gap-6 ${explain === 'both' ? 'lg:grid-cols-2' : ''}`}>
          {explain !== 'bn' && (
            <ul lang="en" className="space-y-3 text-[0.98rem] leading-relaxed text-ink">
              {g.explanation.en.map((p, i) => <li key={i} className="pl-4 border-l-4 border-line">{p}</li>)}
            </ul>
          )}
          {explain !== 'en' && (
            <ul lang="bn" className="space-y-3 text-[0.98rem] text-ink">
              {g.explanation.bn.map((p, i) => <li key={i} className="pl-4 border-l-4 border-sky">{p}</li>)}
            </ul>
          )}
        </div>
      </section>

      <section>
        <div className="eyebrow mb-3">{t('threeWays')}</div>
        <div className="sheet overflow-hidden">
          <div className="grid divide-y divide-line-2 md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="p-5"><div className="text-xs text-ink-3 mb-1">{t('japanese')}</div><Ja m={g.compare.ja} className="text-xl" /></div>
            <div className="p-5"><div className="text-xs text-ink-3 mb-1">{t('english')}</div><div lang="en" className="text-lg text-ink">{g.compare.en}</div></div>
            <div className="p-5"><div className="text-xs text-ink-3 mb-1">{t('bangla')}</div><div lang="bn" className="text-lg text-ink">{g.compare.bn}</div></div>
          </div>
          <div className="border-t border-line-2 bg-paper-2/50 px-5 py-3 text-[0.93rem] text-ink-2">
            <Explain t={g.compare.note} block />
          </div>
        </div>
      </section>

      <section>
        <div className="eyebrow mb-3">{t('examples')}</div>
        <div className="space-y-4">
          {g.examples.map((s, i) => <Sentence key={i} s={s} />)}
        </div>
      </section>

      <section>
        <div className="eyebrow mb-3">{t('mistakes')}</div>
        <div className="space-y-3">
          {g.mistakes.map((m, i) => (
            <div key={i} className="rounded-2xl border-2 border-line bg-sheet p-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="flex items-center gap-2"><span className="text-shu font-bold">✕</span><Ja m={m.wrong} className="text-lg text-ink-3 line-through decoration-shu/60" /></span>
                <span className="flex items-center gap-2"><span className="text-matcha font-bold">○</span><Ja m={m.right} className="text-lg text-ink" /></span>
              </div>
              <div className="mt-1.5 text-sm text-ink-2"><Explain t={m.why} block /></div>
            </div>
          ))}
        </div>
      </section>
      <NextSection to="conversation" />
    </article>
  )
}

/* ---------------- Conversation ---------------- */
function ConversationTab() {
  const { t } = useT()
  const { rate } = useSettings()
  const { state, markSection } = useStore()
  const [hide, setHide] = useState(false)
  const [playing, setPlaying] = useState<number | null>(null)
  const stopRef = useRef(false)
  const done = !!state.sections[`l${L.number}:conversation`]

  const playFrom = (i: number) => {
    if (i >= L.dialogue.lines.length || stopRef.current) return setPlaying(null)
    setPlaying(i)
    speak(L.dialogue.lines[i].s.ja, rate, () => setTimeout(() => playFrom(i + 1), 450))
  }
  const stop = () => {
    stopRef.current = true
    speechSynthesis?.cancel()
    setPlaying(null)
  }
  useEffect(() => () => speechSynthesis?.cancel(), [])

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-ink"><Explain t={L.dialogue.title} /></h2>
          <p className="mt-1 max-w-xl text-sm text-ink-3"><span className="eyebrow mr-2">{t('scene')}</span><Explain t={L.dialogue.scene} /></p>
        </div>
        <div className="flex flex-wrap gap-2">
          {playing === null ? (
            <button className="btn btn-primary" onClick={() => { stopRef.current = false; playFrom(0) }}>
              <Play size={15} /> {t('playAll')}
            </button>
          ) : (
            <button className="btn btn-shu" onClick={stop}><Pause size={15} /> {t('stop')}</button>
          )}
          <button className="btn btn-ghost" onClick={() => setHide(!hide)} aria-pressed={hide}>
            {hide ? <Eye size={15} /> : <EyeOff size={15} />} {hide ? t('showTranslations') : t('hideTranslations')}
          </button>
        </div>
      </div>

      {!recognitionSupported() && <p className="mb-4 text-xs text-ink-3">{t('noRecognition')}</p>}

      <ol className="sheet divide-y divide-line-2">
        {L.dialogue.lines.map((line, i) => {
          const p = L.cast.find((c) => c.id === line.speaker)!
          return (
            <motion.li
              key={i}
              animate={{ backgroundColor: playing === i ? 'rgba(76,195,255,0.16)' : 'rgba(0,0,0,0)' }}
              className="grid gap-2 px-4 py-4 md:grid-cols-[120px_1fr_auto] md:gap-5 md:px-6"
            >
              <div className="pt-2"><PersonName p={p} /></div>
              <Sentence s={line.s} hideTranslations={hide} />
              <Shadow target={line.s.ja} />
            </motion.li>
          )
        })}
      </ol>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button className={`btn ${done ? 'btn-ghost' : 'btn-primary'}`} onClick={() => markSection(`l${L.number}:conversation`, !done)} aria-pressed={done}>
          {done && <Check size={16} className="text-matcha" />} {t('practisedDialogue')}
        </button>
        <Link to={`/lesson/${L.number}/reading`} className="btn btn-ghost">{t('tab_reading')} <ArrowRight size={16} /></Link>
      </div>
    </div>
  )
}

function Shadow({ target }: { target: string }) {
  const { t, num } = useT()
  const [state, setState] = useState<'idle' | 'listening' | 'error'>('idle')
  const [result, setResult] = useState<{ heard: string; score: number } | null>(null)
  if (!recognitionSupported()) return null
  const start = () => {
    const r = getRecognizer()
    if (!r) return
    setResult(null)
    setState('listening')
    r.onresult = (e) => {
      const alts = Array.from(e.results[0]).map((a) => a.transcript)
      const goalA = normJa(surface(target))
      const goalB = normJa(target.replace(/\{[^|]+\|([^}]+)\}/g, '$1'))
      let best = { heard: alts[0] ?? '', score: 0 }
      for (const a of alts) {
        const n = normJa(a)
        const sc = Math.max(similarity(n, goalA), similarity(n, goalB))
        if (sc > best.score) best = { heard: a, score: sc }
      }
      setResult(best)
      setState('idle')
    }
    r.onerror = () => setState('error')
    r.onend = () => setState((s) => (s === 'listening' ? 'idle' : s))
    r.start()
  }
  return (
    <div className="flex flex-col items-start gap-1 md:items-end md:pt-1.5">
      <button onClick={start} disabled={state === 'listening'} className="btn btn-ghost !px-3 !py-1.5 text-sm">
        <Mic size={14} className={state === 'listening' ? 'text-shu animate-pulse' : ''} /> {state === 'listening' ? t('listening') : t('shadow')}
      </button>
      {state === 'error' && <span className="max-w-[14rem] text-xs text-shu">{t('recError')}</span>}
      {result && (
        <div className="max-w-[16rem] text-xs text-ink-3 md:text-right" title={t('matchNote')}>
          {t('youSaid')}: <span lang="ja" className="text-ink">{result.heard || '—'}</span>{' '}
          <span className={result.score >= 0.8 ? 'text-matcha' : 'text-shu'}>{num(Math.round(result.score * 100))}%</span>
        </div>
      )}
    </div>
  )
}

/* ---------------- Reading ---------------- */
function ReadingTab() {
  const { t } = useT()
  const { showEn, showBn } = useSettings()
  const [show, setShow] = useState(false)
  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-ink"><Explain t={L.reading.title} /></h2>
          <button className="btn btn-ghost !px-3 !py-1.5 text-sm" onClick={() => setShow(!show)} aria-pressed={show}>
            {show ? <EyeOff size={14} /> : <Eye size={14} />} {show ? t('hideTranslations') : t('showTranslations')}
          </button>
        </div>
        <div className="sheet genko-off p-6 md:p-8">
          <div className="space-y-1">
            {L.reading.body.map((s, i) => (
              <div key={i}>
                <Ja m={s.ja} className="text-xl leading-[2.3] text-ink" />
                <AnimatePresence>
                  {show && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-sm pb-2">
                      {showEn && <div lang="en" className="text-ink-2">{s.en}</div>}
                      {showBn && <div lang="bn" className="text-ink-2">{s.bn}</div>}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="space-y-4">
        {L.reading.questions.map((q) => (
          <IndependentExercise key={q.id} ex={q} />
        ))}
        <NextSection to="listening" />
      </section>
    </div>
  )
}

function IndependentExercise({ ex }: { ex: Exercise }) {
  return <ExerciseCard ex={ex} mode="practice" onAnswered={() => {}} />
}

/* ---------------- Listening ---------------- */
function ListeningTab() {
  return (
    <SetWithSummary items={L.listening} intro={<p className="mb-6 max-w-2xl text-ink-2"><Explain t={{ en: 'Each item plays once automatically. Replay it as often as you like; transcripts appear only after you answer.', bn: 'প্রতিটি অডিও একবার নিজে থেকে বাজবে। যতবার খুশি আবার শুনুন; উত্তর দেওয়ার পরেই লেখা দেখাবে।' }} block /></p>} next="practice" />
  )
}

/* ---------------- Practice ---------------- */
function PracticeTab() {
  return <SetWithSummary items={L.practice} next="test" />
}

function SetWithSummary({ items, intro, next }: { items: Exercise[]; intro?: React.ReactNode; next: Tab }) {
  const { t, num } = useT()
  const [round, setRound] = useState(0)
  const [result, setResult] = useState<{ ok: number; total: number } | null>(null)
  return (
    <div className="max-w-3xl">
      {intro}
      {result ? (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="sheet p-8 text-center">
          <div className="eyebrow">{t('finished')}</div>
          <div className="mt-2 font-serif text-5xl text-ink tabular-nums">{num(result.ok)}<span className="text-2xl text-ink-3"> / {num(result.total)}</span></div>
          <div className="mt-6 flex justify-center gap-2">
            <button className="btn btn-ghost" onClick={() => { setResult(null); setRound((r) => r + 1) }}>{t('restart')}</button>
            <Link to={`/lesson/${L.number}/${next}`} className="btn btn-primary">{t(`tab_${next}` as UIKey)} <ArrowRight size={16} /></Link>
          </div>
        </motion.div>
      ) : (
        <ExerciseSet key={round} items={items} mode="practice" onFinish={(r) => setResult({ ok: r.filter((x) => x.ok).length, total: items.length })} />
      )}
    </div>
  )
}

/* ---------------- Test ---------------- */
function TestTab() {
  const { t, num } = useT()
  const { recordAssessment, state } = useStore()
  const [phase, setPhase] = useState<'intro' | 'run' | 'done'>('intro')
  const [res, setRes] = useState<{ ex: Exercise; ok: boolean }[]>([])
  const [round, setRound] = useState(0)
  const pct = res.length ? Math.round((res.filter((r) => r.ok).length / L.assessment.length) * 100) : 0
  const best = state.assessments.l1

  if (phase === 'intro')
    return (
      <div className="sheet mx-auto max-w-2xl p-8 text-center">
        <span lang="ja" className="font-display text-shu text-lg">確認テスト</span>
        <h2 className="mt-2 font-serif text-3xl text-ink">{t('tab_test')}</h2>
        <p className="mx-auto mt-3 max-w-md text-ink-2">{t('testIntro')}</p>
        {best && <p className="mt-3 text-sm text-ink-3">{t('bestScore')}: {num(best.best)}%</p>}
        <button className="btn btn-shu mt-6" onClick={() => { setPhase('run'); setRound((r) => r + 1) }}>{t('startTest')} <ArrowRight size={16} /></button>
      </div>
    )

  if (phase === 'run')
    return (
      <div className="max-w-3xl">
        <ExerciseSet
          key={round}
          items={L.assessment}
          mode="test"
          onFinish={(r) => {
            setRes(r)
            const p = Math.round((r.filter((x) => x.ok).length / L.assessment.length) * 100)
            recordAssessment(L.number, p)
            setPhase('done')
          }}
        />
      </div>
    )

  const bySkill = ['vocab', 'grammar', 'listening', 'reading'].map((s) => {
    const items = res.filter((r) => r.ex.skill === s)
    return { s, ok: items.filter((x) => x.ok).length, n: items.length }
  })
  const passed = pct >= 70
  const tabOf: Record<string, Tab> = { vocab: 'vocab', grammar: 'grammar', listening: 'listening', reading: 'reading' }
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="sheet mx-auto max-w-2xl p-8 text-center">
      <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
        {passed && <div className="absolute inset-0"><Hanamaru size={160} /></div>}
        <span className="relative font-serif text-5xl text-ink tabular-nums">{num(pct)}<span className="text-2xl">%</span></span>
      </div>
      <h2 className="mt-3 font-serif text-2xl text-ink">{passed ? t('passed') : t('notPassed')}</h2>
      <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left">
        {bySkill.filter((b) => b.n).map((b) => (
          <li key={b.s} className="flex items-center gap-3 text-sm">
            <Link to={`/lesson/${L.number}/${tabOf[b.s]}`} className={`w-24 hover:underline ${b.ok < b.n ? 'text-shu' : 'text-ink-2'}`}>{t(`tab_${tabOf[b.s]}` as UIKey)}</Link>
            <Bar value={b.ok / b.n} tone={b.ok === b.n ? 'matcha' : 'shu'} />
            <span className="w-12 text-right tabular-nums text-ink-3">{num(b.ok)}/{num(b.n)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center gap-2">
        <button className="btn btn-ghost" onClick={() => setPhase('intro')}>{t('restart')}</button>
        <button className="btn btn-primary" onClick={() => navigate('/')}>{t('nav_home')} <ArrowRight size={16} /></button>
      </div>
    </motion.div>
  )
}
