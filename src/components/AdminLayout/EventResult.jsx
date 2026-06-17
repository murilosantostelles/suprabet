import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getById, patch, getAll } from "../../services/api"
import { processEventBets, updateUserBalance } from "../../services/betsServices"
import "./admin.css"

export default function EventResult() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedResult, setSelectedResult] = useState(null)
  const [editingOdds, setEditingOdds] = useState(false)

  useEffect(() => {
    loadEvent()
  }, [id])

  async function loadEvent() {
    try {
      const data = await getById("events", id)
      setEvent(data)
      setSelectedResult(data.result)
    } catch (error) {
      console.error("Erro ao carregar evento:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleFinishEvent(winnerLabel) {
    try {
      await patch("events", id, {
        status: "closed",
        result: winnerLabel,
      })
      
      const updatedEvent = {
        ...event,
        status: "closed",
        result: winnerLabel,
      }
      
      const updatedOptions = event.options.map(option => ({
        ...option,
        status: option.label === winnerLabel ? "won" : "lost"
      }))
      updatedEvent.options = updatedOptions
      
      setEvent(updatedEvent)
      setSelectedResult(winnerLabel)
      
      await processEventBets(id, updatedOptions)
      
      const allBets = await getAll("bets")
      const eventBets = allBets.filter(bet => bet.eventId === id)
      const userIds = [...new Set(eventBets.map(bet => bet.userId))]
      
      for (const userId of userIds) {
        await updateUserBalance(userId)
      }
    } catch (error) {
      console.error("Erro ao finalizar evento:", error)
    }
  }

  async function handleUpdateOdd(optionIndex, newOdd) {
    try {
      const newOptions = event.options.map((opt, idx) =>
        idx === optionIndex ? { ...opt, odd: newOdd } : opt
      )
      await patch("events", id, { options: newOptions })
      setEvent(prev => ({
        ...prev,
        options: newOptions,
      }))
    } catch (error) {
      console.error("Erro ao atualizar odd:", error)
    }
  }

  if (loading) return <div>Carregando...</div>
  if (!event) return <div>Evento não encontrado</div>

  return (
    <div className="event-result-page">
      <div className="result-header">
        <button onClick={() => navigate("/admin/events")} className="btn-back">
          ← Voltar
        </button>
        <div>
          <h1>{event.title}</h1>
          <p>{event.sport} • {event.date}</p>
        </div>
      </div>

      <div className="result-content">
        <div className="card result-card">
          <h2>Gerenciar Odds</h2>
          <div className="odds-manager">
            {event.options.map((option, index) => (
              <div key={index} className="odd-item">
                <span className="odd-label">{option.label}</span>
                {editingOdds ? (
                  <input
                    type="number"
                    step="0.01"
                    defaultValue={option.odd}
                    onBlur={(e) => handleUpdateOdd(index, parseFloat(e.target.value))}
                    autoFocus
                  />
                ) : (
                  <span className="odd-value">{option.odd}</span>
                )}
              </div>
            ))}
          </div>
          {!editingOdds && (
            <button
              className="btn btn-secondary"
              onClick={() => setEditingOdds(true)}
            >
              Editar Odds
            </button>
          )}
        </div>

        {event.status === "open" && (
          <div className="card result-card">
            <h2>Definir Resultado</h2>
            <div className="result-options">
              {event.options.map((option) => (
                <button
                  key={option.label}
                  className={`btn-result ${
                    selectedResult === option.label ? "selected" : ""
                  }`}
                  onClick={() => handleFinishEvent(option.label)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {event.status === "closed" && (
          <div className="card result-card">
            <h2>✓ Evento Finalizado</h2>
            <p>Resultado: <strong>{event.result}</strong></p>
          </div>
        )}
      </div>
    </div>
  )
}