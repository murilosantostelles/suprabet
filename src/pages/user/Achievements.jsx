import { useState, useEffect, useRef } from "react"
import { useAuth } from "../../../hooks/useAuth"
import { getBetsByUser } from "../../services/betsServices"
import { getAchievementsComProgresso, verificarConquistas } from "../../services/achievementsService"
import "./Achievements.css"

// Ícones SVG mapeados por key da conquista
const ICONES = {
  primeiros_passos: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  apostador_carteirinha: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  veterano: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  sortudo: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  em_chamas: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  ),
  imparavel: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  apostador_ousado: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
      <path d="M9.5 9a3 3 0 0 1 5 1c0 2-3 3-3 3" />
    </svg>
  ),
  tudo_ou_nada: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 8h.01M12 12h.01M8 16h.01M16 16h.01M8 8h.01" />
    </svg>
  ),
  milionario: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  ),
}

const ICONE_BLOQUEADO = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
)

export default function Achievements() {
  const { user } = useAuth()
  const [conquistas, setConquistas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  const jaVerificou = useRef(false)

  useEffect(() => {
    if (user && !jaVerificou.current) {
      jaVerificou.current = true
      carregarConquistas()
    }
  }, [user])

  async function carregarConquistas() {
    try {
      setCarregando(true)
      const bets = await getBetsByUser(user.id)

      // Sincroniza: desbloqueia conquistas já cumpridas que ainda não foram registradas
      await verificarConquistas(user.id, bets)

      const dados = await getAchievementsComProgresso(user.id, bets)
      setConquistas(dados)
    } catch {
      setErro("Não foi possível carregar as conquistas.")
    } finally {
      setCarregando(false)
    }
  }

  const totalDesbloqueadas = conquistas.filter((c) => c.desbloqueada).length
  const percentualGeral = conquistas.length > 0
    ? Math.round((totalDesbloqueadas / conquistas.length) * 100)
    : 0

  return (
    <div className="conquistas">
      <div className="conquistas-header">
        <h1 className="conquistas-titulo">Conquistas</h1>
        <p className="conquistas-subtitulo">Acompanhe seu progresso e desbloqueie medalhas</p>
      </div>

      {carregando && (
        <div className="estado-centro">
          <p className="estado-texto">Carregando conquistas...</p>
        </div>
      )}

      {erro && (
        <div className="estado-centro">
          <p className="estado-erro">{erro}</p>
        </div>
      )}

      {!carregando && !erro && (
        <>
          {/* Barra de progresso geral */}
          <div className="progresso-geral">
            <div className="progresso-geral-topo">
              <div>
                <p className="progresso-geral-titulo">Progresso Geral</p>
                <p className="progresso-geral-subtitulo">
                  {totalDesbloqueadas} de {conquistas.length} conquistas desbloqueadas
                </p>
              </div>
              <span className="progresso-geral-percentual">{percentualGeral}%</span>
            </div>
            <div className="barra-fundo">
              <div className="barra-preenchida" style={{ width: `${percentualGeral}%` }} />
            </div>
          </div>

          {/* Grid de conquistas */}
          <div className="conquistas-grid">
            {conquistas.map((conquista) => (
              <div
                key={conquista.id}
                className={`conquista-card ${conquista.desbloqueada ? "desbloqueada" : "bloqueada"}`}
              >
                <div className="conquista-card-topo">
                  <div className={`conquista-icone ${conquista.desbloqueada ? "icone-ativo" : "icone-bloqueado"}`}>
                    {conquista.desbloqueada
                      ? (ICONES[conquista.key] || ICONE_BLOQUEADO)
                      : ICONE_BLOQUEADO}
                  </div>
                  {conquista.desbloqueada && (
                    <span className="badge-desbloqueada">Desbloqueada</span>
                  )}
                </div>

                <h3 className="conquista-nome">{conquista.title}</h3>
                <p className="conquista-descricao">{conquista.description}</p>

                {conquista.desbloqueada ? (
                  <div className="conquista-completa">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                    Conquista Concluída
                  </div>
                ) : (
                  <div className="conquista-progresso">
                    <div className="progresso-info">
                      <span className="progresso-label">Progresso</span>
                      <span className="progresso-percentual">{conquista.progresso}%</span>
                    </div>
                    <div className="barra-fundo">
                      <div className="barra-preenchida" style={{ width: `${conquista.progresso}%` }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}