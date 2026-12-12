import { useEffect, useState } from 'react'
import { reading } from './text'
import { audioKey, enSpoken, jaSpoken } from './audioKey'
import manifest from '../data/audio.json'

// Pre-generated audio files (public/audio). They play on every device; the
// browser's own voice is only a fallback for texts without a file.
const files = { ja: new Set<string>(manifest.ja), en: new Set<string>(manifest.en) }
let current: HTMLAudioElement | null = null

function stopAll() {
  if (current) { current.pause(); current.onended = current.onerror = null; current = null }
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
}

/** Plays a file if one exists; returns false so the caller can fall back to TTS. */
function playFile(kind: 'ja' | 'en', text: string, rate: number, onEnd?: () => void, fallback?: () => void) {
  const key = audioKey(text)
  if (!files[kind].has(key)) return false
  stopAll()
  const a = new Audio(`${import.meta.env.BASE_URL}audio/${kind}/${key}.mp3`)
  a.playbackRate = Math.min(1.6, Math.max(0.5, rate))
  a.preservesPitch = true
  a.onended = () => { if (current === a) current = null; onEnd?.() }
  a.onerror = () => { if (current === a) current = null; if (fallback) fallback(); else onEnd?.() }
  current = a
  a.play().catch(() => a.onerror?.(new Event('error')))
  return true
}

export const hasJaAudio = (markup: string) => files.ja.has(audioKey(jaSpoken(reading(markup))))
export const hasEnAudio = (text: string) => files.en.has(audioKey(enSpoken(text)))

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
  const text = jaSpoken(reading(markup))
  // Files are recorded at natural speed; the 0.9 default setting maps to 1×.
  if (playFile('ja', text, rate / 0.9, onEnd, () => speakJaTts(text, rate, onEnd))) return
  speakJaTts(text, rate, onEnd)
}

function speakJaTts(text: string, rate: number, onEnd?: () => void) {
  if (typeof speechSynthesis === 'undefined') { onEnd?.(); return }
  if (!jaVoice) pickVoice()
  stopAll()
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
  if (prefix === 'en') {
    const t = enSpoken(text)
    if (playFile('en', t, 1, onEnd, () => speakInTts(t, prefix, rate, onEnd))) return
  }
  speakInTts(text, prefix, rate, onEnd)
}

function speakInTts(text: string, prefix: 'en' | 'bn', rate: number, onEnd?: () => void) {
  if (typeof speechSynthesis === 'undefined') { onEnd?.(); return }
  stopAll()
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
