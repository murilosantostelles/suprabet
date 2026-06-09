import { useState, useEffect } from "react"
import { getAll, patch } from "../../services/api"
import "../../styles/admin.css"

export default function ManageUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState("")
  const [operation, setOperation] = useState(null)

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

  function abrirEditar(user, tipo) {
    setEditingId(user.id)
    setEditValue(user.balance.toString())
    setOperation(tipo)
  }

  function fecharEditar() {
    setEditingId(null)
    setEditValue("")
    setOperation(null)
  }

  async function salvarAlteracao(userId) {
    try {
      const novoValor = parseFloat(editValue)
      
      if (isNaN(novoValor) || novoValor < 0) {
        alert("Informe um valor válido maior ou igual a 0")
        return
      }

      await patch("users", userId, { balance: novoValor })
      setUsers(prev =>
        prev.map(user => (user.id === userId ? { ...user, balance: novoValor } : user))
      )
      fecharEditar()
    } catch (error) {
      console.error("Erro ao atualizar saldo:", error)
      alert("Não foi possível atualizar o saldo do usuário.")
    }
  }

  async function handleAumentar(user) {
    abrirEditar(user, "aumentar")
  }

  async function handleDiminuir(user) {
    abrirEditar(user, "diminuir")
  }

  async function handleResetar(userId, currentBalance) {
    try {
      await patch("users", userId, { balance: 1000 })
      setUsers(prev =>
        prev.map(user => (user.id === userId ? { ...user, balance: 1000 } : user))
      )
    } catch (error) {
      console.error("Erro ao resetar saldo:", error)
      alert("Não foi possível resetar o saldo do usuário.")
    }
  }

  if (loading) return <div>Carregando...</div>

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="page-header-content">
          <h1>Gerenciamento de Jogadores</h1>
          <p>Controle total dos saldos dos usuários - aumentar, diminuir ou resetar.</p>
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
                  {editingId === user.id ? (
                    <input
                      type="number"
                      min="0"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      autoFocus
                      style={{ width: "100px" }}
                    />
                  ) : (
                    `R$ ${Number(user.balance ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
                  )}
                </td>
                <td>
                  <span className={`status status-${user.role === "admin" ? "admin" : "active"}`}>
                    {user.role === "admin" ? "Admin" : "Active"}
                  </span>
                </td>
                <td>
                  {editingId === user.id ? (
                    <div style={{ display: "flex", gap: "5px" }}>
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() => salvarAlteracao(user.id)}
                      >
                        Salvar
                      </button>
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={fecharEditar}
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", gap: "5px" }}>
                      <button
                        className="btn btn-success btn-small"
                        disabled={user.role === "admin"}
                        onClick={() => handleAumentar(user)}
                        title="Aumentar saldo"
                      >
                        +
                      </button>
                      <button
                        className="btn btn-warning btn-small"
                        disabled={user.role === "admin"}
                        onClick={() => handleDiminuir(user)}
                        title="Diminuir saldo"
                      >
                        -
                      </button>
                      <button
                        className="btn btn-secondary btn-small"
                        disabled={user.role === "admin"}
                        onClick={() => handleResetar(user.id, user.balance)}
                        title="Resetar para 1000"
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
