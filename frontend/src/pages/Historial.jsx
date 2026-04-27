import { useState, useEffect } from 'react'
import { historialAPI } from '../services/api'

const EMOJIS = {
  'Tomate':'🍅','Cebolla':'🧅','Lechuga':'🥬','Zanahoria':'🥕','Rábano':'🌱',
  'Pepino':'🥒','Fréjol':'🫘','Cilantro':'🌿','Espinaca':'🥗','Pimiento':'🫑',
  'Col / Repollo':'🥦','Maíz':'🌽','Acelga':'🥬','Perejil':'🌿','Arveja':'🫛',
  'Zapallo':'🎃','Brócoli':'🥦','Coliflor':'🥦','Melloco':'🌱','Papa':'🥔',
  'Berenjena':'🍆','Albahaca':'🌿','Menta':'🌿',
}

function formatFecha(str) {
  const d = new Date(str)
  return d.toLocaleDateString('es-EC', { day:'2-digit', month:'short', year:'numeric',
    hour:'2-digit', minute:'2-digit' })
}

export default function Historial() {
  const [consultas, setConsultas] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')
  const [expandido, setExpandido] = useState(null)

  useEffect(() => {
    historialAPI.misConsultas()
      .then(r => setConsultas(r.data))
      .catch(() => setError('No se pudo cargar el historial'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">

      {/* Header */}
      <div className="mb-8 anim-fadeup">
        <p className="text-green-400 font-semibold text-sm uppercase tracking-widest mb-2">📋 Registro</p>
        <h1 className="text-3xl font-black tracking-tight">Mi historial de consultas</h1>
        <p className="text-white/40 mt-2">Todas tus recomendaciones anteriores guardadas aquí.</p>
      </div>

      {/* Cargando */}
      {loading && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4 animate-pulse">🌱</div>
          <p className="text-white/40">Cargando historial...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="glass-card p-6 text-center">
          <div className="text-4xl mb-3">⚠️</div>
          <p className="text-red-400 font-medium">{error}</p>
        </div>
      )}

      {/* Vacío */}
      {!loading && !error && consultas.length === 0 && (
        <div className="glass-card p-12 text-center anim-fadeup">
          <div className="text-6xl mb-4">🌾</div>
          <h3 className="text-xl font-bold text-white/60 mb-2">Sin consultas aún</h3>
          <p className="text-white/30">Realiza tu primera recomendación y aparecerá aquí automáticamente.</p>
        </div>
      )}

      {/* Lista */}
      {!loading && consultas.length > 0 && (
        <div className="space-y-3">
          {/* Contador */}
          <div className="flex items-center justify-between mb-4 anim-fadeup">
            <span className="text-white/40 text-sm">{consultas.length} consulta{consultas.length !== 1 ? 's' : ''} registrada{consultas.length !== 1 ? 's' : ''}</span>
          </div>

          {consultas.map((c, i) => (
            <div key={c.id}
              className="glass-card overflow-hidden anim-fadeup hover:border-white/20 transition-all duration-200"
              style={{ animationDelay: `${i * 60}ms`, opacity: 0 }}>

              {/* Cabecera de consulta */}
              <button
                className="w-full p-5 flex items-center gap-4 text-left"
                onClick={() => setExpandido(expandido === c.id ? null : c.id)}>

                {/* Número */}
                <div className="w-9 h-9 rounded-lg bg-green-500/15 border border-green-500/25
                                flex items-center justify-center text-sm font-bold text-green-400 flex-shrink-0">
                  {consultas.length - i}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    {c.cultivos.slice(0, 3).map(cu => (
                      <span key={cu.cultivo} className="text-sm font-semibold text-white">
                        {EMOJIS[cu.cultivo] || '🌱'} {cu.cultivo}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs text-white/40">📍 {c.espacio}</span>
                    <span className="text-xs text-white/40">📅 {c.ciclo_meses}</span>
                    <span className="text-xs text-white/40">🌡️ {c.temperatura}</span>
                    <span className="text-xs text-white/40">☁️ {c.clima}</span>
                  </div>
                </div>

                {/* Fecha */}
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-white/30">{formatFecha(c.fecha)}</p>
                  <p className="text-xs text-white/20 mt-0.5">
                    {expandido === c.id ? '▲ Ocultar' : '▼ Ver detalles'}
                  </p>
                </div>
              </button>

              {/* Detalle expandido */}
              <div className={`overflow-hidden transition-all duration-300 ${expandido === c.id ? 'max-h-96' : 'max-h-0'}`}>
                <div className="px-5 pb-5 border-t border-white/8 pt-4">
                  <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3">
                    Cultivos recomendados en esta consulta
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {c.cultivos.map((cu, ri) => (
                      <div key={cu.cultivo}
                        className="bg-white/5 rounded-xl p-3 border border-white/8 flex items-center gap-3">
                        <span className="text-2xl">{EMOJIS[cu.cultivo] || '🌱'}</span>
                        <div>
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-sm font-bold text-white">{cu.cultivo}</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full
                              ${ri === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                                ri === 1 ? 'bg-slate-400/20 text-slate-300'  :
                                           'bg-amber-700/20 text-amber-600'}`}>
                              #{ri + 1}
                            </span>
                          </div>
                          <p className="text-xs text-green-400 font-semibold">{cu.compatibilidad}% compatible</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
