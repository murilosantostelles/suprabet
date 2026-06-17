import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getById, getFiltered, patch } from "../../services/api"
import { getUserById, updateUserBalance } from "../../services/usersServices"
import "../../styles/admin.css"

function parseScore(result) {
  if (!result) return null
  const normalized = result.toString().trim().replace(/\s+/g, "")
  const match = normalized.match(/^(\d+)[-xX](\d+)$/)
  if (!match) return null
  return { home: parseInt(match[1], 10), away: parseInt(match[2], 10) }
}

function evaluateOption(option, home, away, title) {
  if (home == null || away == null) return "pending"
  const totalGoals = home + away
  const label = (option.label || "").toLowerCase()
  const teams = title.toLowerCase().split(/\s*x\s*|\s*vs\s*/)
  const leftTeam = teams[0]?.trim() || ""
  const rightTeam = teams[1]?.trim() || ""

  if (label.includes("empate")) {
    return home === away ? "won" : "lost"
  }

  const overMatch = label.match(/\+(\d+(?:\.\d+)?)\s*gols?/) || label.match(/mais de\s*(\d+(?:\.\d+)?)/)
  if (overMatch) {
    const threshold = parseFloat(overMatch[1])
    return totalGoals > threshold ? "won" : "lost"
  }

  const underMatch = label.match(/-(\d+(?:\.\d+)?)\s*gols?/) || label.match(/menos de\s*(\d+(?:\.\d+)?)/)
  if (underMatch) {
    const threshold = parseFloat(underMatch[1])
    return totalGoals < threshold ? "won" : "lost"
  }

  const homeWins = home > away
  const awayWins = away > home
  if (label.includes("ganha") || label.includes("vence") || label.includes("venceu")) {
    if (leftTeam && label.includes(leftTeam)) return homeWins ? "won" : "lost"
    if (rightTeam && label.includes(rightTeam)) return awayWins ? "won" : "lost"
    if (label.includes("casa") || label.includes("mandante")) return homeWins ? "won" : "lost"
    if (label.includes("visitante") || label.includes("fora")) return awayWins ? "won" : "lost"
  }

  if (label.includes("over") || label.includes("mais")) {
    const match = label.match(/(over|mais)\s*(\d+(?:\.\d+)?)/)
    if (match) {
      const threshold = parseFloat(match[2])
      return totalGoals > threshold ? "won" : "lost"
    }
  }

  if (label.includes("under") || label.includes("menos")) {
    const match = label.match(/(under|menos)\s*(\d+(?:\.\d+)?)/)
    if (match) {
      const threshold = parseFloat(match[2])
      return totalGoals < threshold ? "won" : "lost"
    }
  }

  return "pending"
}

// Processa todas as apostas do evento após o resultado ser salvo
async function processarApostasDoEvento(eventId, opcoes) {
  // Busca todas as bets deste evento
  const bets = await getFiltered("bets", { eventId })

  await Promise.all(
    bets.map(async (bet) => {
      // Encontra a opção correspondente à aposta do usuário
      const opcao = opcoes.find(
        (o) => o.label.toLowerCase() === bet.option.toLowerCase()
      )

      const statusOpcao = opcao?.status || "pending"

      if (statusOpcao === "won") {
        const payout = Number(bet.amount) * Number(bet.odd)

        // Atualiza a bet para vencedora
        await patch("bets", bet.id, { status: "won", payout })

        // Busca saldo atual do usuário e credita o prêmio
        const usuario = await getUserById(bet.userId)
        const novoSaldo = Number(usuario.balance) + payout
        await updateUserBalance(bet.userId, novoSaldo)

      } else if (statusOpcao === "lost") {
        // Atualiza a bet para perdedora
        await patch("bets", bet.id, { status: "lost", payout: 0 })
      }
    })
  )
}

export default function EventResult() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [scoreHome, setScoreHome] = useState(0)
  const [scoreAway, setScoreAway] = useState(0)
  const [editingOdds, setEditingOdds] = useState(false)
  const [processando, setProcessando] = useState(false)

  useEffect(() => {
    loadEvent()
  }, [id])

  async function loadEvent() {
    try {
      const data = await getById("events", id)
      const parsed = parseScore(data.result)
      if (parsed) {
        setScoreHome(parsed.home)
        setScoreAway(parsed.away)
      }
      setEvent(data)
    } catch (error) {
      console.error("Erro ao carregar evento:", error)
    } finally {
      setLoading(false)
    }
  }

  function getOptionStatus(option) {
    if (option.status) return option.status
    const parsed = parseScore(event?.result)
    if (!parsed) return "pending"
    return evaluateOption(option, parsed.home, parsed.away, event.title)
  }

  function applyAutoEvaluation(home, away, options) {
    return options.map(option => ({
      ...option,
      status: evaluateOption(option, home, away, event.title),
    }))
  }

  async function handleSaveResult() {
    const resultString = `${scoreHome}-${scoreAway}`
    const newOptions = applyAutoEvaluation(scoreHome, scoreAway, event.options)

    try {
      setProcessando(true)

      // 1. Atualiza o evento com resultado e status das odds
      await patch("events", id, {
        status: "closed",
        result: resultString,
        options: newOptions,
      })

      setEvent(prev => ({
        ...prev,
        status: "closed",
        result: resultString,
        options: newOptions,
      }))

      // 2. Processa as apostas: atualiza bets e credita saldo dos vencedores
      await processarApostasDoEvento(id, newOptions)

    } catch (error) {
      console.error("Erro ao salvar resultado:", error)
    } finally {
      setProcessando(false)
    }
  }

  async function handleToggleOptionStatus(index) {
    const current = event.options[index]?.status || getOptionStatus(event.options[index])
    const next = current === "won" ? "lost" : "won"
    const updated = event.options.map((option, idx) =>
      idx === index ? { ...option, status: next } : option
    )
    try {
      await patch("events", id, { options: updated })
      setEvent(prev => ({ ...prev, options: updated }))
    } catch (error) {
      console.error("Erro ao atualizar status da odd:", error)
    }
  }

  async function handleUpdateOdd(optionIndex, newOdd) {
    try {
      const newOptions = event.options.map((opt, idx) =>
        idx === optionIndex ? { ...opt, odd: newOdd } : opt
      )
      await patch("events", id, { options: newOptions })
      setEvent(prev => ({ ...prev, options: newOptions }))
    } catch (error) {
      console.error("Erro ao atualizar odd:", error)
    }
  }

  if (loading) return <div>Carregando...</div>
  if (!event) return <div>Evento não encontrado</div>

  const score = `${scoreHome}-${scoreAway}`

  return (
    <div className="admin-page">
      <div className="page-header">
        <button onClick={() => navigate("/admin/events")} className="btn-back">
          ← Voltar
        </button>
        <div>
          <h1>{event.title}</h1>
          <p>{event.sport} • {event.date}</p>
        </div>
      </div>

      <div className="result-content">
        <div className="card">
          <h2>Gerenciar Odds</h2>
          <div className="odds-manager">
            {event.options.map((option, index) => {
              const status = getOptionStatus(option)
              return (
                <div key={index} className="odd-item">
                  <div>
                    <div className="odd-label">{option.label}</div>
                    <div className={`status status-${status}`}>
                      {status === "pending" ? "Pendente" : status === "won" ? "Correta" : "Errada"}
                    </div>
                  </div>
                  <div className="odd-right">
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
                    <button
                      type="button"
                      className="btn-small btn-secondary"
                      onClick={() => handleToggleOptionStatus(index)}
                    >
                      Alternar
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditingOdds(!editingOdds)}
            >
              {editingOdds ? "Parar edição" : "Editar Odds"}
            </button>
          </div>
        </div>

        <div className="card">
          <h2>Definir Placar Final</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Casa</label>
              <input
                type="number"
                min="0"
                value={scoreHome}
                onChange={(e) => setScoreHome(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label>Visitante</label>
              <input
                type="number"
                min="0"
                value={scoreAway}
                onChange={(e) => setScoreAway(Number(e.target.value))}
              />
            </div>
          </div>
          <p>Placar atual: <strong>{score}</strong></p>
          <button
            className="btn btn-primary"
            onClick={handleSaveResult}
            disabled={processando}
          >
            {processando ? "Processando apostas..." : "Salvar Resultado e Avaliar Odds"}
          </button>
        </div>

        {event.status === "closed" && (
          <div className="card">
            <h2>✓ Evento Finalizado</h2>
            <p>Resultado: <strong>{event.result}</strong></p>
            <p>Status das odds:</p>
            <div className="odds-manager">
              {event.options.map((option, index) => {
                const status = option.status || getOptionStatus(option)
                return (
                  <div key={index} className="odd-item">
                    <span className="odd-label">{option.label}</span>
                    <span className={`status status-${status}`}>
                      {status === "pending" ? "Pendente" : status === "won" ? "Correta" : "Errada"}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}