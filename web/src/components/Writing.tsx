import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Eraser, Eye, EyeOff, RotateCcw } from 'lucide-react'
import { useT } from '../i18n/ui'

// Stroke data comes from KanjiVG (CC BY-SA 3.0, Ulrich Apel), loaded on demand.
const cache = new Map<string, string[]>()

async function loadStrokes(ch: string): Promise<string[]> {
  if (cache.has(ch)) return cache.get(ch)!
  const hex = ch.codePointAt(0)!.toString(16).padStart(5, '0')
  const res = await fetch(`https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/${hex}.svg`)
  if (!res.ok) throw new Error(String(res.status))
  const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml')
  const paths = Array.from(doc.querySelectorAll('path'))
    .filter((p) => /-s\d+$/.test(p.getAttribute('id') ?? ''))
    .sort((a, b) => Number(a.id.split('-s')[1]) - Number(b.id.split('-s')[1]))
    .map((p) => p.getAttribute('d') ?? '')
  if (!paths.length) throw new Error('no strokes')
  cache.set(ch, paths)
  return paths
}

export function StrokeOrder({ ch, size = 220 }: { ch: string; size?: number }) {
  const { t, num } = useT()
  const reduce = useReducedMotion()
  const [strokes, setStrokes] = useState<string[] | null>(null)
  const [error, setError] = useState(false)
  const [run, setRun] = useState(0)

  useEffect(() => {
    let alive = true
    setStrokes(null)
    setError(false)
    loadStrokes(ch)
      .then((s) => alive && setStrokes(s))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [ch])

  const per = 0.55
  return (
    <div>
      <div className="genko relative rounded-2xl border-2 border-line" style={{ width: size, height: size }}>
        {!strokes && !error && <div className="absolute inset-0 animate-pulse rounded-xl bg-paper-2/60" aria-label="Loading" />}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span lang="ja" className="font-display text-[8rem] leading-none text-ink">{ch}</span>
          </div>
        )}
        {strokes && (
          <svg key={run} viewBox="0 0 109 109" width={size} height={size} className="absolute inset-0" role="img" aria-label={`${t('strokeOrder')}: ${ch}`}>
            {strokes.map((d, i) => (
              <path key={`g${i}`} d={d} fill="none" stroke="var(--color-line)" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {strokes.map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke="var(--color-ink)"
                strokeWidth={3.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: reduce ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: reduce ? 0 : i * (per + 0.15), duration: reduce ? 0 : per, ease: 'easeInOut' }}
              />
            ))}
            {strokes.map((d, i) => {
              const m = /M\s*([\d.]+)[,\s]+([\d.]+)/.exec(d)
              if (!m) return null
              return (
                <motion.text
                  key={`n${i}`}
                  x={+m[1] - 5}
                  y={+m[2] - 2}
                  fontSize={7}
                  fill="var(--color-shu)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: reduce ? 0 : i * (per + 0.15) }}
                >
                  {i + 1}
                </motion.text>
              )
            })}
          </svg>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-ink-3" style={{ width: size }}>
        <span>{strokes ? `${num(strokes.length)} ${t('strokeOrder').toLowerCase()}` : ''}</span>
        {strokes && (
          <button className="inline-flex items-center gap-1 hover:text-ink" onClick={() => setRun((r) => r + 1)}>
            <RotateCcw size={12} /> {t('replay')}
          </button>
        )}
      </div>
      {error && <p className="mt-2 max-w-[220px] text-xs text-ink-3">{t('strokeError')}</p>}
    </div>
  )
}

export function WritingCanvas({ ch, size = 260 }: { ch: string; size?: number }) {
  const { t } = useT()
  const ref = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [guide, setGuide] = useState(true)
  const [hasInk, setHasInk] = useState(false)

  const clear = () => {
    const c = ref.current
    if (!c) return
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height)
    setHasInk(false)
  }
  useEffect(() => { clear() }, [ch])

  useEffect(() => {
    const c = ref.current!
    const dpr = window.devicePixelRatio || 1
    c.width = size * dpr
    c.height = size * dpr
    const ctx = c.getContext('2d')!
    ctx.scale(dpr, dpr)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-ink').trim() || '#23201b'
  }, [size])

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * size, y: ((e.clientY - r.top) / r.height) * size }
  }

  return (
    <div>
      <div className="genko relative overflow-hidden rounded-2xl border-2 border-line" style={{ width: size, height: size }}>
        {guide && (
          <span lang="ja" aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center font-jp text-ink/[0.13] select-none" style={{ fontSize: size * 0.72, lineHeight: 1 }}>
            {ch}
          </span>
        )}
        <canvas
          ref={ref}
          aria-label={t('writeHere')}
          style={{ width: size, height: size, touchAction: 'none' }}
          className="absolute inset-0 cursor-crosshair"
          onPointerDown={(e) => {
            ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)
            drawing.current = true
            last.current = pos(e)
          }}
          onPointerMove={(e) => {
            if (!drawing.current || !last.current) return
            const p = pos(e)
            const ctx = ref.current!.getContext('2d')!
            const pressure = e.pressure && e.pointerType === 'pen' ? e.pressure : 0.6
            ctx.lineWidth = 5 + pressure * 6
            ctx.beginPath()
            ctx.moveTo(last.current.x, last.current.y)
            ctx.lineTo(p.x, p.y)
            ctx.stroke()
            last.current = p
            if (!hasInk) setHasInk(true)
          }}
          onPointerUp={() => {
            drawing.current = false
            last.current = null
          }}
          onPointerLeave={() => {
            drawing.current = false
          }}
        />
      </div>
      <div className="mt-2 flex gap-2">
        <button className="btn btn-ghost !py-1.5 !px-3 text-sm" onClick={() => setGuide((g) => !g)} aria-pressed={guide}>
          {guide ? <EyeOff size={14} /> : <Eye size={14} />} {t('guide')}
        </button>
        <button className="btn btn-ghost !py-1.5 !px-3 text-sm" onClick={clear} disabled={!hasInk}>
          <Eraser size={14} /> {t('clear')}
        </button>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-ink-3" style={{ maxWidth: size }}>{t('canvasNote')}</p>
    </div>
  )
}
