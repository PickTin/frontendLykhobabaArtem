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
    <main className="container py-5">
      <section className="mx-auto rounded-3 border bg-light p-4 text-center col-md-8 col-lg-6">
        <h1 className="h3 mt-0 mb-3 text-dark">Пошту підтверджено</h1>
        <p className="mb-3 text-dark">
          Зараз відкриється форма входу. Можеш також перейти до неї одразу.
        </p>
        <a className="btn btn-primary" href={LOGIN_PATH}>
          Перейти до входу
        </a>
      </section>
    </main>
  )
}
