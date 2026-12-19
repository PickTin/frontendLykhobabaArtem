import { useState } from 'react'

export default function Auth() {
  const [isRegistering, setIsRegistering] = useState(false)
  const title = isRegistering ? 'Реєстрація' : 'Вхід'

  return (
    <main className="container py-5">
      <section className="col-12 col-sm-8 col-md-6 col-lg-4 mx-auto">
        <div className="btn-group w-100 mb-4" role="group" aria-label="Режим форми">
          <button
            type="button"
            className={`btn ${isRegistering ? 'btn-outline-primary' : 'btn-primary'}`}
            aria-pressed={!isRegistering}
            onClick={() => setIsRegistering(false)}
          >
            Вхід
          </button>
          <button
            type="button"
            className={`btn ${isRegistering ? 'btn-primary' : 'btn-outline-primary'}`}
            aria-pressed={isRegistering}
            onClick={() => setIsRegistering(true)}
          >
            Реєстрація
          </button>
        </div>

        <h1 className="h3 mb-4">{title}</h1>

        <form
          key={title}
          onSubmit={(event) => event.preventDefault()}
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

          <button type="submit" className="btn btn-primary w-100">
            {isRegistering ? 'Зареєструватися' : 'Увійти'}
          </button>
        </form>
      </section>
    </main>
  )
}
