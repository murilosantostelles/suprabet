import { useState, useEffect } from "react"
import { useAuth } from "../../../hooks/useAuth"
import { getBetsByUser } from "../../services/betsServices"
import { getEventById } from "../../services/eventsService"
import "./BetHistory.css"

export default function BetHistory() {
  const { user } = useAuth()

  const [apostas, setApostas] = useState([])
  const [resumo, setResumo] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    if (user) {
      carregarApostas()
    }
  }, [user])

  async function carregarApostas() {
    try {
      setCarregando(true)

      const bets = await getBetsByUser(user.id)

      const apostasComEvento = await Promise.all(
        bets.map(async (bet) => {
          const evento = await getEventById(bet.eventId)

          return {
            ...bet,
            eventoTitulo: evento?.title || "Evento não encontrado",
          }
        })
      )

      setApostas(apostasComEvento)
      setResumo(calcularResumo(bets))
    } catch (err) {
      console.error(err)
      setErro("Não foi possível carregar o histórico de apostas.")
    } finally {
      setCarregando(false)
    }
  }

  function calcularResumo(bets) {
    const totalApostado = bets.reduce(
      (acc, bet) => acc + Number(bet.amount || 0),
      0
    )

    const totalGanho = bets
      .filter((bet) => bet.status === "won")
      .reduce(
        (acc, bet) => acc + Number(bet.payout || 0),
        0
      )

    const totalPerdido = bets
      .filter((bet) => bet.status === "lost")
      .reduce(
        (acc, bet) => acc + Number(bet.amount || 0),
        0
      )

    return {
      totalApostado,
      totalGanho,
      totalPerdido,
      lucroLiquido: totalGanho - totalPerdido,
    }
  }

  function formatarData(dataStr) {
    if (!dataStr) return "—"

    return new Date(dataStr).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  function formatarValor(valor) {
    return Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    })
  }

  function BadgeStatus({ status }) {
    const config = {
      won: { label: "Ganhou", classe: "badge-ganhou" },
      lost: { label: "Perdeu", classe: "badge-perdeu" },
      pending: { label: "Pendente", classe: "badge-pendente" },
    }

    const { label, classe } =
      config[status] || { label: status, classe: "" }

    return (
      <span className={`badge-status ${classe}`}>
        {label}
      </span>
    )
  }

  function formatarResultado(aposta) {
    if (aposta.status === "won" && aposta.payout) {
      return (
        <span className="resultado-ganhou">
          +{formatarValor(aposta.payout)}
        </span>
      )
    }

    if (aposta.status === "lost") {
      return (
        <span className="resultado-perdeu">
          -{formatarValor(aposta.amount)}
        </span>
      )
    }

    return <span className="resultado-pendente">—</span>
  }

  return (
    <div className="historico">
      <div className="historico-header">
        <h1 className="historico-titulo">Meus Palpites</h1>
        <p className="historico-subtitulo">
          Acompanhe todas as suas apostas realizadas
        </p>
      </div>

      {resumo && (
        <div className="resumo-grid">
          <div className="resumo-card">
            <span className="resumo-label">Total Apostado</span>
            <span className="resumo-valor">
              {formatarValor(resumo.totalApostado)}
            </span>
          </div>

          <div className="resumo-card resumo-card--ganhou">
            <span className="resumo-label">Total Ganho</span>
            <span className="resumo-valor ganhou">
              {formatarValor(resumo.totalGanho)}
            </span>
          </div>

          <div className="resumo-card resumo-card--perdeu">
            <span className="resumo-label">Total Perdido</span>
            <span className="resumo-valor perdeu">
              {formatarValor(resumo.totalPerdido)}
            </span>
          </div>

          <div className="resumo-card resumo-card--lucro">
            <span className="resumo-label">Lucro Líquido</span>
            <span
              className={`resumo-valor ${resumo.lucroLiquido >= 0 ? "ganhou" : "perdeu"
                }`}
            >
              {resumo.lucroLiquido >= 0 ? "+" : ""}
              {formatarValor(resumo.lucroLiquido)}
            </span>
          </div>
        </div>
      )}

      {carregando && (
        <div className="estado-centro">
          <p className="estado-texto">Carregando apostas...</p>
        </div>
      )}

      {erro && (
        <div className="estado-centro">
          <p className="estado-erro">{erro}</p>
        </div>
      )}

      {!carregando && !erro && apostas.length === 0 && (
        <div className="estado-centro">
          <p className="estado-texto">
            Você ainda não realizou nenhuma aposta.
          </p>
        </div>
      )}

      {!carregando && !erro && apostas.length > 0 && (
        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr>
                <th>Partida</th>
                <th>Evento</th>
                <th>Odds</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Resultado</th>
                <th>Data</th>
              </tr>
            </thead>

            <tbody>
              {apostas.map((aposta) => (
                <tr key={aposta.id}>
                  <td>{aposta.eventoTitulo}</td>
                  <td>{aposta.option}</td>
                  <td className="td-odd">
                    {Number(aposta.odd).toFixed(2)}
                  </td>
                  <td>{formatarValor(aposta.amount)}</td>
                  <td>
                    <BadgeStatus status={aposta.status} />
                  </td>
                  <td>{formatarResultado(aposta)}</td>
                  <td>{formatarData(aposta.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}