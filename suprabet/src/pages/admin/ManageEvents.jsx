import { useState, useEffect } from "react"
import { getAll, post, remove } from "../../services/api"
import { useNavigate } from "react-router-dom"
import EventForm from "../../components/EventForm"
import "../../styles/admin.css"

export default function ManageEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null })
  const navigate = useNavigate()

  useEffect(() => {
    loadEvents()
  }, [])

  async function loadEvents() {
    try {
      const data = await getAll("events")
      setEvents(data)
    } catch (error) {
      console.error("Erro ao carregar eventos:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateEvent(eventData) {
    try {
      await post("events", eventData)
      setShowForm(false)
      loadEvents()
    } catch (error) {
      console.error("Erro ao criar evento:", error)
    }
  }

  function handleDeleteClick(id) {
    setDeleteModal({ open: true, id })
  }

  async function handleConfirmDelete() {
    try {
      await remove("events", deleteModal.id)
      setDeleteModal({ open: false, id: null })
      loadEvents()
    } catch (error) {
      console.error("Erro ao deletar evento:", error)
    }
  }

  function handleCancelDelete() {
    setDeleteModal({ open: false, id: null })
  }

  if (loading) return <div>Carregando...</div>

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="page-header-content">
          <h1>Gerenciar Eventos</h1>
          <p>Crie, edite e finalize os eventos esportivos</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Criar Evento
        </button>
      </div>

      {showForm && (
        <EventForm
          onClose={() => setShowForm(false)}
          onSave={handleCreateEvent}
        />
      )}

      {deleteModal.open && (
        <div className="form-overlay">
          <div className="form-modal" style={{ maxWidth: "400px" }}>
            <div className="form-header">
              <h2>Deletar Evento</h2>
              <button className="close-btn" onClick={handleCancelDelete}>×</button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "1.5rem" }}>
              <div style={{
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                background: "rgba(255, 100, 100, 0.15)",
                border: "1px solid rgba(255, 100, 100, 0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff6464" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6"/>
                  <path d="M14 11v6"/>
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                </svg>
              </div>
              <div>
                <p style={{ color: "#e2e8f0", fontWeight: "600", marginBottom: "4px" }}>
                  Tem certeza que deseja deletar?
                </p>
                <p style={{ color: "#a0aec0", fontSize: "14px" }}>
                  Esta ação não pode ser desfeita.
                </p>
              </div>
            </div>

            <div className="form-actions">
              <button className="btn btn-secondary" onClick={handleCancelDelete}>
                Cancelar
              </button>
              <button
                className="btn"
                onClick={handleConfirmDelete}
                style={{
                  background: "rgba(255, 100, 100, 0.2)",
                  border: "1px solid rgba(255, 100, 100, 0.5)",
                  color: "#ff6464"
                }}
              >
                Deletar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Evento</th>
              <th>Esporte</th>
              <th>Data & Hora</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {events.map(event => (
              <tr key={event.id}>
                <td>{event.title}</td>
                <td>{event.sport}</td>
                <td>{event.date}</td>
                <td>
                  <span className={`status status-${event.status}`}>
                    {event.status}
                  </span>
                </td>
                <td>
                  <button
                    className="btn-icon"
                    onClick={() => navigate(`/admin/events/${event.id}/result`)}
                    title="Editar"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button
                    className="btn-icon"
                    onClick={() => handleDeleteClick(event.id)}
                    title="Deletar"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e53935" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6"/>
                      <path d="M14 11v6"/>
                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}