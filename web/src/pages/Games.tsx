import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Brain, Ear, Flame, RotateCcw, Timer, Trophy, Volume2, Zap } from 'lucide-react'
import { course } from '../courses'
import type { Tri, VocabItem } from '../courses/types'
import { useSettings } from '../state/store'
import { useT } from '../i18n/ui'
import { Ja } from '../components/Ja'
import { Link } from '../components/router'
import { PageHeader } from '../components/Shell'
import { Daru, tone, type Tone } from '../components/Fun'
import { speak } from '../lib/speech'
import { shuffle } from '../lib/text'

// Learning games built from the course vocabulary. Best scores stay on this device.

type GameId = 'speed' | 'memory' | 'listen'
const T = (en: string, bn: string): Tri => ({ en, bn })

const games: { id: GameId; look: Tone; icon: typeof Zap; title: Tri; blurb: Tri }[] = [
  { id: 'speed', look: 'orange', icon: Zap, title: T('Speed round', 'স্পিড রাউন্ড'), blurb: T('60 seconds. Pick the meaning. Streaks multiply your points.', '৬০ সেকেন্ড। অর্থ বাছুন। টানা সঠিক হলে পয়েন্ট গুণ হয়।') },
  { id: 'memory', look: 'purple', icon: Brain, title: T('Memory pairs', 'মেমরি জোড়া'), blurb: T('Flip cards and match each word with its meaning in as few moves as you can.', 'কার্ড উল্টে শব্দ আর অর্থ মেলান — যত কম চালে পারেন।') },
  { id: 'listen', look: 'pink', icon: Ear, title: T('Listen & catch', 'শুনে ধরুন'), blurb: T('Hear a word, then tap it. Ten rounds, three lives.', 'শব্দ শুনুন, তারপর সেটি বাছুন। দশ রাউন্ড, তিনটি জীবন।') },
]

const STORE = 'bhasha:games'
const loadBest = (): Record<string, number> => {
  try { return JSON.parse(localStorage.getItem(STORE) || '{}') } catch { return {} }
}
function saveBest(key: string, score: number, lowerIsBetter = false) {
  const b = loadBest()
  const old = b[key]
  const better = old === undefined || (lowerIsBetter ? score < old : score > old)
  if (better) { b[key] = score; localStorage.setItem(STORE, JSON.stringify(b)) }
  return better
}

function useMeaning() {
  const { explain, uiLang } = useSettings()
  const lang = explain === 'bn' || (explain === 'both' && uiLang === 'bn') ? 'bn' : 'en'
  return (w: VocabItem) => (lang === 'bn' ? w.bn : w.en)
}

/** Four options with distinct labels; the answer is one of them. */
function options(pool: VocabItem[], answer: VocabItem, label: (w: VocabItem) => string) {
  const seen = new Set([label(answer)])
  const others: VocabItem[] = []
  for (const w of shuffle(pool)) {
    if (others.length === 3) break
    const l = label(w)
    if (!seen.has(l)) { seen.add(l); others.push(w) }
  }
  return shuffle([answer, ...others])
}

export default function Games({ game }: { game?: string }) {
  const { pick, num } = useT()
  const [upTo, setUpTo] = useState(course.lessons[course.lessons.length - 1].number)
  const pool = useMemo(() => course.lessons.filter((l) => l.number <= upTo).flatMap((l) => l.vocab), [upTo])
  const g = games.find((x) => x.id === game)
  const best = loadBest()

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader title={pick(T('Games', 'খেলা'))} titleJa="ゲーム" />
      <div className="-mt-4 mb-8 flex flex-wrap items-center gap-2 text-ink-2">
        <span>{pick(T('Words from lessons 1 to', 'যে পাঠ পর্যন্ত শব্দ: ১ –'))}</span>
        {course.lessons.map((l) => (
          <button key={l.number} className="chip !px-2.5" aria-pressed={upTo === l.number} onClick={() => setUpTo(l.number)}>{num(l.number)}</button>
        ))}
        <span className="text-ink-3">· {num(pool.length)} {pick(T('words', 'শব্দ'))}</span>
      </div>

      {!g ? (
        <div className="grid gap-5 md:grid-cols-3">
          {games.map(({ id, look, icon: Icon, title, blurb }) => (
            <Link key={id} to={`/games/${id}`} className="opt group flex flex-col gap-3 bg-sheet p-6">
              <span className="banner flex h-14 w-14 items-center justify-center" style={tone(look)}><Icon size={28} strokeWidth={2.5} /></span>
              <h2 className="font-serif text-2xl text-ink">{pick(title)}</h2>
              <p className="flex-1 text-[0.95rem] text-ink-2">{pick(blurb)}</p>
              <p className="flex items-center gap-1.5 text-sm text-ink-3">
                <Trophy size={15} className="text-kin" />
                {best[id] === undefined ? pick(T('No best yet', 'এখনো রেকর্ড নেই')) : `${pick(T('Best', 'সেরা'))}: ${num(best[id])}${id === 'memory' ? ' ' + pick(T('moves', 'চাল')) : ''}`}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div>
          <Link to="/games" className="mb-4 inline-block text-sm text-ink-3 hover:text-ink">← {pick(T('All games', 'সব খেলা'))}</Link>
          {pool.length < 8 ? null : g.id === 'speed' ? <Speed key={upTo} pool={pool} /> : g.id === 'memory' ? <Memory key={upTo} pool={pool} /> : <Listen key={upTo} pool={pool} />}
        </div>
      )}
    </div>
  )
}

function Result({ title, score, unit, isBest, onAgain }: { title: Tri; score: number; unit?: Tri; isBest: boolean; onAgain: () => void }) {
  const { pick, num } = useT()
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="sheet flex flex-col items-center gap-3 p-10 text-center">
      <Daru size={130} />
      <p className="eyebrow">{pick(title)}</p>
      <p className="font-serif text-6xl text-ink tabular-nums">{num(score)}{unit && <span className="ml-2 text-2xl text-ink-3">{pick(unit)}</span>}</p>
      {isBest && <p className="rounded-full bg-kin-soft px-3 py-1 text-sm font-bold text-kin">{pick(T('New best!', 'নতুন রেকর্ড!'))}</p>}
      <button className="btn btn-primary mt-3" onClick={onAgain}><RotateCcw size={16} /> {pick(T('Play again', 'আবার খেলুন'))}</button>
    </motion.div>
  )
}

function Choice({ label, state, onClick, jp = false }: { label: string; state: 'idle' | 'right' | 'wrong' | 'dim'; onClick: () => void; jp?: boolean }) {
  const tone = state === 'right' ? 'border-matcha bg-matcha-soft' : state === 'wrong' ? 'border-shu bg-shu-soft' : state === 'dim' ? 'border-line opacity-50' : 'border-line bg-card'
  return (
    <button disabled={state !== 'idle'} onClick={onClick} className={`opt px-4 py-3.5 text-left ${tone}`}>
      {jp ? <Ja m={label} className="text-2xl" /> : <span className="text-[1.02rem]">{label}</span>}
    </button>
  )
}

/* ---------- Speed round ---------- */
function Speed({ pool }: { pool: VocabItem[] }) {
  const { pick, num } = useT()
  const meaning = useMeaning()
  const [run, setRun] = useState(0)
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready')
  const [left, setLeft] = useState(60)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [q, setQ] = useState(() => pool[Math.floor(Math.random() * pool.length)])
  const [picked, setPicked] = useState<string | null>(null)
  const [isBest, setIsBest] = useState(false)
  const opts = useMemo(() => options(pool, q, meaning), [q]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'play') return
    const id = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [phase, run])
  useEffect(() => {
    if (phase === 'play' && left <= 0) { setPhase('done'); setIsBest(saveBest('speed', score)) }
  }, [left, phase, score])

  const next = () => { setPicked(null); setQ(pool[Math.floor(Math.random() * pool.length)]) }
  const choose = (w: VocabItem) => {
    setPicked(w.id)
    if (w.id === q.id) { setScore((s) => s + 10 * Math.min(1 + Math.floor(streak / 3), 4)); setStreak((s) => s + 1); setTimeout(next, 250) }
    else { setStreak(0); setTimeout(next, 700) }
  }
  const start = () => { setScore(0); setStreak(0); setLeft(60); setRun((r) => r + 1); setPhase('play'); next() }
  const mult = Math.min(1 + Math.floor(streak / 3), 4)

  if (phase === 'ready') return (
    <div className="sheet flex flex-col items-center gap-4 p-10 text-center">
      <Daru size={130} />
      <p className="max-w-md text-ink-2">{pick(games[0].blurb)}</p>
      <button className="btn btn-shu" onClick={start}>{pick(T('Start', 'শুরু'))}</button>
    </div>
  )
  if (phase === 'done') return <Result title={T('Score', 'স্কোর')} score={score} isBest={isBest} onAgain={start} />

  return (
    <div className="sheet p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between text-ink-2">
        <span className="flex items-center gap-1.5 tabular-nums"><Timer size={17} /> {num(left)}s</span>
        <span className="flex items-center gap-1.5 text-shu"><Flame size={17} /> ×{num(mult)}</span>
        <span className="font-serif text-2xl text-ink tabular-nums">{num(score)}</span>
      </div>
      <div className="mb-1 h-4 overflow-hidden rounded-full bg-line"><div className="fill h-full [--c:#ffa53d] transition-[width] duration-1000 ease-linear" style={{ width: `${(left / 60) * 100}%` }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id + score} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.15 }}>
          <div className="my-8 text-center"><Ja m={q.ja} className="font-jp text-5xl leading-[1.6] text-ink" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {opts.map((w) => (
              <Choice key={w.id} label={meaning(w)} onClick={() => choose(w)}
                state={!picked ? 'idle' : w.id === q.id ? 'right' : w.id === picked ? 'wrong' : 'dim'} />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------- Memory pairs ---------- */
type Card = { key: string; id: string; side: 'ja' | 'm' }
function Memory({ pool }: { pool: VocabItem[] }) {
  const { pick, num } = useT()
  const meaning = useMeaning()
  const [round, setRound] = useState(0)
  const words = useMemo(() => {
    const seen = new Set<string>(); const out: VocabItem[] = []
    for (const w of shuffle(pool)) { if (out.length === 6) break; if (!seen.has(meaning(w))) { seen.add(meaning(w)); out.push(w) } }
    return out
  }, [round]) // eslint-disable-line react-hooks/exhaustive-deps
  const cards = useMemo<Card[]>(() => shuffle(words.flatMap((w) => [{ key: w.id + 'j', id: w.id, side: 'ja' as const }, { key: w.id + 'm', id: w.id, side: 'm' as const }])), [words])
  const byId = Object.fromEntries(words.map((w) => [w.id, w]))
  const [open, setOpen] = useState<string[]>([])
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [moves, setMoves] = useState(0)
  const [isBest, setIsBest] = useState(false)
  const lock = useRef(false)

  const flip = (c: Card) => {
    if (lock.current || open.includes(c.key) || matched.has(c.id)) return
    const now = [...open, c.key]
    setOpen(now)
    if (now.length === 2) {
      setMoves((m) => m + 1)
      const [a, b] = now.map((k) => cards.find((x) => x.key === k)!)
      if (a.id === b.id) {
        const m = new Set(matched).add(a.id)
        setMatched(m); setOpen([])
        if (a.side === 'ja' || b.side === 'ja') speak(byId[a.id].ja)
        if (m.size === words.length) setIsBest(saveBest('memory', moves + 1, true))
      } else { lock.current = true; setTimeout(() => { setOpen([]); lock.current = false }, 900) }
    }
  }
  const again = () => { setRound((r) => r + 1); setOpen([]); setMatched(new Set()); setMoves(0); setIsBest(false) }

  if (words.length && matched.size === words.length) return <Result title={T('Finished in', 'শেষ হলো')} score={moves} unit={T('moves', 'চালে')} isBest={isBest} onAgain={again} />

  return (
    <div>
      <p className="mb-4 text-ink-2">{pick(T('Moves', 'চাল'))}: <span className="tabular-nums text-ink">{num(moves)}</span> · {pick(T('Pairs', 'জোড়া'))}: {num(matched.size)}/{num(words.length)}</p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {cards.map((c) => {
          const up = open.includes(c.key) || matched.has(c.id)
          const w = byId[c.id]
          return (
            <motion.button key={c.key} onClick={() => flip(c)} whileTap={{ scale: 0.96 }}
              className={`flex aspect-[4/3] items-center justify-center opt p-2 text-center ${matched.has(c.id) ? 'border-matcha bg-matcha-soft' : up ? 'border-ink-3 bg-card' : 'border-line bg-paper-2'}`}>
              {!up ? <span className="font-jp text-2xl text-ink-3">？</span> : c.side === 'ja' ? <Ja m={w.ja} className="text-xl" /> : <span className="text-[0.95rem] leading-snug">{meaning(w)}</span>}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Listen & catch ---------- */
function Listen({ pool }: { pool: VocabItem[] }) {
  const { pick, num } = useT()
  const { rate } = useSettings()
  const [round, setRound] = useState(0)
  const [lives, setLives] = useState(3)
  const [score, setScore] = useState(0)
  const [game, setGame] = useState(0)
  const [isBest, setIsBest] = useState(false)
  const qs = useMemo(() => shuffle(pool).slice(0, 10), [game]) // eslint-disable-line react-hooks/exhaustive-deps
  const q = qs[round]
  const opts = useMemo(() => (q ? options(pool, q, (w) => w.kana) : []), [q]) // eslint-disable-line react-hooks/exhaustive-deps
  const [picked, setPicked] = useState<string | null>(null)
  const over = round >= qs.length || lives <= 0

  useEffect(() => { if (q && !over) { const id = setTimeout(() => speak(q.ja, rate), 300); return () => clearTimeout(id) } }, [q, over, rate])
  useEffect(() => { if (over) setIsBest(saveBest('listen', score)) }, [over]) // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (w: VocabItem) => {
    setPicked(w.id)
    const ok = w.id === q.id
    if (ok) setScore((s) => s + 1); else setLives((l) => l - 1)
    setTimeout(() => { setPicked(null); setRound((r) => r + 1) }, ok ? 500 : 1200)
  }
  const again = () => { setGame((g) => g + 1); setRound(0); setLives(3); setScore(0); setPicked(null); setIsBest(false) }

  if (over) return <Result title={T('Words caught', 'ধরা শব্দ')} score={score} unit={T('/ 10', '/ ১০')} isBest={isBest} onAgain={again} />

  return (
    <div className="sheet p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between text-ink-2">
        <span>{num(round + 1)} / {num(qs.length)}</span>
        <span className="text-shu" aria-label={`${lives} lives`}>{'♥'.repeat(lives)}<span className="text-line">{'♥'.repeat(3 - lives)}</span></span>
        <span className="font-serif text-2xl text-ink tabular-nums">{num(score)}</span>
      </div>
      <div className="my-8 flex justify-center">
        <button onClick={() => speak(q.ja, rate)} className="flex h-24 w-24 items-center justify-center banner !rounded-full transition-[translate,box-shadow] active:translate-y-1 active:!shadow-none" style={tone('sky')} aria-label={pick(T('Play again', 'আবার শুনুন'))}>
          <Volume2 size={38} />
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {opts.map((w) => (
          <Choice key={w.id} jp label={w.ja} onClick={() => choose(w)}
            state={!picked ? 'idle' : w.id === q.id ? 'right' : w.id === picked ? 'wrong' : 'dim'} />
        ))}
      </div>
    </div>
  )
}
