import { useState } from 'react'
import Auth from '../auth/Auth.jsx'

export default function Home() {
  const [showAuth, setShowAuth] = useState(false)

  return (
    <>
      <header className="border-bottom">
        <div className="container d-flex justify-content-between align-items-center py-3">
          <span className="fw-bold">Майстерня</span>
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => setShowAuth(!showAuth)}
          >
            {showAuth ? 'На головну' : 'Увійти'}
          </button>
        </div>
      </header>

      {showAuth ? (
        <Auth />
      ) : (
        <main className="container py-4">
          <section className="bg-light rounded-3 p-4 mb-4">
            <h1 className="text-dark">Знайди майстер-клас до душі</h1>
            <p className="mb-0">
              Знаходь творчі заняття у своєму місті та записуйся на майстер-класи.
            </p>
          </section>

          <section className="rounded-3 border p-4">
            <h2 className="h4 mb-2">Майстер-класи</h2>
            <p className="text-body-secondary mb-0">
              Тут з’являться майстер-класи, відкриті для запису.
            </p>
          </section>
        </main>
      )}
    </>
  )
}
