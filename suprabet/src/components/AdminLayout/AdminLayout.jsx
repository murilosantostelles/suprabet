import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { useAuth } from "../../../hooks/useAuth"
import { useUser } from "../../context/UserContext.jsx"
import "./AdminLayout.css"

export default function AdminLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate("/login")
  }

  return (
    <div className="user-layout">
      <header className="user-header">
        <div className="header-left">
          <span className="header-logo">SupraBet Admin</span>
          <nav className="header-nav">
            <NavLink to="/admin/events" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calendar-icon lucide-calendar">
              <path d="M8 2v4"/><path d="M16 2v4"/>
              <rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>
              Eventos
            </NavLink>
            <NavLink to="/admin/users" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                Usuários
            </NavLink>
            <NavLink to="/admin/Statistics" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                Estatisticas
            </NavLink>

          </nav>
        </div>

        <div className="header-right">
          <button className="btn-logout" onClick={handleLogout}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      </header>

      <main className="user-main">
        <Outlet />
      </main>
    </div>
  )
}