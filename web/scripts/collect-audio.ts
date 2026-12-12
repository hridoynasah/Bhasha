// Lists every Japanese and English text the app can speak, for gen-audio.py.
// Run: npx rolldown scripts/collect-audio.ts --platform node --format esm -o scripts/.collect.mjs && node scripts/.collect.mjs > scripts/texts.json
import course from '../src/courses/ja-n5/index'
import { reading } from '../src/lib/text'
import { audioKey, enSpoken, jaSpoken } from '../src/lib/audioKey'

const ja = new Map<string, string>()
const en = new Map<string, string>()
const addJa = (markup: string) => { const t = jaSpoken(reading(markup)); if (t) ja.set(audioKey(t), t) }
const addEn = (s: string) => { const t = enSpoken(s); if (t) en.set(audioKey(t), t) }

function walk(o: unknown) {
  if (Array.isArray(o)) return o.forEach(walk)
  if (!o || typeof o !== 'object') return
  const r = o as Record<string, unknown>
  if (typeof r.ja === 'string') { addJa(r.ja); if (typeof r.en === 'string') addEn(r.en) }
  if (typeof r.audio === 'string') addJa(r.audio)
  Object.values(r).forEach(walk)
}
walk(course.lessons)
course.script.all.forEach((k) => addJa(k.h))
course.characters?.forEach((k) => k.words.forEach((w) => addJa(w.ja)))
console.log(JSON.stringify({ ja: Object.fromEntries(ja), en: Object.fromEntries(en) }, null, 1))
