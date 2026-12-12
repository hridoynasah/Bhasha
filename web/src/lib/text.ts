// Ruby markup: "{先生|せんせい}です" → segments.
export type Seg = { base: string; reading?: string }

export function parseRuby(markup: string): Seg[] {
  const out: Seg[] = []
  const re = /\{([^|}]+)\|([^}]+)\}/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(markup))) {
    if (m.index > last) out.push({ base: markup.slice(last, m.index) })
    out.push({ base: m[1], reading: m[2] })
    last = m.index + m[0].length
  }
  if (last < markup.length) out.push({ base: markup.slice(last) })
  return out
}

/** Surface form with kanji: 先生です */
export const surface = (markup: string) => parseRuby(markup).map((s) => s.base).join('')
/** Reading in kana only: せんせいです */
export const reading = (markup: string) => parseRuby(markup).map((s) => s.reading ?? s.base).join('')

const PUNCT = /[\s　、。，．,.!?！？・「」『』…〜~\-ー'’"“”()（）\[\]［］]/g

export function kataToHira(str: string) {
  return str.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
}

/** Normalise Japanese for comparison. Long-vowel mark is kept so カード ≠ かど. */
export function normJa(str: string) {
  return kataToHira(str.normalize('NFKC').replace(/[\s　、。，．,.!?！？・「」『』…〜~()（）]/g, ''))
}

export function normRomaji(str: string) {
  return str
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ō/g, 'ou')
    .replace(PUNCT, '')
}

export function normMeaning(str: string) {
  return str
    .normalize('NFC')
    .toLowerCase()
    .replace(/[।?？!.,，;:'’"“”()（）]/g, '')
    .replace(/^(a|an|the|to)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export const hasLatin = (s: string) => /[a-z]/i.test(s)

export function checkJapanese(input: string, acceptJa: string[], acceptRomaji: string[]) {
  if (!input.trim()) return false
  if (hasLatin(input)) {
    const n = normRomaji(input)
    return acceptRomaji.some((a) => {
      const r = normRomaji(a)
      // allow ou/o and uu/u long-vowel spellings
      return r === n || r.replace(/ou/g, 'o').replace(/uu/g, 'u') === n.replace(/ou/g, 'o').replace(/uu/g, 'u')
    })
  }
  const n = normJa(input)
  return acceptJa.some((a) => normJa(a) === n)
}

/** Split a meaning like "that person, he, she" into accepted parts. */
export function meaningParts(meaning: string, extra: string[] = []) {
  const base = meaning
    .replace(/\(.*?\)/g, '')
    .split(/[,،/;、]/)
    .map(normMeaning)
    .filter(Boolean)
  return [normMeaning(meaning), ...base, ...extra.map(normMeaning)]
}

/** Similarity 0..1 using longest common subsequence. */
export function similarity(a: string, b: string) {
  if (!a.length || !b.length) return 0
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1])
  return (2 * dp[a.length][b.length]) / (a.length + b.length)
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
export const toBnDigits = (s: string | number) => String(s).replace(/\d/g, (d) => BN_DIGITS[+d])
