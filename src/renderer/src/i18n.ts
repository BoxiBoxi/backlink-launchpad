// Interface language (English or Vietnamese). Strings are written in English in the code and wrapped in t();
// the English text is the key, so anything without a translation simply shows in English.
// Only the app's own interface is translated: messages that come from the main process, sites and the AI stay as they are.
import { useEffect, useState } from 'react'
import { VI as CORE_VI } from './locales/vi'
import { pro } from './pro'

const VI: Record<string, string> = { ...CORE_VI, ...(pro?.vi ?? {}) }

export type UiLanguage = 'en' | 'vi'
const KEY = 'uiLanguage'

let current: UiLanguage = localStorage.getItem(KEY) === 'vi' ? 'vi' : 'en'
const listeners = new Set<() => void>()
document.documentElement.lang = current

/** Translate an English UI string. {name} placeholders are filled from vars. */
export function t(en: string, vars?: Record<string, string | number>): string {
  let s = current === 'vi' ? (VI[en] ?? en) : en
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
  return s
}

/** Pick the English or Vietnamese form by a count: tn(n, '{n} site', '{n} sites'). Vietnamese has no plural. */
export function tn(n: number, one: string, many: string, vars?: Record<string, string | number>): string {
  return t(n === 1 ? one : many, { n, ...vars })
}

export const uiLanguage = () => current

export function setUiLanguage(lang: UiLanguage) {
  if (lang === current) return
  current = lang
  localStorage.setItem(KEY, lang)
  document.documentElement.lang = lang
  listeners.forEach((fn) => fn())
}

/** Re-renders the caller (the app shell, so every page) when the language changes. */
export function useUiLanguage(): UiLanguage {
  const [lang, setLang] = useState(current)
  useEffect(() => {
    const fn = () => setLang(current)
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }, [])
  return lang
}
