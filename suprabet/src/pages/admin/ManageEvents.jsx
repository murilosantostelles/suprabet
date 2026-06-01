import { useState, useEffect } from "react"
import { getAll, post, remove } from "../../services/api"
import { useNavigate } from "react-router-dom"
import EventForm from "../../components/EventForm"
import "../../styles/admin.css"

export default function ManageEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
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

  async function handleDeleteEvent(id) {
    if (confirm("Deseja deletar este evento?")) {
      try {
        await remove("events", id)
        loadEvents()
      } catch (error) {
        console.error("Erro ao deletar evento:", error)
      }
    }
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
                    ✏️
                  </button>
                  <button
                    className="btn-icon"
                    onClick={() => handleDeleteEvent(event.id)}
                    title="Deletar"
                  >
                    🗑️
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