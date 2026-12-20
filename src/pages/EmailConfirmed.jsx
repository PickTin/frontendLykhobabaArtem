import { useEffect } from 'react'

const LOGIN_PATH = '/login'

export default function EmailConfirmed() {
  useEffect(() => {
    const redirect = window.setTimeout(() => {
      window.location.replace(LOGIN_PATH)
    }, 4000)

    return () => window.clearTimeout(redirect)
  }, [])

  return (
    <main className="account-page">
      <section className="account-card account-card--summary">
        <h1 className="account-title">Пошту підтверджено</h1>
        <p className="mb-4">
          Зараз відкриється форма входу. Можеш також перейти до неї одразу.
        </p>
        <a className="btn btn-primary" href={LOGIN_PATH}>
          Перейти до входу
        </a>
      </section>
    </main>
  )
}
