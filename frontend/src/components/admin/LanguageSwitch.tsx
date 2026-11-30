import { useTranslation } from 'react-i18next'

const OPTIONS = [
  { code: 'sw', name: 'Kiswahili' },
  { code: 'en', name: 'English' },
] as const

/** Admin language: each language is named in itself, so either reader can find theirs. */
export default function LanguageSwitch() {
  const { i18n } = useTranslation()
  const current = i18n.language === 'en' ? 'en' : 'sw'

  function choose(code: 'sw' | 'en') {
    void i18n.changeLanguage(code)
    try { localStorage.setItem('kanisa-lang', code) } catch { /* private mode: still switches */ }
  }

  return (
    <div className="a-switch" role="group">
      {OPTIONS.map(({ code, name }) => (
        <button key={code} type="button" aria-pressed={current === code}
          className={current === code ? 'on' : ''} onClick={() => choose(code)}>
          {name}
        </button>
      ))}
    </div>
  )
}
