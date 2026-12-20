import { useId, useState } from 'react'

export default function MasterClassEditor({ workshop, onSave, onCancel }) {
  const fieldId = useId()
  const [title, setTitle] = useState(workshop.title)
  const [description, setDescription] = useState(workshop.description ?? '')

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedTitle = title.trim()

    if (trimmedTitle) {
      onSave({ title: trimmedTitle, description: description.trim() })
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label className="form-label" htmlFor={`${fieldId}-title`}>Назва</label>
        <input
          className="form-control"
          id={`${fieldId}-title`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </div>
      <div className="mb-3">
        <label className="form-label" htmlFor={`${fieldId}-description`}>Опис</label>
        <textarea
          className="form-control"
          id={`${fieldId}-description`}
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>
      <div className="d-flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary" disabled={!title.trim()}>
          Зберегти чернетку
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
          Скасувати
        </button>
      </div>
    </form>
  )
}
