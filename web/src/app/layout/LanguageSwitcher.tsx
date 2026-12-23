import {useLocale} from '@/shared/i18n'
import {LANGUAGES} from '@/shared/lib/language'
import styles from './LanguageSwitcher.module.css'

export const LanguageSwitcher: React.FC = () => {
  const {t, language, selectLanguage} = useLocale()

  return (
    <div
      className={styles.switcher}
      role="group"
      aria-label={t('language.label')}
    >
      {LANGUAGES.map((item) => (
        <button
          key={item}
          type="button"
          className={styles.language}
          aria-label={t(`language.${item}`)}
          aria-pressed={item === language}
          data-testid={`layout.language-${item}`}
          onClick={() => selectLanguage(item)}
        >
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
