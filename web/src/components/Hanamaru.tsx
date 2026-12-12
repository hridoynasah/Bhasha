import { motion, useReducedMotion } from 'framer-motion'

// はなまる — the flower-circle Japanese teachers draw on excellent work.
function petals(cx: number, cy: number, r: number, n: number, depth: number) {
  let d = ''
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    if (i === 0) d += `M ${x.toFixed(1)} ${y.toFixed(1)} `
    else {
      const m = a - Math.PI / n
      const qx = cx + Math.cos(m) * (r + depth)
      const qy = cy + Math.sin(m) * (r + depth)
      d += `Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)} `
    }
  }
  return d
}

function spiral(cx: number, cy: number, turns: number, r: number) {
  let d = ''
  const steps = 90
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = t * turns * Math.PI * 2 + 1.2
    const rr = 4 + t * r
    const x = cx + Math.cos(a) * rr
    const y = cy + Math.sin(a) * rr * 0.92
    d += `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `
  }
  return d
}

export function Hanamaru({ size = 140 }: { size?: number }) {
  const reduce = useReducedMotion()
  const draw = (delay: number, duration: number) =>
    reduce ? { initial: { pathLength: 1 }, animate: { pathLength: 1 } } : { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { delay, duration, ease: 'easeInOut' as const } }
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" aria-hidden="true">
      <motion.path d={spiral(70, 70, 2.3, 34)} fill="none" stroke="var(--color-shu)" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" {...draw(0, 0.9)} />
      <motion.path d={petals(70, 70, 46, 9, 14)} fill="none" stroke="var(--color-shu)" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" {...draw(0.8, 1.1)} />
    </svg>
  )
}
