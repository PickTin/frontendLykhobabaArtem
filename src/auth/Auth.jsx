import { useState } from 'react'
import { LOGIN_URL, REGISTER_URL } from '../api.js'

export default function Auth({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const title = isRegistering ? 'Реєстрація' : 'Вхід'

  function changeMode(registering) {
    setIsRegistering(registering)
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) return

    const formData = new FormData(event.currentTarget)
    const credentials = {
      email: formData.get('email'),
      password: formData.get('password'),
    }
    const body = isRegistering
      ? { ...credentials, name: formData.get('name') }
      : credentials
    const url = isRegistering ? REGISTER_URL : LOGIN_URL

    setMessage('')
    setIsSubmitting(true)

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Не вдалося виконати запит')
        return
      }

      if (isRegistering) {
        setMessage(data.message || 'Перевірте пошту, щоб підтвердити реєстрацію')
        return
      }

      if (!data.token) {
        setMessage('Сервер не повернув токен')
        return
      }

      setMessage('Успішний вхід')
      onLogin?.({ token: data.token, user: data.user })
    } catch {
      setMessage('Не вдалося отримати відповідь від сервера')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="container py-5">
      <section className="col-12 col-sm-8 col-md-6 col-lg-4 mx-auto">
        <div className="btn-group w-100 mb-4" role="group" aria-label="Режим форми">
          <button
            type="button"
            className={`btn ${isRegistering ? 'btn-outline-primary' : 'btn-primary'}`}
            aria-pressed={!isRegistering}
            disabled={isSubmitting}
            onClick={() => changeMode(false)}
          >
            Вхід
          </button>
          <button
            type="button"
            className={`btn ${isRegistering ? 'btn-primary' : 'btn-outline-primary'}`}
            aria-pressed={isRegistering}
            disabled={isSubmitting}
            onClick={() => changeMode(true)}
          >
            Реєстрація
          </button>
        </div>

        <h1 className="h3 mb-4">{title}</h1>

        <form
          key={title}
          onSubmit={handleSubmit}
          onInvalid={(event) => {
            const input = event.target

            if (input.validity.valueMissing) {
              input.setCustomValidity('Заповніть це поле')
            } else if (input.validity.typeMismatch) {
              input.setCustomValidity('Введіть адресу у форматі name@example.com')
            }
          }}
          onInput={(event) => event.target.setCustomValidity('')}
        >
          {isRegistering && (
            <div className="mb-3">
              <label htmlFor="name" className="form-label">
                Ім’я
              </label>
              <input
                id="name"
                className="form-control"
                type="text"
                name="name"
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Електронна пошта
            </label>
            <input
              id="email"
              className="form-control"
              type="email"
              name="email"
              autoComplete="email"
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Пароль
            </label>
            <input
              id="password"
              className="form-control"
              type="password"
              name="password"
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={isSubmitting}
          >
            {isRegistering ? 'Зареєструватися' : 'Увійти'}
          </button>

          {message && (
            <p className="mt-3 mb-0" role="status">
              {message}
            </p>
          )}
        </form>

        {!isRegistering && (
          <a className="d-inline-block mt-3" href="/forgot-password">
            Забули пароль?
          </a>
        )}
      </section>
    </main>
  )
}