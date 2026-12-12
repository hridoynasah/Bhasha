import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { ArrowRight, Check, RotateCcw, Search, X } from 'lucide-react'
import { allVocab } from '../courses'
import type { Lang, VocabItem } from '../courses/types'
import { useSettings, useStore } from '../state/store'
import { useT, type UIKey } from '../i18n/ui'
import { AudioButton, Ja, Sentence } from '../components/Ja'
import { PageHeader } from '../components/Shell'
import { VocabRow } from './Lesson'
import { PronLine, SyllablePlayer } from '../components/Pron'
import { today } from '../lib/srs'
import { checkJapanese, meaningParts, normMeaning, reading, shuffle, surface } from '../lib/text'

type Mode = 'list' | 'cards' | 'quiz' | 'type' | 'match'
type Deck = 'all' | 'bookmarks' | 'difficult'
type Dir = [Lang, Lang]

const modes: Mode[] = ['list', 'cards', 'quiz', 'type', 'match']
const dirs: Dir[] = [['ja', 'en'], ['ja', 'bn'], ['en', 'ja'], ['bn', 'ja'], ['en', 'bn'], ['bn', 'en']]
const short: Record<Lang, string> = { ja: '日本語', en: 'English', bn: 'বাংলা' }

function Side({ w, lang, big = false }: { w: VocabItem; lang: Lang; big?: boolean }) {
  if (lang === 'ja') return <Ja m={w.ja} className={big ? 'font-jp text-5xl md:text-6xl leading-[1.6] text-ink' : 'text-xl'} />
  const txt = lang === 'en' ? w.en : w.bn
  return <span lang={lang} className={big ? 'font-serif text-3xl md:text-4xl text-ink text-center' : 'text-[1.02rem]'}>{txt}</span>
}

const jaVariants = (w: VocabItem) => {
  const s = surface(w.ja)
  const r = reading(w.ja)
  const opt = (x: string) => [x.replace(/[[\]]/g, ''), x.replace(/\[.*?\]/g, '')]
  return [...opt(s), ...opt(r), w.kana]
}
const romajiVariants = (w: VocabItem) => [w.romaji.replace(/[[\]]/g, ''), w.romaji.replace(/\[.*?\]/g, '')]

function checkAnswer(w: VocabItem, to: Lang, input: string) {
  if (to === 'ja') return checkJapanese(input, jaVariants(w), romajiVariants(w))
  const parts = to === 'en' ? meaningParts(w.en, w.acceptEn) : meaningParts(w.bn, w.acceptBn)
  return parts.includes(normMeaning(input))
}

export default function VocabStudio({ query }: { query: URLSearchParams }) {
  const { t, lang, num } = useT()
  const { state } = useStore()
  const [mode, setMode] = useState<Mode>((modes as string[]).includes(query.get('mode') ?? '') ? (query.get('mode') as Mode) : 'list')
  const [deck, setDeck] = useState<Deck>((['all', 'bookmarks', 'difficult'] as string[]).includes(query.get('deck') ?? '') ? (query.get('deck') as Deck) : 'all')
  const [dir, setDir] = useState<Dir>(['ja', lang === 'bn' ? 'bn' : 'en'])

  const words = useMemo(() => {
    if (deck === 'bookmarks') return allVocab.filter((w) => state.bookmarks.includes(w.id))
    if (deck === 'difficult') return allVocab.filter((w) => state.difficult.includes(w.id))
    return allVocab
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, deck === 'all' ? '' : deck === 'bookmarks' ? state.bookmarks.join() : state.difficult.join()])

  const empty = deck === 'bookmarks' ? t('emptyBookmarks') : deck === 'difficult' ? t('emptyDifficult') : t('emptyDeck')

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader eyebrow={`${t("lessons")} ${num(1)}–${num(allVocab[allVocab.length - 1].lesson)} · ${num(allVocab.length)}`} title={t('nav_vocab')} titleJa="語彙" />

      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="tablist" className="flex gap-1 rounded-full border border-line bg-sheet p-1">
          {modes.map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors ${mode === m ? 'text-paper' : 'text-ink-2 hover:text-ink'}`}>
              {mode === m && <motion.span layoutId="vmode" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              <span className="relative">{t(`mode_${m}` as UIKey)}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-3">
          {t('deck')}
          <select value={deck} onChange={(e) => setDeck(e.target.value as Deck)} className="rounded-lg border border-line bg-sheet px-2.5 py-1.5 text-ink">
            <option value="all">{t('deckAll')}</option>
            <option value="bookmarks">{t('deckBookmarks')} ({state.bookmarks.length})</option>
            <option value="difficult">{t('deckDifficult')} ({state.difficult.length})</option>
          </select>
        </label>
      </div>

      {mode !== 'list' && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-3 mr-1">{t('direction')}</span>
          {dirs.map((d) => {
            const on = d[0] === dir[0] && d[1] === dir[1]
            return (
              <button key={d.join()} aria-pressed={on} className="chip" onClick={() => setDir(d)}>
                {short[d[0]]} <ArrowRight size={12} /> {short[d[1]]}
              </button>
            )
          })}
        </div>
      )}

      {words.length === 0 ? (
        <div className="sheet px-6 py-12 text-center text-ink-2">{empty}</div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div key={mode + deck + dir.join()} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {mode === 'list' && <ListMode words={words} />}
            {mode === 'cards' && <Cards words={words} dir={dir} />}
            {mode === 'quiz' && <Quiz words={words} dir={dir} />}
            {mode === 'type' && <Typing words={words} dir={dir} />}
            {mode === 'match' && <Match words={words} dir={dir} />}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}

/* -------- list -------- */
function ListMode({ words }: { words: VocabItem[] }) {
  const { t } = useT()
  const [q, setQ] = useState('')
  const n = normMeaning(q)
  const shown = !n
    ? words
    : words.filter((w) => [surface(w.ja), w.kana, w.romaji, w.en, w.bn].some((f) => normMeaning(f).includes(n) || f.includes(q.trim())))
  return (
    <div>
      <label className="relative mb-4 block">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
        <input className="field !pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} />
      </label>
      {shown.length === 0 ? <p className="py-10 text-center text-ink-3">{t('noResults')}</p> : (
        <ul className="sheet divide-y divide-line-2">{shown.map((w) => <VocabRow key={w.id} w={w} />)}</ul>
      )}
    </div>
  )
}

/* -------- flashcards -------- */
function Cards({ words, dir }: { words: VocabItem[]; dir: Dir }) {
  const { t, num } = useT()
  const { introduce, rateCard, toggleDifficult, state } = useStore()
  const { showEn, showBn } = useSettings()
  const [order, setOrder] = useState(() => shuffle(words.map((w) => w.id)))
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const [rev, setRev] = useState({ reading: false, romaji: false, example: false })
  const [dirX, setDirX] = useState(1)
  const done = i >= order.length
  const w = words.find((x) => x.id === order[i])

  const advance = (known: boolean) => {
    if (!w) return
    if (known) {
      const c = state.srs[w.id]
      if (!c || c.reps === 0 || c.due <= today()) rateCard(w.id, 'medium')
      toggleDifficult(w.id, false)
    } else {
      introduce(w.id)
      toggleDifficult(w.id, true)
    }
    setDirX(known ? 1 : -1)
    setFlip(false)
    setRev({ reading: false, romaji: false, example: false })
    setI((n) => n + 1)
  }

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return
      if (e.code === 'Space') { e.preventDefault(); setFlip((f) => !f) }
      if (flip && e.key === 'ArrowLeft') advance(false)
      if (flip && e.key === 'ArrowRight') advance(true)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  if (done || !w)
    return (
      <div className="sheet px-6 py-12 text-center">
        <p className="font-serif text-2xl text-ink">{t('deckDone')}</p>
        <button className="btn btn-primary mt-6" onClick={() => { setOrder(shuffle(words.map((x) => x.id))); setI(0) }}><RotateCcw size={15} /> {t('restart')}</button>
      </div>
    )

  const [from, to] = dir
  const third = (['ja', 'en', 'bn'] as Lang[]).find((l) => l !== from && l !== to)!
  const hasKanji = /\{/.test(w.ja)

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex justify-between text-sm text-ink-3">
        <span>{t('cardOf')} {num(i + 1)} / {num(order.length)}</span>
        <span className="hidden sm:inline">Space · ← →</span>
      </div>
      <div style={{ perspective: 1400 }}>
        <AnimatePresence mode="popLayout" custom={dirX}>
          <motion.div
            key={w.id}
            custom={dirX}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dirX * 60, rotate: dirX * 3 }}
            transition={{ duration: 0.28 }}
          >
            <motion.button
              type="button"
              onClick={() => setFlip(!flip)}
              aria-label={t('flip')}
              className="preserve-3d relative block h-80 w-full"
              animate={{ rotateY: flip ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 26 }}
            >
              <div className="backface-hidden sheet absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
                <span className="eyebrow absolute left-5 top-4">{short[from]}</span>
                <Side w={w} lang={from} big />
                {from === 'ja' && (rev.reading || rev.romaji) && (
                  <div className="text-center text-ink-3">
                    {rev.reading && hasKanji && <div lang="ja" className="text-lg">{w.kana}</div>}
                    {rev.romaji && <div className="font-serif italic">{w.romaji}</div>}
                    {rev.romaji && <div className="flex justify-center"><PronLine romaji={w.romaji} size="md" /></div>}
                  </div>
                )}
              </div>
              <div className="backface-hidden sheet absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 [transform:rotateY(180deg)] bg-[#fffdf8]">
                <span className="eyebrow absolute left-5 top-4">{short[to]}</span>
                <Side w={w} lang={to} big />
                <div className="text-center text-ink-3">
                  {third === 'ja' ? <Ja m={w.ja} className="text-xl" /> : (third === 'en' ? showEn : showBn) && <span lang={third}>{third === 'en' ? w.en : w.bn}</span>}
                  <div className="mt-2 flex justify-center"><PronLine romaji={w.romaji} size="md" /></div>
                </div>
              </div>
            </motion.button>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <AudioButton text={w.ja} />
        {from === 'ja' && hasKanji && <button className="chip" aria-pressed={rev.reading} onClick={() => setRev((r) => ({ ...r, reading: !r.reading }))}>{t('showReading')}</button>}
        {from === 'ja' && <button className="chip" aria-pressed={rev.romaji} onClick={() => setRev((r) => ({ ...r, romaji: !r.romaji }))}>{t('showRomaji')}</button>}
        <button className="chip" aria-pressed={rev.example} onClick={() => setRev((r) => ({ ...r, example: !r.example }))}>{t('showExample')}</button>
      </div>
      {flip && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
          <SyllablePlayer ja={w.ja} romaji={w.romaji} />
        </motion.div>
      )}
      <AnimatePresence>
        {rev.example && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-4 rounded-xl bg-paper-2/60 p-4"><Sentence s={w.example} size="sm" /></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button className="btn btn-ghost !py-3" disabled={!flip} onClick={() => advance(false)}>{t('stillLearning')}</button>
        <button className="btn btn-primary !py-3" disabled={!flip} onClick={() => advance(true)}>{t('iKnow')}</button>
      </div>
    </div>
  )
}

/* -------- quiz -------- */
function Quiz({ words, dir }: { words: VocabItem[]; dir: Dir }) {
  const { t, num } = useT()
  const { recordVocab } = useStore()
  const controls = useAnimationControls()
  const [round, setRound] = useState(0)
  const qs = useMemo(() => {
    const pool = allVocab
    return shuffle(words).slice(0, 10).map((w) => {
      const distract = shuffle(pool.filter((x) => x.id !== w.id && x.category === w.category)).concat(shuffle(pool.filter((x) => x.id !== w.id && x.category !== w.category)))
      return { w, options: shuffle([w, ...distract.slice(0, 3)]) }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, round])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  useEffect(() => { setI(0); setPicked(null); setScore(0) }, [qs])

  if (i >= qs.length)
    return (
      <div className="sheet px-6 py-12 text-center">
        <div className="eyebrow">{t('score')}</div>
        <div className="mt-2 font-serif text-5xl text-ink">{num(score)} <span className="text-2xl text-ink-3">/ {num(qs.length)}</span></div>
        <button className="btn btn-primary mt-6" onClick={() => setRound((r) => r + 1)}><RotateCcw size={15} /> {t('newRound')}</button>
      </div>
    )
  const { w, options } = qs[i]
  const answer = (o: VocabItem) => {
    if (picked) return
    const ok = o.id === w.id
    setPicked(o.id)
    recordVocab(w.id, ok)
    if (ok) setScore((s) => s + 1)
    else controls.start({ x: [0, -7, 7, -4, 4, 0], transition: { duration: 0.35 } })
  }
  return (
    <motion.div animate={controls} className="sheet mx-auto max-w-2xl p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between text-sm text-ink-3">
        <span>{t('question')} {num(i + 1)} / {num(qs.length)}</span>
        {dir[0] === 'ja' && <AudioButton text={w.ja} size="sm" />}
      </div>
      <div className="mb-8 flex min-h-24 items-center justify-center text-center"><Side w={w} lang={dir[0]} big /></div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {options.map((o) => {
          const st = !picked ? 'idle' : o.id === w.id ? 'right' : o.id === picked ? 'wrong' : 'dim'
          return (
            <motion.button
              key={o.id}
              whileTap={!picked ? { scale: 0.98 } : undefined}
              onClick={() => answer(o)}
              disabled={!!picked}
              className={`rounded-xl border px-4 py-3.5 text-left transition-colors ${st === 'right' ? 'border-matcha bg-matcha-soft' : st === 'wrong' ? 'border-shu bg-shu-soft' : st === 'dim' ? 'border-line opacity-50' : 'border-line bg-[#fffdf8] hover:border-ink-3'}`}
            >
              <Side w={o} lang={dir[1]} />
            </motion.button>
          )
        })}
      </div>
      {picked && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex items-center justify-between gap-3">
          <span className={`flex items-center gap-1.5 font-medium ${picked === w.id ? 'text-matcha' : 'text-shu'}`}>{picked === w.id ? <Check size={17} /> : <X size={17} />} {picked === w.id ? t('correct') : t('incorrect')}</span>
          <button className="btn btn-primary" autoFocus onClick={() => { setPicked(null); setI(i + 1) }}>{t('continue')} <ArrowRight size={15} /></button>
        </motion.div>
      )}
    </motion.div>
  )
}

/* -------- typing -------- */
function Typing({ words, dir }: { words: VocabItem[]; dir: Dir }) {
  const { t, num } = useT()
  const { recordVocab } = useStore()
  const controls = useAnimationControls()
  const [order, setOrder] = useState(() => shuffle(words).slice(0, 10))
  const [i, setI] = useState(0)
  const [value, setValue] = useState('')
  const [res, setRes] = useState<null | boolean>(null)
  const [score, setScore] = useState(0)
  const [from, to] = dir

  if (i >= order.length)
    return (
      <div className="sheet px-6 py-12 text-center">
        <div className="eyebrow">{t('score')}</div>
        <div className="mt-2 font-serif text-5xl text-ink">{num(score)} <span className="text-2xl text-ink-3">/ {num(order.length)}</span></div>
        <button className="btn btn-primary mt-6" onClick={() => { setOrder(shuffle(words).slice(0, 10)); setI(0); setScore(0) }}><RotateCcw size={15} /> {t('newRound')}</button>
      </div>
    )
  const w = order[i]
  const submit = () => {
    if (res !== null) { setRes(null); setValue(''); setI(i + 1); return }
    if (!value.trim()) return
    const ok = checkAnswer(w, to, value)
    setRes(ok)
    recordVocab(w.id, ok)
    if (ok) setScore((s) => s + 1)
    else controls.start({ x: [0, -7, 7, -4, 4, 0], transition: { duration: 0.35 } })
  }
  const hint = to === 'ja' ? t('typingHintJa') : to === 'bn' ? t('typingHintBn') : t('typingHintEn')
  return (
    <motion.form animate={controls} className="sheet mx-auto max-w-2xl p-6 md:p-8" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <div className="mb-6 flex items-center justify-between text-sm text-ink-3">
        <span>{t('question')} {num(i + 1)} / {num(order.length)}</span>
        <span>{short[from]} → {short[to]}</span>
      </div>
      <div className="mb-8 flex min-h-24 items-center justify-center text-center"><Side w={w} lang={from} big /></div>
      <input
        lang={to}
        className={`field text-xl ${res === true ? '!border-matcha' : res === false ? '!border-shu' : ''}`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        readOnly={res !== null}
        placeholder={t('typeHere')}
        aria-label={t('typeHere')}
        autoFocus
        autoComplete="off"
        spellCheck={false}
      />
      <div className="mt-1.5 text-xs text-ink-3">{hint}</div>
      {res !== null && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 rounded-xl border px-4 py-3 ${res ? 'border-matcha/40 bg-matcha-soft' : 'border-shu/30 bg-shu-soft'}`}>
          <div className={`flex items-center gap-1.5 font-medium ${res ? 'text-matcha' : 'text-shu-deep'}`}>{res ? <Check size={17} /> : <X size={17} />} {res ? t('correct') : t('incorrect')}</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <Ja m={w.ja} className="text-lg" forceFurigana />
            <span className="font-serif italic text-ink-3 text-sm">{w.romaji}</span>
            <span lang="en" className="text-ink-2">{w.en}</span>
            <span lang="bn" className="text-ink-2">{w.bn}</span>
          </div>
        </motion.div>
      )}
      <button className="btn btn-primary mt-5" disabled={res === null && !value.trim()}>{res === null ? t('check') : t('continue')}</button>
    </motion.form>
  )
}

/* -------- matching -------- */
function Match({ words, dir }: { words: VocabItem[]; dir: Dir }) {
  const { t, num } = useT()
  const { recordVocab } = useStore()
  const [round, setRound] = useState(0)
  const set = useMemo(() => shuffle(words).slice(0, Math.min(5, words.length)), [words, round])
  const right = useMemo(() => shuffle(set), [set])
  const [left, setLeft] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [wrong, setWrong] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  useEffect(() => { setMatched([]); setLeft(null); setMistakes(0) }, [set])

  const pickRight = (id: string) => {
    if (!left || matched.includes(id)) return
    if (id === left) {
      setMatched((m) => [...m, id])
      recordVocab(id, true)
    } else {
      setWrong(id)
      setMistakes((n) => n + 1)
      recordVocab(left, false)
      setTimeout(() => setWrong(null), 450)
    }
    setLeft(null)
  }
  const complete = matched.length === set.length

  const cell = (active: boolean, isMatched: boolean, isWrong: boolean) =>
    `w-full rounded-xl border px-4 py-3 text-left transition-colors ${isMatched ? 'border-matcha/40 bg-matcha-soft/60 opacity-50' : isWrong ? 'border-shu bg-shu-soft' : active ? 'border-ink bg-sheet shadow-sheet' : 'border-line bg-[#fffdf8] hover:border-ink-3'}`

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex justify-between text-sm text-ink-3">
        <span>{num(matched.length)} / {num(set.length)}</span>
        <span>{num(mistakes)} {t('mistakesCount')}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 md:gap-6">
        <div className="space-y-2.5">
          {set.map((w) => (
            <motion.button layout key={w.id} disabled={matched.includes(w.id)} onClick={() => setLeft(w.id)} className={cell(left === w.id, matched.includes(w.id), false)}>
              <Side w={w} lang={dir[0]} />
            </motion.button>
          ))}
        </div>
        <div className="space-y-2.5">
          {right.map((w) => (
            <motion.button
              layout
              key={w.id}
              disabled={matched.includes(w.id)}
              animate={wrong === w.id ? { x: [0, -6, 6, -3, 3, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => pickRight(w.id)}
              className={cell(false, matched.includes(w.id), wrong === w.id)}
            >
              <Side w={w} lang={dir[1]} />
            </motion.button>
          ))}
        </div>
      </div>
      {complete && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-center">
          <p className="font-serif text-2xl text-ink">{t('matchDone')}</p>
          <button className="btn btn-primary mt-4" onClick={() => setRound((r) => r + 1)}>{t('newRound')} <ArrowRight size={15} /></button>
        </motion.div>
      )}
    </div>
  )
}
