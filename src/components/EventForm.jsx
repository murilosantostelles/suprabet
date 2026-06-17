import { useState } from "react"
import "../styles/admin.css"

export default function EventForm({ onClose, onSave, initialData }) {
  const [formData, setFormData] = useState(
    initialData || {
      title: "",
      sport: "",
      date: "",
      status: "open",
      options: [
        { label: "", odd: "", status: "pending" },
        { label: "", odd: "", status: "pending" },
      ],
      result: null,
    }
  )

  function handleChange(e) {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  function handleOptionChange(index, field, value) {
    const newOptions = [...formData.options]
    newOptions[index][field] = field === "odd" ? parseFloat(value) : value
    setFormData(prev => ({
      ...prev,
      options: newOptions,
    }))
  }

  function addOption() {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, { label: "", odd: "", status: "pending" }],
    }))
  }

  function removeOption(index) {
    setFormData(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index),
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="form-overlay">
      <div className="form-modal">
        <div className="form-header">
          <h2>Criar Evento</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Título do Evento</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Ex: Real Madrid vs Barcelona"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Esporte</label>
              <input
                type="text"
                name="sport"
                value={formData.sport}
                onChange={handleChange}
                placeholder="Ex: Futebol"
                required
              />
            </div>

            <div className="form-group">
              <label>Data & Hora</label>
              <input
                type="datetime-local"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Opções de Aposta (Odds)</label>
            <div className="options-list">
              {formData.options.map((option, index) => (
                <div key={index} className="option-row">
                  <input
                    type="text"
                    placeholder="Ex: +0.5 gols, Flamengo, Empate..."
                    value={option.label}
                    onChange={(e) =>
                      handleOptionChange(index, "label", e.target.value)
                    }
                  />
                  <input
                    type="number"
                    placeholder="Odd"
                    step="0.01"
                    value={option.odd}
                    onChange={(e) =>
                      handleOptionChange(index, "odd", e.target.value)
                    }
                  />
                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      className="btn-remove"
                      onClick={() => removeOption(index)}
                    >
                      Remover
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={addOption}
            >
              + Adicionar Opção
            </button>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Criar Evento
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
