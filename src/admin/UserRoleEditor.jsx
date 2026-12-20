import { useState } from 'react'
import { updateUserRole } from '../api.js'

const roles = [
  { value: 'user', label: 'Користувач' },
  { value: 'master', label: 'Майстер' },
  { value: 'admin', label: 'Адміністратор' },
]

export default function UserRoleEditor({ token, currentUserId }) {
  const [userId, setUserId] = useState('')
  const [role, setRole] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    setMessage('')
    setError('')

    const id = userId.trim().toLowerCase()

    if (!/^[a-f0-9]{24}$/.test(id)) {
      setError('Введіть ID користувача з 24 символів (цифри та літери від a до f).')
      return
    }

    if (id === currentUserId?.toLowerCase()) {
      setError('Ви не можете змінити власну роль.')
      return
    }

    if (!role) {
      setError('Виберіть нову роль.')
      return
    }

    setIsSubmitting(true)

    try {
      const result = await updateUserRole(id, role, token)
      setMessage(result?.message ?? 'Роль успішно змінено.')
    } catch (requestError) {
      setError(requestError instanceof TypeError ? 'Не вдалося з’єднатися з API' : requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="rounded-3 border p-3 mb-4">
      <h2 className="h5 text-body">Зміна ролі користувача</h2>

      <form onSubmit={handleSubmit} noValidate>
        <fieldset className="m-0" disabled={isSubmitting}>
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-5">
              <label className="form-label" htmlFor="role-user-id">ID користувача</label>
              <input
                className="form-control"
                id="role-user-id"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                required
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label" htmlFor="new-user-role">Нова роль</label>
              <select
                className="form-select"
                id="new-user-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                required
              >
                <option value="" disabled>Виберіть роль</option>
                {roles.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-auto">
              <button type="submit" className="btn btn-primary">
                {isSubmitting ? 'Зберігаємо…' : 'Зберегти роль'}
              </button>
            </div>
          </div>
        </fieldset>
      </form>

      {message && <p className="alert alert-success mt-3 mb-0" role="status">{message}</p>}
      {error && <p className="alert alert-danger mt-3 mb-0" role="alert">{error}</p>}
    </section>
  )
}
