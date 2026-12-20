import { useEffect, useState } from 'react'
import Auth from '../auth/Auth.jsx'
import AdminPanel from '../admin/AdminPanel.jsx'
import SiteHeader, { pageForPath, sitePaths } from '../components/SiteHeader.jsx'
import heroPhoto from '../assets/catalog-photo.jpg'
import { cancelBooking, createBooking, getMasterClasses, getMyBookings } from '../api.js'

const loading = { items: null, error: '' }
const requiresLogin = (page) => page === 'bookings' || page === 'admin'
const dateFormat = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function errorMessage(error) {
  return error instanceof TypeError ? 'Не вдалося з’єднатися з API' : error.message
}

function WorkshopInfo({ workshop, heading: Heading = 'h3' }) {
  return (
    <>
      <p className="workshop-card__date">
        <time dateTime={workshop.date}>{dateFormat.format(new Date(workshop.date))}</time>
      </p>
      <Heading className="workshop-card__title">{workshop.title}</Heading>
      {workshop.instructor?.name && (
        <p className="workshop-card__instructor">Майстер: {workshop.instructor.name}</p>
      )}
      {workshop.description && <p className="workshop-card__description">{workshop.description}</p>}
    </>
  )
}

export default function Home({ initialPage = 'catalog' }) {
  const [page, setPage] = useState(requiresLogin(initialPage) ? 'login' : initialPage)
  const [pageAfterLogin, setPageAfterLogin] = useState(requiresLogin(initialPage) ? initialPage : 'catalog')
  const [session, setSession] = useState(null)
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [adminDrafts, setAdminDrafts] = useState({})
  const [catalog, setCatalog] = useState(loading)
  const [bookings, setBookings] = useState(loading)
  const [revision, setRevision] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const token = session?.token
  const isAdmin = Boolean(token && session?.user?.role === 'admin')
  const showBookings = page === 'bookings'

  useEffect(() => {
    const controller = new AbortController()

    getMasterClasses(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setCatalog({ items, error: '' })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setCatalog({ items: null, error: errorMessage(error) })
      })

    return () => controller.abort()
  }, [revision])

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    getMyBookings(token, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setBookings({ items, error: '' })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setBookings({ items: null, error: errorMessage(error) })
      })

    return () => controller.abort()
  }, [token, revision])

  useEffect(() => {
    function restorePage() {
      const nextPage = pageForPath(window.location.pathname.replace(/\/+$/, '') || '/')
      const needsLogin = requiresLogin(nextPage) && !token
      setPageAfterLogin(needsLogin ? nextPage : 'catalog')
      setPage(needsLogin ? 'login' : nextPage)
    }

    window.addEventListener('popstate', restorePage)
    return () => window.removeEventListener('popstate', restorePage)
  }, [token])

  function navigate(nextPage) {
    if (requiresLogin(nextPage) && !token) {
      setPageAfterLogin(nextPage)
      changeScreen('login')
      return
    }

    if (nextPage === 'login' && page !== 'register' && page !== 'login') {
      setPageAfterLogin('catalog')
    }

    changeScreen(nextPage)
  }

  function changeScreen(nextPage, replace = false) {
    const nextPath = sitePaths[nextPage]
    if (window.location.pathname !== nextPath) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', nextPath)
    }
    setPage(nextPage)
    window.scrollTo(0, 0)
  }

  function handleLogin(data) {
    setSession(data)
    setBookings(loading)
    changeScreen(pageAfterLogin, true)
  }

  function handleLogout() {
    setSession(null)
    setAdminDrafts({})
    setBookings(loading)
    setMessage('')
    setActionError('')
    setPageAfterLogin('catalog')
    changeScreen('catalog', true)
  }

  function handleSearch(event) {
    event.preventDefault()
    navigate('catalog')
    window.requestAnimationFrame(() => document.getElementById('catalog')?.scrollIntoView())
  }

  function refreshLists() {
    setCatalog(loading)
    if (token) setBookings(loading)
    setRevision((current) => current + 1)
  }

  async function updateBooking(action) {
    if (isSaving) return

    setIsSaving(true)
    setMessage('')
    setActionError('')

    try {
      const result = await action()
      setMessage(result.message)
    } catch (error) {
      setActionError(errorMessage(error))
    } finally {
      refreshLists()
      setIsSaving(false)
    }
  }

  function book(workshopId) {
    if (!token) {
      setPageAfterLogin('catalog')
      changeScreen('login')
      return
    }

    updateBooking(() => createBooking(workshopId, token))
  }

  const list = showBookings ? bookings : catalog
  const query = search.trim().toLocaleLowerCase('uk-UA')
  const visibleWorkshops = catalog.items?.filter((workshop) => {
    const searchable = [workshop.title, workshop.instructor?.name, workshop.description].join(' ')
    return (!availableOnly || workshop.availablePlaces > 0) && searchable.toLocaleLowerCase('uk-UA').includes(query)
  })

  return (
    <>
      <SiteHeader
        page={page}
        search={{ value: search, onChange: (event) => setSearch(event.target.value) }}
        onSearch={handleSearch}
        onNavigate={navigate}
        isAdmin={isAdmin}
        onLogout={token ? handleLogout : undefined}
        isSaving={isSaving}
      />

      {(page === 'login' || page === 'register') && (
        <Auth
          key={page}
          isRegistering={page === 'register'}
          onModeChange={(isRegistering) => changeScreen(isRegistering ? 'register' : 'login', true)}
          onLogin={handleLogin}
        />
      )}

      {page === 'admin' && (
        isAdmin ? (
          <AdminPanel
            token={token}
            currentUserId={session.user._id}
            catalog={catalog}
            drafts={adminDrafts}
            onReload={refreshLists}
            onSaveDraft={(id, fields) => {
              setAdminDrafts((current) => ({ ...current, [id]: fields }))
            }}
          />
        ) : (
          <main className="container py-4">
            <p className="alert alert-warning" role="status">Ця сторінка доступна лише адміністраторам.</p>
          </main>
        )
      )}

      {(page === 'catalog' || showBookings) && (
        <main className="browse-page">
          {!showBookings && (
            <section className="site-shell studio-hero" aria-labelledby="studio-title">
              <div className="studio-hero__content">
                <h1 id="studio-title">Знайди свій<br />майстер‑клас</h1>
                <p>Обери заняття, перевір дату й запишись у майстерню.</p>
                <a className="studio-button studio-button--primary" href="#catalog">
                  Переглянути заняття <span aria-hidden="true">↓</span>
                </a>
              </div>
              <div className="studio-hero__photo">
                <img
                  className="studio-hero__image"
                  src={heroPhoto}
                  alt="Учасники майстер-класу працюють із глиною за спільним столом"
                  width="1280"
                  height="854"
                  fetchPriority="high"
                />
              </div>
            </section>
          )}

          <section id="catalog" className="site-shell studio-catalog" aria-labelledby="catalog-title">
            <div className="studio-catalog__heading">
              {showBookings ? (
                <h1 id="catalog-title">Мої записи</h1>
              ) : (
                <>
                  <h2 id="catalog-title">Найближчі майстер-класи</h2>
                  <label className="catalog-filter">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={availableOnly}
                      onChange={(event) => setAvailableOnly(event.target.checked)}
                    />
                    Є вільні місця
                  </label>
                </>
              )}
            </div>

            {message && <p className="alert alert-success" role="status">{message}</p>}
            {actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}

            {(list.error || (!showBookings && bookings.error)) && (
              <div className="alert alert-danger" role="alert">
                <p className="mb-2">{list.error || bookings.error}</p>
                <button type="button" className="btn btn-outline-danger" onClick={refreshLists}>
                  Спробувати ще раз
                </button>
              </div>
            )}
            {!list.items && !list.error && <p className="studio-empty" role="status">Завантажуємо…</p>}
            {list.items?.length === 0 && (
              <p className="studio-empty">
                {showBookings ? 'У вас ще немає записів.' : 'Поки немає майстер-класів.'}
              </p>
            )}
            {!showBookings && catalog.items?.length > 0 && visibleWorkshops.length === 0 && (
              <p className="studio-empty" role="status">
                За цими умовами занять не знайдено.
              </p>
            )}

            <div className="workshop-grid">
              {showBookings ? bookings.items?.map((booking) => (
                <article key={booking._id} className="workshop-card">
                  {booking.masterClass ? (
                    <WorkshopInfo workshop={booking.masterClass} heading="h2" />
                  ) : (
                    <h2 className="workshop-card__title">Майстер-клас недоступний</h2>
                  )}
                  <div className="workshop-card__footer">
                    <button
                      type="button"
                      className="studio-button studio-button--outline"
                      disabled={isSaving}
                      onClick={() => updateBooking(() => cancelBooking(booking._id, token))}
                    >
                      Скасувати запис
                    </button>
                  </div>
                </article>
              )) : visibleWorkshops?.map((workshop) => {
                const isBooked = bookings.items?.some((booking) => booking.masterClass?._id === workshop._id)
                const isFull = workshop.availablePlaces <= 0
                const label = isBooked ? 'Ви записані' : isFull ? 'Місць немає' : 'Записатися'

                return (
                  <article key={workshop._id} className="workshop-card">
                    <WorkshopInfo workshop={workshop} />
                    <div className="workshop-card__footer">
                      <p className="workshop-card__places">
                        Вільних місць: <strong>{workshop.availablePlaces} із {workshop.totalPlaces}</strong>
                      </p>
                      <button
                        type="button"
                        className="studio-button studio-button--primary"
                        disabled={isSaving || isFull || isBooked || Boolean(token && !bookings.items)}
                        onClick={() => book(workshop._id)}
                      >
                        {label}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        </main>
      )}
    </>
  )
}
