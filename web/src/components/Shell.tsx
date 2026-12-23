import { useEffect, useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Gamepad2, Languages, Layers, Menu, Moon, PenLine, RotateCcw, Route, Settings2, Sun, Sunrise, X } from 'lucide-react'
import { currentLesson } from '../courses'
import { lessonSections } from '../lib/progress'
import { Link } from './router'
import { useStore } from '../state/store'
import { langLabel, useT, type UIKey } from '../i18n/ui'
import type { Lang } from '../courses/types'
import { isDue } from '../lib/srs'

const items: { to: string; key: UIKey; icon: typeof Sunrise; match: string; color: string }[] = [
  { to: '/', key: 'nav_home', icon: Sunrise, match: '', color: '#ffa53d' },
  { to: '/path', key: 'nav_path', icon: Route, match: 'path', color: '#4ba908' },
  { to: '/lesson/1', key: 'nav_lesson', icon: BookOpen, match: 'lesson', color: '#8857df' },
  { to: '/vocab', key: 'nav_vocab', icon: Layers, match: 'vocab', color: '#1595d3' },
  { to: '/review', key: 'nav_review', icon: RotateCcw, match: 'review', color: '#dc537a' },
  { to: '/kana', key: 'nav_kana', icon: PenLine, match: 'kana', color: '#d67805' },
  { to: '/kanji', key: 'nav_kanji', icon: Languages, match: 'kanji', color: '#f0475c' },
  { to: '/games', key: 'nav_games', icon: Gamepad2, match: 'games', color: '#d5a300' },
  { to: '/settings', key: 'nav_settings', icon: Settings2, match: 'settings', color: '#7d8697' },
]

const quick: { match: string; label: UIKey }[] = [
  { match: '', label: 'nav_home' },
  { match: 'path', label: 'short_path' },
  { match: 'vocab', label: 'tab_vocab' },
  { match: 'review', label: 'short_review' },
]
const quickCls = 'flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-1 py-1 text-[0.72rem] font-extrabold'

export function LangSwitch({ compact = false }: { compact?: boolean }) {
  const { state, setSetting } = useStore()
  const { t } = useT()
  const pill = useId() // Settings and the sidebar can both show this switch
  return (
    <div role="radiogroup" aria-label={t('interface')} className="flex w-fit seg p-0.5">
      {(['en', 'bn', 'ja'] as Lang[]).map((l) => {
        const active = state.settings.uiLang === l
        return (
          <button
            key={l}
            role="radio"
            aria-checked={active}
            lang={l}
            onClick={() => setSetting('uiLang', l)}
            className={`relative rounded-full ${compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-[0.82rem]'} transition-colors ${active ? 'text-ai' : 'text-ink-2 hover:text-ink'}`}
          >
            {active && <motion.span layoutId={pill} className="absolute inset-0 seg-on" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative">{l === 'en' ? 'EN' : compact ? (l === 'bn' ? 'বাং' : '日本') : langLabel[l]}</span>
          </button>
        )
      })}
    </div>
  )
}

export function ThemeToggle() {
  const { state, setSetting } = useStore()
  const { t } = useT()
  const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  const isDark = state.settings.theme === 'dark' || (state.settings.theme === 'system' && dark)
  return (
    <button
      onClick={() => setSetting('theme', isDark ? 'light' : 'dark')}
      className="btn btn-ghost !p-2.5"
      aria-label={isDark ? t('themeLight') : t('themeDark')}
      title={isDark ? t('themeLight') : t('themeDark')}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}

function Brand() {
  const { t } = useT()
  return (
    <Link to="/" className="flex items-center gap-3 group">
      <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#e8384f] text-white shadow-[0_4px_0_#b3203a] transition-transform group-hover:-rotate-3">
        <span lang="bn" className="font-bn text-[1.45rem] !font-bold leading-none">ভা</span>
      </span>
      <span className="leading-tight">
        <span className="block whitespace-nowrap font-serif text-[1.4rem] text-ink">{t("appName")}</span>
        <span className="hidden sm:block text-[0.72rem] text-ink-3 lg:block">{t("course")}</span>
      </span>
    </Link>
  )
}

function NavList({ route, onNavigate }: { route: string[]; onNavigate?: () => void }) {
  const { t } = useT()
  const { state } = useStore()
  const due = Object.values(state.srs).filter(isDue).length
  const cur = currentLesson((l) => { const x = lessonSections(state, l); return x.done === x.total }).number
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {items.map(({ to: base, key, icon: Icon, match, color }) => {
        const to = key === 'nav_lesson' ? `/lesson/${cur}` : base
        const active = (route[0] ?? '') === match
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`relative flex items-center gap-3.5 rounded-[14px] px-3 py-2.5 text-[1rem] font-extrabold transition-colors ${active ? 'text-ai' : 'text-ink-3 hover:text-ink hover:bg-paper-2'}`}
          >
            {active && <motion.span layoutId="nav-tick" className="absolute inset-0 seg-on !rounded-[14px]" />}
            <Icon size={24} strokeWidth={2.5} className="relative shrink-0" style={{ color }} aria-hidden />
            <span className="relative flex-1">{t(key)}</span>
            {key === 'nav_review' && due > 0 && (
              <span className="relative rounded-full bg-[#cf2f4a] px-2 py-0.5 text-[0.75rem] font-extrabold text-white">{due}</span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

export function Shell({ route, children }: { route: string[]; children: ReactNode }) {
  const { t } = useT()
  const { storageError } = useStore()
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false) }, [route.join('/')])

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 btn btn-primary">Skip to content</a>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex sticky top-0 h-dvh flex-col gap-7 overflow-y-auto overflow-x-hidden border-r-2 border-line bg-paper px-4 py-6">
        <Brand />
        <NavList route={route} />
        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-2"><LangSwitch /><ThemeToggle /></div>
          <p className="text-[0.75rem] leading-relaxed text-ink-3">
            <span className="mr-1.5 rounded bg-kin-soft px-1.5 py-0.5 font-bold text-kin">{t('demo')}</span>
            {t('appTag')}
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center h-16 justify-between gap-3 border-b-2 border-line bg-paper px-4">
        <Brand />
        <div className="flex items-center gap-2">
          <LangSwitch compact />
          <ThemeToggle />
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={t('menu')}
              className="fixed inset-y-0 left-0 z-50 overflow-y-auto flex w-[82%] max-w-xs flex-col gap-6 bg-paper px-5 py-5 shadow-lift lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 40 }}
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button onClick={() => setOpen(false)} className="btn btn-ghost !p-2" aria-label={t('close')}>
                  <X size={18} />
                </button>
              </div>
              <NavList route={route} onNavigate={() => setOpen(false)} />
              <p className="mt-auto text-xs text-ink-3">{t('appTag')}</p>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main id="main" className="min-w-0 pb-24 lg:pb-0">
        {storageError && <div role="alert" className="border-b border-shu/30 bg-shu-soft px-6 py-2 text-sm text-shu-deep">{storageError}</div>}
        {children}
      </main>

      {/* Mobile bottom bar: the four most used places, plus the full menu */}
      <nav aria-label={t('menu')} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 gap-1 border-t-2 border-line bg-paper px-2 pt-1.5 pb-[calc(0.4rem+env(safe-area-inset-bottom))] lg:hidden">
        {quick.map(({ match, label }) => {
          const { to, icon: Icon, color } = items.find((x) => x.match === match)!
          const active = (route[0] ?? '') === match
          return (
            <Link key={match} to={to} aria-current={active ? 'page' : undefined} className={`${quickCls} ${active ? 'seg-on text-ai' : 'text-ink-3'}`}>
              <Icon size={24} strokeWidth={2.5} style={{ color }} aria-hidden />
              <span className="max-w-full truncate">{t(label)}</span>
            </Link>
          )
        })}
        <button onClick={() => setOpen(true)} aria-expanded={open} className={`${quickCls} text-ink-3`}>
          <Menu size={24} strokeWidth={2.5} aria-hidden />
          <span className="max-w-full truncate">{t('menu')}</span>
        </button>
      </nav>
    </div>
  )
}

export function PageHeader({ eyebrow, title, titleJa, children }: { eyebrow?: ReactNode; title: ReactNode; titleJa?: string; children?: ReactNode }) {
  return (
    <header className="mb-8 md:mb-10">
      {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {titleJa && <div lang="ja" className="font-display text-shu text-lg mb-1">{titleJa}</div>}
          <h1 className="font-serif text-[2rem] md:text-[2.5rem] leading-[1.15] text-ink">{title}</h1>
        </div>
        {children}
      </div>
    </header>
  )
}

export function Bar({ value, tone = 'ink', className = '' }: { value: number; tone?: 'ink' | 'shu' | 'matcha'; className?: string }) {
  const color = tone === 'shu' ? '[--c:var(--color-coral)]' : ''
  return (
    <div className={`h-4 w-full overflow-hidden rounded-full bg-line ${className}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}>
      <motion.div className={`fill h-full ${color}`} initial={{ width: 0 }} animate={{ width: `${Math.min(100, value * 100)}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  )
}
