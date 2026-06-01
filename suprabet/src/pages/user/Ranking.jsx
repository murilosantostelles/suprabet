import { useEffect, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import "./Ranking.css"

const LEVELS = [
  { name: "Diamond", min: 5000,  color: "#00e5ff" },
  { name: "Platinum", min: 3000, color: "#e2e8f0" },
  { name: "Gold",     min: 1500, color: "#f59e0b" },
  { name: "Silver",   min: 500,  color: "#94a3b8" },
  { name: "Bronze",   min: 0,    color: "#b45309" },
]

function getLevel(balance) {
  return LEVELS.find(l => balance >= l.min) ?? LEVELS[LEVELS.length - 1]
}

function getNextLevel(balance) {
  const idx = LEVELS.findIndex(l => balance >= l.min)
  return idx > 0 ? LEVELS[idx - 1] : null
}

function getMedal(rank) {
  if (rank === 1) return { icon: "🏆", color: "#f59e0b" }
  if (rank === 2) return { icon: "🥈", color: "#94a3b8" }
  if (rank === 3) return { icon: "🥉", color: "#b45309" }
  return null
}

export default function Ranking() {
  const { user } = useAuth()
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("http://localhost:3000/users")
        const data = await res.json()

        const betsRes = await fetch("http://localhost:3000/bets")
        const bets = await betsRes.json()

        const ranked = data
          .filter(u => u.role === "user")
          .map(u => {
            const userBets  = bets.filter(b => b.userId === u.id)
            const totalBets = userBets.length
            const wins      = userBets.filter(b => b.status === "won").length
            const winRate   = totalBets > 0 ? ((wins / totalBets) * 100).toFixed(1) : "0.0"
            const netProfit = u.balance - 1000
            return { ...u, totalBets, wins, winRate: parseFloat(winRate), netProfit }
          })
          .sort((a, b) => b.netProfit - a.netProfit)

        setPlayers(ranked)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const currentPlayer = players.find(p => p.id === user?.id)
  const currentRank   = currentPlayer ? players.indexOf(currentPlayer) + 1 : null
  const currentLevel  = currentPlayer ? getLevel(currentPlayer.balance) : null
  const nextLevel     = currentPlayer ? getNextLevel(currentPlayer.balance) : null

  if (loading) {
    return (
      <div className="ranking-loading">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="ranking-page">

      <div className="ranking-header">
        <h2>Leaderboard</h2>
        <p>See how you stack up against other players</p>
      </div>

      <div className="card ranking-table-card">
        <table className="ranking-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Level</th>
              <th>Total Bets</th>
              <th>Win Rate</th>
              <th>Net Profit</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player, idx) => {
              const rank    = idx + 1
              const medal   = getMedal(rank)
              const level   = getLevel(player.balance)
              const isMe    = player.id === user?.id

              return (
                <tr key={player.id} className={isMe ? "ranking-row my-row" : "ranking-row"}>
                  <td className="rank-cell">
                    {medal
                      ? <span className="medal" style={{ color: medal.color }}>{medal.icon}</span>
                      : <span className="rank-number">{rank}</span>
                    }
                  </td>
                  <td className="player-cell">
                    <span className="player-name">{player.name}</span>
                    {isMe && <span className="you-badge">You</span>}
                  </td>
                  <td>
                    <span className="level-badge" style={{ color: level.color, borderColor: `${level.color}40`, background: `${level.color}15` }}>
                      {level.name}
                    </span>
                  </td>
                  <td className="center-cell">{player.totalBets}</td>
                  <td className={`winrate-cell ${player.winRate >= 60 ? "high" : player.winRate >= 50 ? "mid" : "low"}`}>
                    {player.winRate}%
                  </td>
                  <td className={`profit-cell ${player.netProfit >= 0 ? "positive" : "negative"}`}>
                    {player.netProfit >= 0 ? "+" : ""}R$ {player.netProfit.toLocaleString("pt-BR")}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {currentPlayer && (
        <div className="ranking-stats">
          <div className="card stat-card">
            <div className="stat-icon" style={{ color: "#f59e0b" }}>🏆</div>
            <div className="stat-body">
              <span className="stat-title">Your Rank</span>
              <span className="stat-value" style={{ color: "var(--green)" }}>#{currentRank}</span>
              <span className="stat-desc">Keep climbing the leaderboard!</span>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ color: "#00e5ff" }}>🥈</div>
            <div className="stat-body">
              <span className="stat-title">Win Rate</span>
              <span className="stat-value" style={{ color: "var(--green)" }}>{currentPlayer.winRate}%</span>
              <span className="stat-desc">Above average performance</span>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ color: currentLevel?.color }}>🎖️</div>
            <div className="stat-body">
              <span className="stat-title">Current Level</span>
              <span className="stat-value" style={{ color: currentLevel?.color }}>{currentLevel?.name}</span>
              <span className="stat-desc">
                {nextLevel
                  ? `${(nextLevel.min - currentPlayer.balance).toLocaleString("pt-BR")} pontos para ${nextLevel.name}`
                  : "Nível máximo atingido!"}
              </span>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}