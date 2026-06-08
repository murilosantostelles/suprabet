import { useState, useEffect } from "react"
import { getAll, patch } from "../../services/api"
import "../../styles/admin.css"

export default function ManageUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [resettingId, setResettingId] = useState(null)

  useEffect(() => {
    loadUsers()
  }, [])

  async function loadUsers() {
    try {
      const data = await getAll("users")
      setUsers(data)
    } catch (error) {
      console.error("Erro ao carregar usuários:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleResetBalance(id) {
    setResettingId(id)
    try {
      await patch("users", id, { saldo_ficticio: 1000 })
      setUsers(prev =>
        prev.map(user => (user.id === id ? { ...user, saldo_ficticio: 1000 } : user))
      )
    } catch (error) {
      console.error("Erro ao resetar saldo:", error)
      alert("Não foi possível resetar o saldo do usuário.")
    } finally {
      setResettingId(null)
    }
  }

  if (loading) return <div>Carregando...</div>

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="page-header-content">
          <h1>Gerenciamento de Jogadores</h1>
          <p>Lista de usuários com opção para resetar saldo fictício.</p>
        </div>
      </div>

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Usuário</th>
              <th>Email</th>
              <th>Saldo</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.name || user.email}</td>
                <td>{user.email}</td>
                <td>
                  R$ {Number(user.saldo_ficticio ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </td>
                <td>
                  <span className={`status status-${user.role === "admin" ? "admin" : "active"}`}>
                    {user.role === "admin" ? "Admin" : "Active"}
                  </span>
                </td>
                <td>
                  <button
                    className="btn btn-secondary btn-reset"
                    disabled={resettingId === user.id || user.role === "admin"}
                    onClick={() => handleResetBalance(user.id)}
                    title="Resetar saldo"
                  >
                    {resettingId === user.id ? "Resetando..." : "Resetar Saldo"}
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
