import { useState, useEffect } from "react"
import { getAll } from "../../services/api"
import { useNavigate } from "react-router-dom"
import EventForm from "../../components/EventForm"
import "../../styles/admin.css"

export default function Statistics() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const [users, events, bets] = await Promise.all([
          getAll("users"),
          getAll("events"),
          getAll("bets"),
        ])

        const totalAccounts = users.length
        const totalRegisteredUsers = users.filter((user) => user.role !== "admin").length

        const activeEvents = events.filter((event) => event.status === "open").length

        const today = new Date().toISOString().slice(0, 10)
        const totalBetsToday = bets.filter((bet) =>
          bet.createdAt?.startsWith(today)
        ).length

        const totalVolume = bets.reduce(
          (sum, bet) => sum + (Number(bet.amount) || 0),
          0
        )

        setStats({
          totalAccounts,
          totalRegisteredUsers,
          activeEvents,
          totalBetsToday,
          totalVolume,
        })
      } catch (error) {
        console.error("Erro ao carregar estatísticas:", error)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="admin-page">
        <div className="page-header">
          <div className="page-header-content">
            <h1>Carregando estatísticas...</h1>
          </div>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="admin-page">
        <div className="page-header">
          <div className="page-header-content">
            <h1>Erro ao carregar estatísticas</h1>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="page-header-content">
          <h1>Estatísticas da Plataforma</h1>
          <p>Visão geral dos usuários, eventos e apostas.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card card">
          <p className="stat-label">Total de Usuários Registrados</p>
          <h2 className="stat-value">{stats.totalRegisteredUsers}</h2>
        </div>

        <div className="stat-card card">
          <p className="stat-label">Total de Contas</p>
          <h2 className="stat-value">{stats.totalAccounts}</h2>
        </div>

        <div className="stat-card card">
          <p className="stat-label">Eventos Ativos</p>
          <h2 className="stat-value">{stats.activeEvents}</h2>
        </div>

        <div className="stat-card card">
          <p className="stat-label">Apostas Hoje</p>
          <h2 className="stat-value">{stats.totalBetsToday}</h2>
        </div>

        <div className="stat-card card">
          <p className="stat-label">Volume Total</p>
          <h2 className="stat-value">
            R$ {stats.totalVolume.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </h2>
        </div>
      </div>
    </div>
  )
}