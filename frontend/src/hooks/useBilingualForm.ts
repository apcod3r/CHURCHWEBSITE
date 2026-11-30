import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../services/api'
import { canPublish, isBlank, otherLang } from '../lib/bilingual'
import type { Lang, PairSpec } from '../lib/bilingual'
import { friendlyErrorKey } from '../lib/friendlyError'

type Translate = (text: string, from: Lang, to: Lang, format: 'text' | 'html') => Promise<string>

const defaultTranslate: Translate = async (text, from, to, format) => {
  const { data } = await api.post<{ translated: string }>('/translate/', { text, source: from, target: to, format })
  return data.translated
}

/**
 * Form state for content written in one language and filled in for the other.
 * - writeLang starts as the screen language.
 * - fillOther(pair) translates the written side into the other side, but never over text a
 *   person typed there (only over a blank side or its own earlier translation).
 * - Changing any paired field clears the "I have checked the other language" tick.
 */
export function useBilingualForm<T extends Record<string, unknown>>(
  initial: T,
  pairs: PairSpec[],
  opts?: { translate?: Translate },
) {
  const { i18n } = useTranslation()
  const translate = opts?.translate ?? defaultTranslate
  const [values, setValues] = useState<T>(initial)
  const [writeLang, setWriteLang] = useState<Lang>(i18n.language === 'en' ? 'en' : 'sw')
  const [checked, setChecked] = useState(false)
  const [translating, setTranslating] = useState<Set<string>>(new Set())
  const [translateError, setTranslateError] = useState<string | null>(null)
  const autoFilled = useRef<Record<string, string>>({})
  const valuesRef = useRef(values)
  useEffect(() => { valuesRef.current = values }, [values])

  const pairFields = useMemo(() => new Set(pairs.flatMap((p) => [`${p.name}_sw`, `${p.name}_en`])), [pairs])

  const set = useCallback((name: keyof T | string, value: unknown) => {
    setValues((v) => {
      const next = { ...v, [name]: value }
      valuesRef.current = next
      return next
    })
    if (pairFields.has(String(name))) setChecked(false)
  }, [pairFields])

  const fillOther = useCallback(async (pairName: string) => {
    const spec = pairs.find((p) => p.name === pairName)
    if (!spec) return
    const from = writeLang
    const to = otherLang(from)
    const source = valuesRef.current[`${pairName}_${from}`]
    const targetKey = `${pairName}_${to}`
    const target = valuesRef.current[targetKey]
    if (isBlank(source)) return
    const mayOverwrite = isBlank(target) || target === autoFilled.current[targetKey]
    if (!mayOverwrite) return
    setTranslateError(null)
    setTranslating((s) => new Set(s).add(pairName))
    try {
      const text = await translate(String(source), from, to, spec.kind === 'rich' ? 'html' : 'text')
      autoFilled.current[targetKey] = text
      set(targetKey as keyof T, text)
    } catch (err) {
      setTranslateError(friendlyErrorKey(err))
    } finally {
      setTranslating((s) => { const n = new Set(s); n.delete(pairName); return n })
    }
  }, [pairs, writeLang, translate, set])

  const publishState = useMemo(() => canPublish(values, pairs, checked), [values, pairs, checked])

  return { values, set, writeLang, setWriteLang, checked, setChecked, translating, translateError, fillOther, publishState }
}
