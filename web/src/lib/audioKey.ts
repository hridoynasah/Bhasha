// Shared by the app and scripts/collect-audio.ts: one file name per spoken text.
export function audioKey(text: string): string {
  let h = 0x811c9dc5
  for (const ch of text.normalize('NFC')) {
    h ^= ch.codePointAt(0)!
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(36)
}

/** The exact Japanese text that is spoken for a piece of ruby markup. */
export const jaSpoken = (kana: string) => kana.replace(/[〜~]/g, '').trim()
/** The exact English text spoken for a meaning ("(polite)" notes are skipped). */
export const enSpoken = (en: string) => en.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim()
