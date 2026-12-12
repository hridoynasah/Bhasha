import { useEffect, useState } from 'react'
import { reading } from './text'

let jaVoice: SpeechSynthesisVoice | null = null

function pickVoice() {
  if (typeof speechSynthesis === 'undefined') return null
  const voices = speechSynthesis.getVoices()
  jaVoice =
    voices.find((v) => v.lang === 'ja-JP' && /google|natural|online/i.test(v.name)) ??
    voices.find((v) => v.lang === 'ja-JP') ??
    voices.find((v) => v.lang.startsWith('ja')) ??
    null
  return jaVoice
}

/** 'loading' until the browser reports its voice list. */
export function useJaVoice(): 'loading' | 'ok' | 'none' {
  const [state, setState] = useState<'loading' | 'ok' | 'none'>(() =>
    typeof speechSynthesis === 'undefined' ? 'none' : pickVoice() ? 'ok' : 'loading',
  )
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return
    const update = () => setState(pickVoice() ? 'ok' : 'none')
    speechSynthesis.addEventListener('voiceschanged', update)
    const t = setTimeout(update, 1500)
    return () => {
      speechSynthesis.removeEventListener('voiceschanged', update)
      clearTimeout(t)
    }
  }, [])
  return state
}

/** Speak Japanese. Pass ruby markup or kana; the kana reading is spoken so particles sound right. */
export function speak(markup: string, rate = 0.9, onEnd?: () => void) {
  if (typeof speechSynthesis === 'undefined') return
  if (!jaVoice) pickVoice()
  speechSynthesis.cancel()
  const text = reading(markup).replace(/[〜~]/g, '')
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ja-JP'
  if (jaVoice) u.voice = jaVoice
  u.rate = rate
  if (onEnd) {
    u.onend = onEnd
    u.onerror = onEnd
  }
  speechSynthesis.speak(u)
}

// --- Speech recognition (Chrome / Edge expose it as webkitSpeechRecognition) ---
type Rec = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  start(): void
  stop(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

export function getRecognizer(): Rec | null {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition
  if (!C) return null
  const r = new C()
  r.lang = 'ja-JP'
  r.interimResults = false
  r.maxAlternatives = 3
  return r
}

export const recognitionSupported = () =>
  typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)

// --- English and Bangla voices, for speaking meanings and pronunciation guides ---
const pickFor = (prefix: 'en' | 'bn') => {
  if (typeof speechSynthesis === 'undefined') return null
  const vs = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(prefix))
  return vs.find((v) => /natural|online|google/i.test(v.name)) ?? vs[0] ?? null
}

export function useVoiceFor(prefix: 'en' | 'bn'): 'loading' | 'ok' | 'none' {
  const [state, setState] = useState<'loading' | 'ok' | 'none'>(() =>
    typeof speechSynthesis === 'undefined' ? 'none' : pickFor(prefix) ? 'ok' : 'loading',
  )
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return
    const update = () => setState(pickFor(prefix) ? 'ok' : 'none')
    speechSynthesis.addEventListener('voiceschanged', update)
    const t = setTimeout(update, 1500)
    return () => {
      speechSynthesis.removeEventListener('voiceschanged', update)
      clearTimeout(t)
    }
  }, [prefix])
  return state
}

export function speakIn(text: string, prefix: 'en' | 'bn', rate = 0.95, onEnd?: () => void) {
  if (typeof speechSynthesis === 'undefined') return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = prefix === 'bn' ? 'bn-BD' : 'en-US'
  const v = pickFor(prefix)
  if (v) u.voice = v
  u.rate = rate
  if (onEnd) {
    u.onend = onEnd
    u.onerror = onEnd
  }
  speechSynthesis.speak(u)
}
