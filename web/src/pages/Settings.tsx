import { Download, Trash2 } from 'lucide-react'
import { firstLesson as lesson01 } from '../courses'
import { useStore, type Settings as S } from '../state/store'
import { langLabel, useT, type UIKey } from '../i18n/ui'
import { LangSwitch, PageHeader } from '../components/Shell'
import { Sentence } from '../components/Ja'

function Toggle({ k, label, hint }: { k: keyof S; label: UIKey; hint?: UIKey }) {
  const { state, setSetting } = useStore()
  const { t } = useT()
  const on = state.settings[k] as boolean
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span>
        <span className="text-ink">{t(label)}</span>
        {hint && <span className="block text-xs text-ink-3">{t(hint)}</span>}
      </span>
      <button
        role="switch"
        aria-checked={on}
        onClick={() => setSetting(k, !on as never)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-go-e' : 'bg-edge'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  )
}

export default function Settings() {
  const { state, setSetting, reset } = useStore()
  const { t, num } = useT()
  const ex = lesson01.grammar[4].compare

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'bhasha-progress.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 md:px-10 md:py-12">
      <PageHeader title={t('nav_settings')} titleJa="設定" />
      <p className="-mt-4 mb-8 text-ink-2">{t('settingsIntro')}</p>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="sheet p-6">
          <h2 className="eyebrow mb-3">{t('interface')}</h2>
          <LangSwitch />
          <h2 className="eyebrow mt-7 mb-3">{t('explainIn')}</h2>
          <div className="flex flex-wrap gap-2">
            {(['en', 'bn', 'both'] as const).map((v) => (
              <button key={v} className="chip" aria-pressed={state.settings.explain === v} onClick={() => setSetting('explain', v)}>
                {v === 'both' ? t('both') : langLabel[v]}
              </button>
            ))}
          </div>
          <h2 className="eyebrow mt-7 mb-3">{t('theme')}</h2>
          <div className="flex flex-wrap gap-2">
            {(['system', 'light', 'dark'] as const).map((v) => (
              <button key={v} className="chip" aria-pressed={state.settings.theme === v} onClick={() => setSetting('theme', v)}>
                {t(v === 'system' ? 'themeSystem' : v === 'light' ? 'themeLight' : 'themeDark')}
              </button>
            ))}
          </div>
          <h2 className="eyebrow mt-7 mb-2">{t('speechRate')}</h2>
          <div className="flex items-center gap-3">
            <input type="range" min={0.5} max={1.2} step={0.1} value={state.settings.rate} onChange={(e) => setSetting('rate', +e.target.value)} className="flex-1 accent-sky-e" aria-label={t('speechRate')} />
            <span className="w-10 text-right tabular-nums text-ink-2">{num(state.settings.rate.toFixed(1))}×</span>
          </div>
        </section>

        <section className="sheet p-6">
          <h2 className="eyebrow mb-1">{t('display')}</h2>
          <div className="divide-y divide-line-2">
            <Toggle k="showEn" label="english" />
            <Toggle k="showBn" label="bangla" />
            <Toggle k="showPron" label="pron" hint="pronHint" />
            <Toggle k="showRomaji" label="romaji" />
            <Toggle k="showKanji" label="kanji" hint="kanjiOffHint" />
            <Toggle k="showFurigana" label="furigana" />
          </div>
        </section>

        <section className="sheet p-6 md:col-span-2">
          <h2 className="eyebrow mb-3">{t('sample')}</h2>
          <Sentence s={{ ja: ex.ja, en: ex.en, bn: ex.bn, romaji: 'Midori Daigaku no gakusei desu.' }} size="lg" />
        </section>

        <section className="sheet p-6 md:col-span-2">
          <h2 className="eyebrow mb-2">{t('data')}</h2>
          <p className="text-sm text-ink-2">{t('dataNote')}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn btn-ghost" onClick={exportData}><Download size={15} /> {t('export')}</button>
            <button className="btn btn-ghost !text-shu" onClick={() => window.confirm(t('resetConfirm')) && reset()}><Trash2 size={15} /> {t('reset')}</button>
          </div>
        </section>
      </div>
    </div>
  )
}
