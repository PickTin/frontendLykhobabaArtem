import { useEffect, useState } from 'react'
import Auth from '../auth/Auth.jsx'
import AdminPanel from '../admin/AdminPanel.jsx'
import { cancelBooking, createBooking, getMasterClasses, getMyBookings } from '../api.js'

const loading = { items: null, error: '' }
const dateFormat = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function errorMessage(error) {
  return error instanceof TypeError ? 'Не вдалося з’єднатися з API' : error.message
}

function WorkshopInfo({ workshop }) {
  return (
    <>
      <h2 className="h5 text-body">{workshop.title}</h2>
      <p className="mb-2">
        <time dateTime={workshop.date}>{dateFormat.format(new Date(workshop.date))}</time>
      </p>
      {workshop.instructor?.name && <p className="mb-2">Викладач: {workshop.instructor.name}</p>}
      {workshop.description && <p className="mb-2">{workshop.description}</p>}
      <p className="mb-3">Вільних місць: {workshop.availablePlaces} із {workshop.totalPlaces}</p>
    </>
  )
}

export default function Home({ initialPage = 'catalog' }) {
  const [page, setPage] = useState(initialPage === 'admin' ? 'auth' : initialPage)
  const [pageAfterLogin, setPageAfterLogin] = useState(initialPage === 'admin' ? 'admin' : 'catalog')
  const [session, setSession] = useState(null)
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

  function navigate(nextPage) {
    if (nextPage === 'admin' && window.location.pathname !== '/admin') {
      window.history.replaceState(null, '', '/admin')
    } else if (nextPage !== 'admin' && window.location.pathname === '/admin') {
      window.history.replaceState(null, '', '/')
    }

    setPage(nextPage)
  }

  function openLogin(nextPage) {
    setPageAfterLogin(nextPage)
    setPage('auth')
  }

  function handleLogin(data) {
    setSession(data)
    setBookings(loading)
    navigate(pageAfterLogin)
  }

  function handleLogout() {
    setSession(null)
    setAdminDrafts({})
    setBookings(loading)
    setMessage('')
    setActionError('')
    navigate('catalog')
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
      openLogin('catalog')
      return
    }

    updateBooking(() => createBooking(workshopId, token))
  }

  const list = showBookings ? bookings : catalog
  const emptyText = showBookings ? 'У вас ще немає записів.' : 'Поки немає майстер-класів.'

  return (
    <>
      <header className="border-bottom">
        <nav className="container d-flex flex-wrap align-items-center gap-2 py-3" aria-label="Головне меню">
          <span className="fw-bold me-auto">Майстерня</span>
          <button type="button" className="btn btn-outline-primary" onClick={() => navigate('catalog')}>
            Каталог
          </button>
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => token ? navigate('bookings') : openLogin('bookings')}
          >
            Мої записи
          </button>
          {isAdmin && (
            <button type="button" className="btn btn-outline-primary" onClick={() => navigate('admin')}>
              Адмінпанель
            </button>
          )}
          {token ? (
            <button type="button" className="btn btn-outline-secondary" disabled={isSaving} onClick={handleLogout}>
              Вийти
            </button>
          ) : (
            <button type="button" className="btn btn-outline-primary" onClick={() => openLogin('catalog')}>
              Увійти
            </button>
          )}
        </nav>
      </header>

      {page === 'auth' && <Auth onLogin={handleLogin} />}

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
        <main className="container py-4 text-start">
          <h1 className="h3 text-body mt-0 mb-4">
            {showBookings ? 'Мої записи' : 'Каталог майстер-класів'}
          </h1>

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
          {!list.items && !list.error && <p role="status">Завантажуємо…</p>}
          {list.items?.length === 0 && <p>{emptyText}</p>}

          <div className="row g-3">
            {showBookings ? bookings.items?.map((booking) => (
              <div key={booking._id} className="col-12 col-md-6">
                <article className="card h-100">
                  <div className="card-body">
                    {booking.masterClass ? (
                      <WorkshopInfo workshop={booking.masterClass} />
                    ) : (
                      <h2 className="h5 text-body">Майстер-клас недоступний</h2>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      disabled={isSaving}
                      onClick={() => updateBooking(() => cancelBooking(booking._id, token))}
                    >
                      Скасувати запис
                    </button>
                  </div>
                </article>
              </div>
            )) : catalog.items?.map((workshop) => {
              const isBooked = bookings.items?.some((booking) => booking.masterClass?._id === workshop._id)
              const isFull = workshop.availablePlaces <= 0
              const label = isBooked ? 'Ви записані' : isFull ? 'Місць немає' : 'Записатися'

              return (
                <div key={workshop._id} className="col-12 col-md-6">
                  <article className="card h-100">
                    <div className="card-body">
                      <WorkshopInfo workshop={workshop} />
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={isSaving || isFull || isBooked || Boolean(token && !bookings.items)}
                        onClick={() => book(workshop._id)}
                      >
                        {label}
                      </button>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        </main>
      )}
    </>
  )
}
