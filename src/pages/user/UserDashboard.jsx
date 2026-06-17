import { useState, useEffect } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useUser } from "../../context/UserContext";
import { getOpenEvents, getAvailableSports } from "../../services/eventsService";
import { placeBet } from "../../services/betsServices";
import "./UserDashboard.css"

export default function UserDashboard() {
  const { user } = useAuth()
  const { balance, updateBalance } = useUser()

  const [eventos, setEventos] = useState([])
  const [esportes, setEsportes] = useState([])
  const [esporteSelecionado, setEsporteSelecionado] = useState("Todos")
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  // Estado do modal
  const [modalAberto, setModalAberto] = useState(false)
  const [eventoSelecionado, setEventoSelecionado] = useState(null)
  const [opcaoSelecionada, setOpcaoSelecionada] = useState(null)
  const [valorAposta, setValorAposta] = useState("")
  const [enviando, setEnviando] = useState(false)
  const [mensagem, setMensagem] = useState(null)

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

  function abrirModal(evento, opcao) {
    setEventoSelecionado(evento)
    setOpcaoSelecionada(opcao)
    setValorAposta("")
    setMensagem(null)
    setModalAberto(true)
  }

  function fecharModal() {
    setModalAberto(false)
    setEventoSelecionado(null)
    setOpcaoSelecionada(null)
    setValorAposta("")
    setMensagem(null)
  }

  const retornoPotencial =
    valorAposta && opcaoSelecionada
      ? (parseFloat(valorAposta) * opcaoSelecionada.odd).toFixed(2)
      : null

  async function handleApostar() {
    const valor = parseFloat(valorAposta)
    if (!valor || valor <= 0) {
      setMensagem({ tipo: "erro", texto: "Informe um valor válido para a aposta." })
      return
    }
    try {
      setEnviando(true)
      await placeBet({
        userId: user.id,
        eventId: eventoSelecionado.id,
        option: opcaoSelecionada.label,
        odd: opcaoSelecionada.odd,
        amount: valor,
        updateBalance,
        currentBalance: balance,
      })
      setMensagem({ tipo: "sucesso", texto: "Aposta realizada com sucesso!" })
      setTimeout(() => fecharModal(), 1500)
    } catch (e) {
      setMensagem({ tipo: "erro", texto: e.message })
    } finally {
      setEnviando(false)
    }
  }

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
        <div>
          <h1 className="dashboard-titulo">Partidas Ativas</h1>
          <p className="dashboard-subtitulo">Faça suas apostas nas partidas disponíveis</p>
        </div>
      </div>

      {/* Filtro por esporte */}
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

      {/* Conteúdo */}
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
                  <button
                    key={index}
                    className="opcao-btn"
                    onClick={() => abrirModal(evento, opcao)}
                  >
                    <span className="opcao-label">{opcao.label}</span>
                    <span className="opcao-odd">{opcao.odd.toFixed(2)}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de aposta */}
      {modalAberto && (
        <div className="modal-overlay" onClick={fecharModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-titulo">Realizar Aposta</h2>
              <button className="modal-fechar" onClick={fecharModal}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="modal-info">
              <div className="modal-info-item">
                <span className="modal-info-label">Partida</span>
                <span className="modal-info-valor">{eventoSelecionado?.title}</span>
              </div>
              <div className="modal-info-item">
                <span className="modal-info-label">Sua Seleção</span>
                <div className="modal-selecao">
                  <span className="modal-info-valor">{opcaoSelecionada?.label}</span>
                  <span className="modal-odd">{opcaoSelecionada?.odd.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="modal-campo">
              <label className="modal-campo-label">Valor da Aposta</label>
              <div className="modal-input-wrapper">
                <span className="modal-input-prefix">R$</span>
                <input
                  type="number"
                  className="modal-input"
                  placeholder="0,00"
                  min="1"
                  max={balance}
                  value={valorAposta}
                  onChange={(e) => setValorAposta(e.target.value)}
                />
              </div>
            </div>

            {retornoPotencial && (
              <div className="modal-retorno">
                <span className="modal-retorno-label">Retorno potencial:</span>
                <span className="modal-retorno-valor">
                  R$ {parseFloat(retornoPotencial).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            {mensagem && (
              <p className={`modal-mensagem ${mensagem.tipo}`}>{mensagem.texto}</p>
            )}

            <div className="modal-acoes">
              <button className="btn-cancelar" onClick={fecharModal} disabled={enviando}>
                Cancelar
              </button>
              <button className="btn-apostar" onClick={handleApostar} disabled={enviando}>
                {enviando ? "Processando..." : "Confirmar Aposta"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}