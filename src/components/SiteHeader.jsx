export const sitePaths = {
  catalog: '/',
  bookings: '/my-bookings',
  login: '/login',
  register: '/register',
  admin: '/admin',
}

export function pageForPath(path) {
  return Object.keys(sitePaths).find((key) => sitePaths[key] === path) ?? 'catalog'
}

export default function SiteHeader({ page, search, onSearch, onNavigate, isAdmin, onLogout, isSaving }) {
  function follow(event, nextPage) {
    if (!onNavigate || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    onNavigate(nextPage)
  }

  return (
    <header className="site-header">
      <div className="site-shell site-header__row">
        <a className="site-wordmark" href="/" onClick={(event) => follow(event, 'catalog')}>
          Майстерня
        </a>

        <form className="header-search" role="search" action="/#catalog" onSubmit={onSearch}>
          <label className="visually-hidden" htmlFor="catalog-search">Знайти майстер-клас</label>
          <input
            id="catalog-search"
            type="search"
            name="q"
            placeholder="Назва заняття або майстра"
            value={search?.value}
            onChange={search?.onChange}
          />
          <button className="btn btn-primary" type="submit">Знайти</button>
        </form>

        <nav className="site-nav" aria-label="Головне меню">
          <a href="/" aria-current={page === 'catalog' ? 'page' : undefined} onClick={(event) => follow(event, 'catalog')}>
            Каталог
          </a>
          <a href="/my-bookings" aria-current={page === 'bookings' ? 'page' : undefined} onClick={(event) => follow(event, 'bookings')}>
            Мої записи
          </a>
          {isAdmin && (
            <a href="/admin" aria-current={page === 'admin' ? 'page' : undefined} onClick={(event) => follow(event, 'admin')}>
              Адмінпанель
            </a>
          )}
          {onLogout ? (
            <button type="button" className="btn btn-outline-primary" disabled={isSaving} onClick={onLogout}>
              Вийти
            </button>
          ) : (
            <a className="btn btn-outline-primary" href="/login" onClick={(event) => follow(event, 'login')}>
              Увійти
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}
