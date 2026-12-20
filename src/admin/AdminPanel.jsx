import { useState } from 'react'
import MasterClassEditor from './MasterClassEditor.jsx'
import UserRoleEditor from './UserRoleEditor.jsx'

export default function AdminPanel({ catalog, drafts, onSaveDraft, onReload, token, currentUserId }) {
  const [editingId, setEditingId] = useState(null)

  return (
    <main className="site-shell admin-page">
      <h1 className="page-title">Панель адміністратора</h1>
      <UserRoleEditor token={token} currentUserId={currentUserId} />

      <h2 className="admin-section-title">Майстер-класи</h2>
      <p className="admin-caption">Зміни назви й опису зберігаються як локальні чернетки.</p>

      {catalog.error && (
        <div className="alert alert-danger" role="alert">
          <p className="mb-2">{catalog.error}</p>
          <button type="button" className="btn btn-outline-danger" onClick={onReload}>
            Спробувати ще раз
          </button>
        </div>
      )}
      {!catalog.items && !catalog.error && <p role="status">Завантажуємо майстер-класи…</p>}
      {catalog.items?.length === 0 && <p>У каталозі ще немає майстер-класів.</p>}

      <div className="row g-3">
        {catalog.items?.map((workshop) => {
          const draft = drafts[workshop._id]
          const details = draft ?? workshop

          return (
            <div key={workshop._id} className="col-12 col-lg-6">
              <article className="card h-100">
                <div className="card-body">
                  {workshop._id === editingId ? (
                    <MasterClassEditor
                      workshop={details}
                      onCancel={() => setEditingId(null)}
                      onSave={(fields) => {
                        onSaveDraft(workshop._id, fields)
                        setEditingId(null)
                      }}
                    />
                  ) : (
                    <>
                      <h2 className="h5 text-body">{details.title}</h2>
                      {details.description && <p className="mb-3">{details.description}</p>}
                      {draft && <p className="mb-3 text-body-secondary" role="status">Локальна чернетка</p>}
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => setEditingId(workshop._id)}
                      >
                        Редагувати
                      </button>
                    </>
                  )}
                </div>
              </article>
            </div>
          )
        })}
      </div>
    </main>
  )
}
