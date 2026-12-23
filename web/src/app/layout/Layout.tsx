import {NavLink, Outlet, useSearchParams} from 'react-router'
import {useLocale} from '@/shared/i18n'
import {LanguageSwitcher} from './LanguageSwitcher'
import styles from './Layout.module.css'

const PAGES = [
  {id: 'overview', path: '/'},
  {id: 'operations', path: '/operations'}
] as const

export const Layout: React.FC = () => {
  const {t} = useLocale()
  const [params] = useSearchParams()
  const search = new URLSearchParams(params)
  search.delete('tab')

  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <span className={styles.brand}>EXPIM</span>
          <nav className={styles.nav} aria-label={t('nav.label')}>
            {PAGES.map((page) => (
              <NavLink
                key={page.id}
                end
                to={{pathname: page.path, search: search.toString()}}
                className={styles.link}
                data-testid={`nav.${page.id}`}
              >
                {t(`nav.${page.id}`)}
              </NavLink>
            ))}
          </nav>
          <LanguageSwitcher />
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  )
}
