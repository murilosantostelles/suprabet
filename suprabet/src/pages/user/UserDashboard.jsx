import { useState, useEffect } from "react";
import { getOpenEvents, getAvailableSports } from "../../services/eventsService";
import "./UserDashboard.css"

export default function UserDashboard() {
  const [eventos, setEventos] = useState([])
  const [esportes, setEsportes] = useState([])
  const [esporteSelecionado, setEsporteSelecionado] = useState("Todos")
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    carregarDados()
  }, [])

  async function carregarDados() {
    try {
      setCarregando(true)
      const [eventosAbertos, listaSportes] = await Promise.all([
        getOpenEvents(),
        getAvailableSports(),
      ])
      setEventos(eventosAbertos)
      setEsportes(listaSportes)
    } catch {
      setErro("Não foi possível carregar os eventos. Tente novamente.")
    } finally {
      setCarregando(false)
    }
  }

  const eventosFiltrados =
    esporteSelecionado === "Todos"
      ? eventos
      : eventos.filter(
        (e) => e.sport.toLowerCase() === esporteSelecionado.toLowerCase()
      )

  function formatarData(dataStr) {
    const data = new Date(dataStr)
    return data.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-titulo">Partidas Ativas</h1>
        <p className="dashboard-subtitulo">Faça suas apostas nas partidas disponíveis</p>
      </div>

      <div className="filtro-esportes">
        {esportes.map((esporte) => (
          <button
            key={esporte}
            className={`filtro-btn ${esporteSelecionado === esporte ? "ativo" : ""}`}
            onClick={() => setEsporteSelecionado(esporte)}
          >
            {esporte}
          </button>
        ))}
      </div>

      {carregando && (
        <div className="estado-centro">
          <p className="estado-texto">Carregando partidas...</p>
        </div>
      )}

      {erro && (
        <div className="estado-centro">
          <p className="estado-erro">{erro}</p>
          <button className="btn-tentar" onClick={carregarDados}>Tentar novamente</button>
        </div>
      )}

      {!carregando && !erro && eventosFiltrados.length === 0 && (
        <div className="estado-centro">
          <p className="estado-texto">Nenhuma partida disponível no momento.</p>
        </div>
      )}

      {!carregando && !erro && eventosFiltrados.length > 0 && (
        <div className="eventos-grid">
          {eventosFiltrados.map((evento) => (
            <div key={evento.id} className="evento-card">
              <div className="evento-card-header">
                <span className="badge-esporte">{evento.sport}</span>
                <span className="evento-data">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  {formatarData(evento.date)}
                </span>
              </div>

              <h2 className="evento-titulo">{evento.title}</h2>

              <div className="opcoes-lista">
                {evento.options.map((opcao, index) => (
                  <button key={index} className="opcao-btn">
                    <span className="opcao-label">{opcao.label}</span>
                    <span className="opcao-odd">{opcao.odd.toFixed(2)}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}