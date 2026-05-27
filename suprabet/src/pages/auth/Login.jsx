import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import "./Login.css"

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [email,    setEmail]    = useState("")
  const [password, setPassword] = useState("")
  const [showPass, setShowPass] = useState(false)
  const [error,    setError]    = useState("")
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const role = await login(email, password)
      if (role === "admin") navigate("/admin")
      else navigate("/dashboard")
    } catch {
      setError("Usuário ou senha incorretos. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  function fillAdmin(e) {
    e.preventDefault()
    setEmail("admin@suprabet.com")
    setPassword("admin123")
    setError("")
  }

  function fillUser(e) {
    e.preventDefault()
    setEmail("joao@email.com")
    setPassword("123456")
    setError("")
  }

  return (
    <div className="login-page">

      <div className="login-header">
        <h1>SupraBet</h1>
        <p>Simulação de Apostas Esportivas Acadêmicas</p>
      </div>

      <div className="card login-card">
        <form onSubmit={handleSubmit} noValidate>

          <div className="form-group">
            <label htmlFor="email">Username</label>
            <input
              id="email"
              className="input"
              type="email"
              placeholder="Enter your username"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrap">
              <input
                id="password"
                className="input"
                type={showPass ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="toggle-pass"
                onClick={() => setShowPass(v => !v)}
                aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPass ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className={`error-msg ${error ? "visible" : ""}`}>
            {error}
          </div>

          <button
            type="submit"
            className={`btn btn-primary btn-login ${loading ? "loading" : ""}`}
            disabled={loading || !email || !password}
          >
            <div className="spinner" />
            <svg className="btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" y1="12" x2="3" y2="12"/>
            </svg>
            <span className="btn-text">Sign In</span>
          </button>

        </form>

        <div className="demo-info">
          <span className="demo-title">Credenciais de demonstração:</span>
          <span className="demo-creds">
            User: <button onClick={fillUser}>joao@email.com / 123456</button>
            &nbsp;|&nbsp;
            Admin: <button onClick={fillAdmin}>admin / admin123</button>
          </span>
        </div>

        <div className="login-register">
          <span>Não tem uma conta?</span>
          <button onClick={() => navigate("/register")}>Cadastrar</button>
        </div>
      </div>

      <div className="login-footer">
        <p>
          Esta é uma plataforma de simulação para fins educacionais apenas.<br />
          Nenhum dinheiro real está envolvido.
        </p>
      </div>

    </div>
  )
}