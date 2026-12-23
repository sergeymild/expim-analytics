import type {Language} from './language'

const LOCALES: Record<Language, string> = {
  en: 'en-US',
  ru: 'ru-RU'
}

const WHOLE_FROM = 100_000_00

const withMinus = (text: string) => text.replace('-', '\u2212')

class Format {
  whole: Intl.NumberFormat
  exact: Intl.NumberFormat
  percent: Intl.NumberFormat
  compact: Intl.NumberFormat
  month: Intl.DateTimeFormat
  full: Intl.DateTimeFormat
  short: Intl.DateTimeFormat

  constructor(language: Language) {
    const locale = LOCALES[language]
    this.whole = new Intl.NumberFormat(locale, {
      maximumFractionDigits: 0,
      signDisplay: 'negative'
    })
    this.exact = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
    this.percent = new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    })
    this.compact = new Intl.NumberFormat(locale, {
      notation: 'compact',
      maximumFractionDigits: 1
    })
    this.month = new Intl.DateTimeFormat(locale, {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC'
    })
    this.full = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC'
    })
    this.short = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC'
    })
  }

  formatMoney = (kopecks: number) => {
    const number = kopecks % 100 === 0 ? this.whole : this.exact
    return `${withMinus(number.format(kopecks / 100 || 0))}\u00a0₽`
  }

  formatMoneyShort = (kopecks: number) =>
    Math.abs(kopecks) < WHOLE_FROM
      ? this.formatMoney(kopecks)
      : this.formatRoubles(kopecks)

  formatRoubles = (kopecks: number) =>
    `${withMinus(this.whole.format(kopecks / 100))}\u00a0₽`

  moneyColumn = (amounts: number[]) => {
    const whole = amounts.some((amount) => Math.abs(amount) >= WHOLE_FROM)
    return {
      format: whole ? this.formatRoubles : this.formatMoney,
      isLoss: (kopecks: number) => kopecks < (whole ? -49 : 0)
    }
  }

  formatMoneyCompact = (kopecks: number) =>
    `${withMinus(this.compact.format(kopecks / 100 || 0))}\u00a0₽`

  formatPercent = (share: number | null) =>
    share === null ? '—' : withMinus(this.percent.format(share))

  formatDate = (date: string) => this.toYear(this.full, date)

  formatMonth = (date: string) => this.toYear(this.month, date)

  toYear = (format: Intl.DateTimeFormat, date: string) => {
    const parts = format.formatToParts(new Date(date))
    const year = parts.findIndex((part) => part.type === 'year')
    return parts
      .slice(0, year + 1)
      .map((part) => part.value)
      .join('')
  }

  formatDay = (date: string) => this.short.format(new Date(date))
}

export type MoneyColumn = ReturnType<Format['moneyColumn']>

export const FORMATS: Record<Language, Format> = {
  en: new Format('en'),
  ru: new Format('ru')
}
