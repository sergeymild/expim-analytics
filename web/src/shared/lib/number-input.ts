import type {Language} from './language'

const WHOLE: Record<Language, string> = {
  en: '[1-9]\\d{0,2}(?:,\\d{3})+|\\d+',
  ru: '[1-9]\\d{0,2}(?:\\s\\d{3})+|\\d+'
}

const MONEY: Record<Language, RegExp> = {
  en: new RegExp(`^(${WHOLE.en})(?:\\.(\\d{1,2}))?$`),
  ru: new RegExp(`^(${WHOLE.ru})(?:[.,](\\d{1,2}))?$`)
}

const QUANTITY: Record<Language, RegExp> = {
  en: new RegExp(`^(${WHOLE.en})$`),
  ru: new RegExp(`^(${WHOLE.ru})$`)
}

const DECIMAL: Record<Language, string> = {
  en: '.',
  ru: ','
}

const toWhole = (text: string) => Number(text.replace(/\D/g, ''))

const toSafe = (value: number) => Math.min(value, Number.MAX_SAFE_INTEGER)

export const parseRoubles = (text: string, language: Language) => {
  const match = MONEY[language].exec(text.trim())
  if (!match) return null
  const kopecks = Number((match[2] ?? '').padEnd(2, '0'))
  return toSafe(toWhole(match[1]) * 100 + kopecks)
}

export const parseQuantity = (text: string, language: Language) => {
  const match = QUANTITY[language].exec(text.trim())
  return match && (toSafe(toWhole(match[1])) || null)
}

export const toRoublesText = (kopecks: number, language: Language) => {
  const roubles = String(Math.floor(kopecks / 100))
  const rest = kopecks % 100
  if (rest === 0) return roubles
  return `${roubles}${DECIMAL[language]}${String(rest).padStart(2, '0')}`
}
