import {useTranslation} from 'react-i18next'
import {FORMATS} from '@/shared/lib/format'
import type {Language} from '@/shared/lib/language'

export const useLocale = () => {
  const {t, i18n} = useTranslation()
  const language = i18n.language as Language
  const {
    formatMoney,
    formatMoneyShort,
    moneyColumn,
    formatMoneyCompact,
    formatPercent,
    formatDate,
    formatDay,
    formatMonth
  } = FORMATS[language]

  return {
    t,
    language,
    selectLanguage: (next: Language) => i18n.changeLanguage(next),
    formatMoney,
    formatMoneyShort,
    moneyColumn,
    formatMoneyCompact,
    formatPercent,
    formatDate,
    formatDay,
    formatMonth,
    formatUnits: (count: number) => t('units', {count})
  }
}

export type Locale = ReturnType<typeof useLocale>
