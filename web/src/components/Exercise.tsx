import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Check, RotateCcw, X } from 'lucide-react'
import type { ChoiceExercise, Exercise, OrderExercise, TypeExercise } from '../courses/types'
import { checkJapanese, shuffle, surface } from '../lib/text'
import { AudioButton, Explain, Ja } from './Ja'
import { useT } from '../i18n/ui'
import { useSettings, useStore } from '../state/store'
import { speak } from '../lib/speech'

type Status = 'idle' | 'right' | 'wrong'

function Feedback({ status, explain, answer, transcript }: { status: Status; explain: Exercise['explain']; answer?: string; transcript?: string }) {
  const { t } = useT()
  return (
    <AnimatePresence>
      {status !== 'idle' && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={`mt-5 rounded-xl border px-4 py-3 ${status === 'right' ? 'border-matcha/40 bg-matcha-soft' : 'border-shu/30 bg-shu-soft'}`}
        >
          <div className={`flex items-center gap-2 font-semibold ${status === 'right' ? 'text-matcha' : 'text-shu-deep'}`}>
            {status === 'right' ? <Check size={18} /> : <X size={18} />}
            {status === 'right' ? t('correct') : t('incorrect')}
          </div>
          {transcript && (
            <div className="mt-1">
              <Ja m={transcript} className="text-lg text-ink" forceFurigana />
            </div>
          )}
          {answer && status === 'wrong' && (
            <div className="mt-1 text-ink">
              <span className="text-ink-3 text-sm mr-2">{t('answerWas')}:</span>
              <Ja m={answer} className="text-lg" />
            </div>
          )}
          <div className="mt-1 text-[0.93rem] text-ink-2">
            <Explain t={explain} block />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Prompt({ ex }: { ex: Exercise }) {
  const { rate } = useSettings()
  const audio = 'audio' in ex ? ex.audio : undefined
  useEffect(() => {
    if (audio) {
      const id = setTimeout(() => speak(audio, rate), 350)
      return () => clearTimeout(id)
    }
  }, [audio, rate])
  return (
    <div className="mb-5">
      <div className="text-sm text-ink-3 mb-2">
        <Explain t={ex.instruction} />
      </div>
      {'context' in ex && ex.context && (
        <div className="mb-2 rounded-lg bg-paper-2/70 px-3 py-2 text-[0.93rem] text-ink-2">
          <Explain t={ex.context} block />
        </div>
      )}
      {audio && (
        <div className="py-2">
          <AudioButton text={audio} size="lg" />
        </div>
      )}
      {'ja' in ex && ex.ja && <Ja m={ex.ja} className="block text-2xl md:text-[1.75rem] leading-[2.1] text-ink" />}
      {ex.kind === 'order' && (
        <div className="text-lg text-ink">
          <Explain t={ex.meaning} block />
        </div>
      )}
      {ex.kind === 'type' && ex.prompt && (
        <div className="text-xl text-ink font-medium">
          <Explain t={ex.prompt} block />
        </div>
      )}
    </div>
  )
}

function useShake() {
  const controls = useAnimationControls()
  const shake = () => controls.start({ x: [0, -7, 7, -4, 4, 0], transition: { duration: 0.38 } })
  const pop = () => controls.start({ scale: [1, 1.012, 1], transition: { duration: 0.35 } })
  return { controls, shake, pop }
}

interface Props {
  ex: Exercise
  mode: 'practice' | 'test'
  onAnswered: (ok: boolean) => void
  onNext?: () => void
  nextLabel?: string
}

export function ExerciseCard({ ex, mode, onAnswered, onNext, nextLabel }: Props) {
  const { controls, shake, pop } = useShake()
  const [status, setStatus] = useState<Status>('idle')
  const { recordExercise } = useStore()
  const { t } = useT()

  const finish = (ok: boolean) => {
    setStatus(ok ? 'right' : 'wrong')
    if (ok) pop()
    else shake()
    if (mode === 'practice') recordExercise(ex.id, ex.skill, ok)
    onAnswered(ok)
  }
  const retry = () => setStatus('idle')

  return (
    <motion.div animate={controls} className="sheet p-5 md:p-7">
      <Prompt ex={ex} />
      {ex.kind === 'choice' && <Choice ex={ex} status={status} onSubmit={finish} />}
      {ex.kind === 'order' && <Order ex={ex} status={status} onSubmit={finish} />}
      {ex.kind === 'type' && <Typing ex={ex} status={status} onSubmit={finish} />}
      <Feedback
        status={status}
        explain={ex.explain}
        answer={ex.kind === 'type' && !ex.audio ? ex.model : ex.kind === 'order' ? ex.tokens.join(' ') : undefined}
        transcript={'audio' in ex ? ex.audio : undefined}
      />
      {status !== 'idle' && (
        <div className="mt-5 flex flex-wrap gap-2">
          {status === 'wrong' && mode === 'practice' && (
            <button className="btn btn-ghost" onClick={retry}>
              <RotateCcw size={15} /> {t('tryAgain')}
            </button>
          )}
          {onNext && (
            <button className="btn btn-primary" onClick={onNext} autoFocus>
              {nextLabel ?? t('continue')}
            </button>
          )}
        </div>
      )}
    </motion.div>
  )
}

function Choice({ ex, status, onSubmit }: { ex: ChoiceExercise; status: Status; onSubmit: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  useEffect(() => {
    if (status === 'idle') setPicked(null)
  }, [status])
  const locked = status !== 'idle'
  const short = ex.options.every((o) => o.ja && surface(o.ja).length <= 4)
  return (
    <div className={short ? 'flex flex-wrap gap-3' : 'grid gap-2.5'} role="group">
      {ex.options.map((o, i) => {
        const isAnswer = i === ex.answer
        const state = !locked ? 'idle' : isAnswer ? 'right' : picked === i ? 'wrong' : 'dim'
        return (
          <motion.button
            key={i}
            type="button"
            disabled={locked}
            whileHover={!locked ? { y: -1 } : undefined}
            whileTap={!locked ? { scale: 0.98 } : undefined}
            onClick={() => {
              setPicked(i)
              onSubmit(isAnswer)
            }}
            className={`text-left rounded-xl border px-4 py-3 transition-colors ${short ? 'min-w-16 text-center text-2xl' : 'text-[1.02rem]'} ${
              state === 'right'
                ? 'border-matcha bg-matcha-soft text-ink'
                : state === 'wrong'
                  ? 'border-shu bg-shu-soft text-ink'
                  : state === 'dim'
                    ? 'border-line opacity-55'
                    : 'border-line bg-[#fffdf8] hover:border-ink-3'
            }`}
          >
            {o.ja ? <Ja m={o.ja} className={short ? '' : 'text-lg'} /> : o.text ? <Explain t={o.text} /> : null}
          </motion.button>
        )
      })}
    </div>
  )
}

function Order({ ex, status, onSubmit }: { ex: OrderExercise; status: Status; onSubmit: (ok: boolean) => void }) {
  const { t } = useT()
  const pool = useMemo(() => {
    let s = shuffle(ex.tokens.map((tok, i) => ({ tok, i })))
    if (s.every((x, k) => x.i === k)) s = [...s.slice(1), s[0]]
    return s
  }, [ex])
  const [chosen, setChosen] = useState<number[]>([])
  useEffect(() => {
    if (status === 'idle') setChosen([])
  }, [status])
  const locked = status !== 'idle'
  const full = chosen.length === ex.tokens.length
  const check = () => onSubmit(chosen.map((k) => surface(pool[k].tok)).join('') === ex.tokens.map(surface).join(''))
  return (
    <div>
      <div className="min-h-[4rem] rounded-xl border border-dashed border-line bg-[#fffdf8] px-3 py-2.5 flex flex-wrap gap-2 items-center" aria-label={t('tapWords')}>
        {chosen.length === 0 && <span className="text-sm text-ink-3 px-1">{t('tapWords')}</span>}
        <AnimatePresence>
          {chosen.map((k) => (
            <motion.button
              layout
              key={k}
              disabled={locked}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={() => setChosen((c) => c.filter((x) => x !== k))}
              className="rounded-lg border border-ink/20 bg-sheet px-3 py-1.5 text-xl shadow-sheet"
            >
              <Ja m={pool[k].tok} />
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {pool.map((p, k) => {
          const used = chosen.includes(k)
          return (
            <motion.button
              layout
              key={k}
              disabled={used || locked}
              whileTap={{ scale: 0.95 }}
              onClick={() => setChosen((c) => [...c, k])}
              className={`rounded-lg border px-3 py-1.5 text-xl transition-opacity ${used ? 'opacity-0 pointer-events-none' : 'border-line bg-[#fffdf8] hover:border-ink-3'}`}
            >
              <Ja m={p.tok} />
            </motion.button>
          )
        })}
      </div>
      {!locked && (
        <div className="mt-4 flex gap-2">
          <button className="btn btn-primary" disabled={!full} onClick={check}>
            {t('check')}
          </button>
          <button className="btn btn-ghost" disabled={!chosen.length} onClick={() => setChosen([])}>
            {t('clear')}
          </button>
        </div>
      )}
    </div>
  )
}

function Typing({ ex, status, onSubmit }: { ex: TypeExercise; status: Status; onSubmit: (ok: boolean) => void }) {
  const { t } = useT()
  const [value, setValue] = useState('')
  const ref = useRef<HTMLInputElement>(null)
  const locked = status !== 'idle'
  useEffect(() => {
    if (status === 'idle') ref.current?.focus()
  }, [status])
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!locked && value.trim()) onSubmit(checkJapanese(value, ex.acceptJa, ex.acceptRomaji))
      }}
    >
      <input
        ref={ref}
        lang="ja"
        className="field text-xl"
        value={value}
        disabled={locked}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t('typeHere')}
        aria-label={t('typeHere')}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <div className="mt-1.5 text-xs text-ink-3">{t('typingHintJa')}</div>
      {!locked && (
        <button className="btn btn-primary mt-4" disabled={!value.trim()}>
          {t('check')}
        </button>
      )}
    </form>
  )
}

/** Runs a list of exercises one at a time. */
export function ExerciseSet({
  items,
  mode,
  onFinish,
}: {
  items: Exercise[]
  mode: 'practice' | 'test'
  onFinish?: (results: { ex: Exercise; ok: boolean }[]) => void
}) {
  const { t, num } = useT()
  const [i, setI] = useState(0)
  const [results, setResults] = useState<{ ex: Exercise; ok: boolean }[]>([])
  const [answered, setAnswered] = useState(false)
  const done = i >= items.length

  const record = (ok: boolean) => {
    setAnswered(true)
    setResults((r) => {
      const others = r.filter((x) => x.ex.id !== items[i].id)
      const prev = r.find((x) => x.ex.id === items[i].id)
      // In practice the first attempt counts for the score; retries can still succeed.
      return [...others, { ex: items[i], ok: prev ? prev.ok : ok }]
    })
  }
  const next = () => {
    setAnswered(false)
    const n = i + 1
    setI(n)
    if (n >= items.length) onFinish?.(results)
  }

  if (done) return null
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <div className="flex flex-1 gap-1">
          {items.map((it, k) => {
            const r = results.find((x) => x.ex.id === it.id)
            return (
              <motion.span
                key={it.id}
                className={`h-1.5 flex-1 rounded-full ${k === i ? 'bg-ink' : r ? (r.ok ? 'bg-matcha' : 'bg-shu') : 'bg-line'}`}
                layout
              />
            )
          })}
        </div>
        <span className="text-sm tabular-nums text-ink-3">
          {t('question')} {num(i + 1)} {t('of')} {num(items.length)}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={items[i].id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
          <ExerciseCard ex={items[i]} mode={mode} onAnswered={record} onNext={answered ? next : undefined} nextLabel={i === items.length - 1 ? t('finished') : undefined} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
