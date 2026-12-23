import { useEffect } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { StoreProvider, useSettings } from './state/store'
import { useRoute } from './components/router'
import { Shell } from './components/Shell'
import Dashboard from './pages/Dashboard'
import Path from './pages/Path'
import LessonPage from './pages/Lesson'
import VocabStudio from './pages/VocabStudio'
import Review from './pages/Review'
import KanaStudio from './pages/KanaStudio'
import Games from './pages/Games'
import KanjiStudio from './pages/KanjiStudio'
import { getLesson } from './courses'
import Settings from './pages/Settings'
import { Daru } from './components/Fun'
import { Link } from './components/router'

function Routes() {
  const { segs, query } = useRoute()
  const { uiLang, theme } = useSettings()
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#141a21' : '#ffffff')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    document.documentElement.lang = uiLang
  }, [uiLang])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [segs[0], segs[1]])

  const [a, b, c] = segs
  let page
  switch (a ?? '') {
    case '':
      page = <Dashboard />
      break
    case 'path':
      page = <Path focus={b ? Number(b) : undefined} />
      break
    case 'lesson':
      page = getLesson(Number(b)) ? <LessonPage key={b} n={Number(b)} tab={c} /> : <NotFound />
      break
    case 'vocab':
      page = <VocabStudio query={query} />
      break
    case 'review':
      page = <Review />
      break
    case 'kana':
      page = <KanaStudio />
      break
    case 'games':
      page = <Games game={b} />
      break
    case 'kanji':
      page = <KanjiStudio />
      break
    case 'settings':
      page = <Settings />
      break
    default:
      page = <NotFound />
  }
  return (
    <Shell route={segs}>
      <AnimatePresence mode="wait">
        <motion.div key={a ?? 'home'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
          {page}
        </motion.div>
      </AnimatePresence>
    </Shell>
  )
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <Daru size={150} className="mx-auto mb-4" />
      <p lang="ja" className="font-display text-5xl text-shu">迷子</p>
      <p className="mt-4 text-ink-2">This page does not exist in the demo. Lessons 1–5 are built so far.</p>
      <Link to="/" className="btn btn-primary mt-6">Back to Today</Link>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <MotionConfig reducedMotion="user">
        <Routes />
      </MotionConfig>
    </StoreProvider>
  )
}
