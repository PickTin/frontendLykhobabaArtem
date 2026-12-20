import { useState } from 'react'
import { forgotPassword, resetPassword } from '../api.js'

export default function PasswordRecovery({ resetToken = null }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const isReset = resetToken !== null
  const isMissingToken = isReset && !resetToken

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting || isMissingToken) return

    const form = new FormData(event.currentTarget)
    setIsSubmitting(true)
    setMessage('')
    setError('')

    try {
      if (isReset) {
        const response = await resetPassword(resetToken, form.get('password'))
        setMessage(response?.message ?? 'Пароль оновлено. Тепер можна увійти.')
      } else {
        const response = await forgotPassword(form.get('email'))
        setMessage(response?.message ?? 'Лист для відновлення пароля надіслано.')
      }
    } catch (requestError) {
      setError(requestError instanceof TypeError ? 'Не вдалося з’єднатися з API' : requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="container py-5 text-start">
      <section className="col-12 col-sm-8 col-lg-5 mx-auto">
        <h1 className="h3 text-body mt-0 mb-4">
          {isReset ? 'Новий пароль' : 'Відновлення пароля'}
        </h1>

        {isMissingToken && (
          <p className="alert alert-warning" role="alert">
            Відкрий посилання з листа або <a href="/forgot-password">запроси нове</a>.
          </p>
        )}
        {message && <p className="alert alert-success" role="status">{message}</p>}
        {error && <p className="alert alert-danger" role="alert">{error}</p>}

        {!isMissingToken && !message && (
          <form
            className="mb-3"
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
            <div className="mb-3">
              {isReset ? (
                <>
                  <label className="form-label" htmlFor="new-password">Новий пароль</label>
                  <input
                    className="form-control"
                    id="new-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                  />
                </>
              ) : (
                <>
                  <label className="form-label" htmlFor="recovery-email">Електронна пошта</label>
                  <input
                    className="form-control"
                    id="recovery-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </>
              )}
            </div>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isReset ? 'Зберегти новий пароль' : 'Надіслати лист'}
            </button>
          </form>
        )}

        <a href="/login">Перейти до входу</a>
      </section>
    </main>
  )
}
