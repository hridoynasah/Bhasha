// Pronunciation guides generated from Hepburn romaji.
//   English respelling: watashi → "wah·tah·shee"
//   Bangla:            watashi → "ওয়াতাশি"
// Long vowels (ō, ū …) are doubled; っ (doubled consonant) and ん are handled;
// the final "u" of です／ます is devoiced, as Japanese speakers say it.

export interface Syl {
  en: string
  bn: string
}

const VOWELS = 'aiueoāīūēō'
const isV = (c: string) => VOWELS.includes(c)

const bnIndep: Record<string, string> = { a: 'আ', i: 'ই', u: 'উ', e: 'এ', o: 'ও', ā: 'আআ', ī: 'ইই', ū: 'উউ', ē: 'এএ', ō: 'ওও' }
const bnSign: Record<string, string> = { a: 'া', i: 'ি', u: 'ু', e: 'ে', o: 'ো', ā: 'াআ', ī: 'িই', ū: 'ুউ', ē: 'েএ', ō: 'োও' }
const enV: Record<string, string> = { a: 'ah', i: 'ee', u: 'oo', e: 'eh', o: 'oh', ā: 'aah', ī: 'eee', ū: 'ooo', ē: 'ehh', ō: 'ohh' }

const bnCons: Record<string, string> = {
  k: 'ক', g: 'গ', s: 'স', sh: 'শ', z: 'জ', j: 'জ', t: 'ত', ch: 'চ', ts: 'ৎস', d: 'দ', n: 'ন', h: 'হ', f: 'ফ',
  b: 'ব', p: 'প', m: 'ম', r: 'র', v: 'ভ',
}
const onsets = ['sh', 'ch', 'ts', 'ky', 'gy', 'ny', 'hy', 'my', 'ry', 'by', 'py', 'j', 'k', 'g', 's', 'z', 't', 'd', 'n', 'h', 'f', 'b', 'p', 'm', 'y', 'r', 'w', 'v']

function bnSyl(onset: string, v: string): string {
  if (!onset) return bnIndep[v]
  if (onset === 'y') return v === 'u' || v === 'ū' ? 'ইউ' + (v === 'ū' ? 'উ' : '') : 'ই' + 'য়' + bnSign[v]
  if (onset === 'w') return v === 'a' ? 'ওয়া' : 'ও' + 'য়' + bnSign[v]
  if (onset.length === 2 && onset[1] === 'y') return bnCons[onset[0]] + 'ি' + 'য়' + bnSign[v]
  return bnCons[onset] + bnSign[v]
}

function parseWord(word: string): Syl[] {
  const w = word.toLowerCase()
  const out: Syl[] = []
  let gem = ''
  let i = 0
  while (i < w.length) {
    const c = w[i]
    if (isV(c)) {
      const prev = out[out.length - 1]
      // "nia" → নিয়া: glide after an i-sound, as Bangla writes loanwords
      const glide = !gem && prev && prev.bn.endsWith('ি') && 'aoe'.includes(c)
      out.push({ en: gem + enV[c], bn: glide ? 'য়' + bnSign[c] : (gem ? bnCons[gem] + '্' : '') + bnIndep[c] })
      gem = ''
      i++
      continue
    }
    // moraic ん
    if (c === 'n' && (i + 1 >= w.length || (!isV(w[i + 1]) && w[i + 1] !== 'y'))) {
      out.push({ en: 'n', bn: 'ন্‌' })
      i += w[i + 1] === "'" ? 2 : 1
      continue
    }
    // っ: doubled consonant, or "tch"
    if ((c === w[i + 1] && c !== 'n') || (c === 't' && w[i + 1] === 'c')) {
      gem = c === 't' && w[i + 1] === 'c' ? 't' : c
      i++
      continue
    }
    const on = onsets.find((o) => w.startsWith(o, i) && isV(w[i + o.length] ?? ''))
    if (!on) {
      i++ // unknown letter: skip
      continue
    }
    const v = w[i + on.length]
    const gemBn = gem ? (bnCons[gem === 's' && on === 'sh' ? 's' : gem] ?? '') + '্' : ''
    out.push({ en: gem + on + enV[v], bn: gemBn + bnSyl(on, v) })
    gem = ''
    i += on.length + 1
  }
  // devoiced final u in です／ます
  if (/(de|ma)su$/.test(w) && out.length) out[out.length - 1] = { en: 's', bn: 'স্‌' }
  return out
}

/** Split romaji into words (keeping punctuation) and syllables. */
export function pronounce(romaji: string): { word: Syl[]; sep: string }[] {
  const clean = romaji.normalize('NFC').replace(/[[\]~〜]/g, '').trim()
  const parts = clean.split(/([\s,.?!…—-]+)/)
  const res: { word: Syl[]; sep: string }[] = []
  for (let k = 0; k < parts.length; k += 2) {
    const syl = parseWord(parts[k] ?? '')
    if (syl.length || parts[k + 1]) res.push({ word: syl, sep: parts[k + 1] ?? '' })
  }
  return res
}

const cleanSep = (s: string, bn: boolean) => {
  const t = s.replace(/\s+/g, ' ')
  if (bn) return t.replace(/\./g, '।').replace(/-/g, '')
  return t
}

export function pronEn(romaji: string) {
  return pronounce(romaji)
    .map((p) => p.word.map((s, k) => (k && s.en !== 'n' ? '·' : '') + s.en).join('') + cleanSep(p.sep, false))
    .join('')
    .trim()
}

export function pronBn(romaji: string) {
  return pronounce(romaji)
    .map((p) => p.word.map((s) => s.bn).join('') + cleanSep(p.sep, true))
    .join('')
    .trim()
}

export function syllables(romaji: string): Syl[] {
  return pronounce(romaji).flatMap((p) => p.word)
}
