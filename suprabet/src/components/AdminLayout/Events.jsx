import { useState, useEffect } from "react"
import { getAll } from "../../services/api"
import "./Events.css"

export default function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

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

  if (loading) return <div>Carregando...</div>

  return (
    <div className="events-page">
      <div className="events-header">
        <div>
          <h1>Eventos Disponíveis</h1>
          <p>Escolha um evento e faça suas apostas</p>
        </div>
      </div>

      <div className="card events-table-card">
        <table className="events-table">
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
                  <button className="btn-view">Ver</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}