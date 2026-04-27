import { useState } from 'react'
import { recomAPI, historialAPI } from '../services/api'
import CultivoCard from '../components/CultivoCard'

const ESPACIOS = [
  { val: 'Maceta', label: '🪴 Maceta', desc: 'Balcón, terraza o interior' },
  { val: 'Tierra', label: '🌍 Tierra',  desc: 'Jardín o campo abierto' },
  { val: 'Ambos',  label: '✨ Ambos',   desc: 'Tengo ambas opciones' },
]
const CICLOS = [
  { val: '2-3 meses', label: '2 – 3 meses', desc: 'Cosecha rápida' },
  { val: '3-4 meses', label: '3 – 4 meses', desc: 'Ciclo estándar' },
]

export default function Dashboard() {
  const nombre = localStorage.getItem('nombre') || 'Usuario'

  const [espacio,      setEspacio]     = useState('')
  const [ciclo,        setCiclo]       = useState('')
  const [modoAuto,     setModoAuto]    = useState(true)
  const [climaManual,  setClimaManual] = useState({ temperatura: '', humedad: '', clima: '' })

  const [resultado,    setResultado]   = useState(null)
  const [climaInfo,    setClimaInfo]   = useState(null)
  const [loading,      setLoading]     = useState(false)
  const [error,        setError]       = useState('')
  const [guardado,     setGuardado]    = useState(false)

  async function handleRecomendar() {
    if (!espacio || !ciclo) { setError('Por favor elige el espacio y el ciclo de cultivo.'); return }
    if (!modoAuto && (!climaManual.temperatura || !climaManual.humedad || !climaManual.clima)) {
      setError('Por favor completa todas las condiciones del clima.'); return
    }
    setError(''); setLoading(true); setResultado(null); setGuardado(false)

    try {
      let data
      if (modoAuto) {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000 })
        )
        const resp = await recomAPI.auto({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          espacio,
          ciclo_meses: ciclo,
        })
        data = resp.data
        setClimaInfo(data.clima_detectado)
      } else {
        const resp = await recomAPI.manual({
          ...climaManual,
          espacio,
          ciclo_meses: ciclo,
        })
        data = resp.data
        setClimaInfo(null)
      }
      setResultado(data.recomendaciones)

      // Guardar historial automáticamente
      try {
        await historialAPI.guardar({
          temperatura: climaManual.temperatura || climaInfo?.temperatura_c + '°C' || 'Auto',
          humedad:     climaManual.humedad     || climaInfo?.humedad_pct + '%'  || 'Auto',
          clima:       climaManual.clima        || climaInfo?.condicion          || 'Auto',
          espacio, ciclo_meses: ciclo,
          cultivos: data.recomendaciones,
        })
        setGuardado(true)
      } catch (_) { /* historial opcional */ }

    } catch (err) {
      if (err.code === 1) setError('Necesitas permitir el acceso a tu ubicación para el modo automático.')
      else setError(err.response?.data?.detail || 'Error al obtener recomendaciones.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">

      {/* Hero */}
      <div className="mb-10 anim-fadeup">
        <p className="text-green-400 font-semibold text-sm uppercase tracking-widest mb-2">
          ¡Hola, {nombre}! 👋
        </p>
        <h1 className="text-4xl font-black tracking-tight leading-tight">
          ¿Qué puedes{' '}
          <span className="shimmer-text">sembrar hoy?</span>
        </h1>
        <p className="text-white/40 mt-3 text-lg">
          Cuéntanos tu espacio y el sistema encontrará los cultivos ideales para ti.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

        {/* ── Panel de configuración ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Modo de clima */}
          <div className="glass-card p-5 anim-fadeup anim-delay-1">
            <h2 className="text-sm font-bold text-white/60 uppercase tracking-widest mb-4">
              🌦️ Condiciones climáticas
            </h2>
            <div className="flex rounded-xl overflow-hidden border border-white/10 mb-4">
              {[
                { auto: true,  label: '📡 Automático' },
                { auto: false, label: '✏️ Manual' },
              ].map(({ auto, label }) => (
                <button key={label}
                  onClick={() => setModoAuto(auto)}
                  className={`flex-1 py-2.5 text-sm font-semibold transition-all duration-200
                    ${modoAuto === auto
                      ? 'bg-green-500 text-white shadow-inner'
                      : 'text-white/40 hover:text-white/70 hover:bg-white/5'}`}>
                  {label}
                </button>
              ))}
            </div>

            {modoAuto ? (
              <div className="bg-green-500/10 border border-green-500/25 rounded-xl p-4 text-center">
                <div className="text-2xl mb-1">📡</div>
                <p className="text-sm text-green-300 font-medium">Detecta tu clima automáticamente</p>
                <p className="text-xs text-white/40 mt-1">Usará tu ubicación GPS para consultar temperatura, humedad y condición del cielo en tiempo real.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="field-label">Temperatura</label>
                  <select className="select-field"
                    value={climaManual.temperatura}
                    onChange={e => setClimaManual({ ...climaManual, temperatura: e.target.value })}>
                    <option value="">Seleccionar...</option>
                    <option value="Baja (15-20°C)">🌡️ Baja — 15 a 20 °C</option>
                    <option value="Media (20-25°C)">🌡️ Media — 20 a 25 °C</option>
                    <option value="Alta (25-35°C)">🌡️ Alta — 25 a 35 °C</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Humedad</label>
                  <select className="select-field"
                    value={climaManual.humedad}
                    onChange={e => setClimaManual({ ...climaManual, humedad: e.target.value })}>
                    <option value="">Seleccionar...</option>
                    <option value="Baja (<50%)">💧 Baja — menos del 50%</option>
                    <option value="Media (50-70%)">💧 Media — 50 a 70%</option>
                    <option value="Alta (>70%)">💧 Alta — más del 70%</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Condición del cielo</label>
                  <select className="select-field"
                    value={climaManual.clima}
                    onChange={e => setClimaManual({ ...climaManual, clima: e.target.value })}>
                    <option value="">Seleccionar...</option>
                    <option value="Soleado">☀️ Soleado</option>
                    <option value="Nublado">⛅ Nublado</option>
                    <option value="Lluvioso">🌧️ Lluvioso</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Espacio */}
          <div className="glass-card p-5 anim-fadeup anim-delay-2">
            <h2 className="text-sm font-bold text-white/60 uppercase tracking-widest mb-4">
              📦 Espacio disponible
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {ESPACIOS.map(({ val, label, desc }) => (
                <button key={val} onClick={() => setEspacio(val)}
                  className={`p-3 rounded-xl border text-center transition-all duration-200
                    ${espacio === val
                      ? 'bg-green-500/25 border-green-500/60 text-white shadow-lg shadow-green-500/10'
                      : 'bg-white/3 border-white/10 text-white/60 hover:border-white/25 hover:text-white/80'}`}>
                  <div className="text-xl mb-1">{label.split(' ')[0]}</div>
                  <div className="text-xs font-bold">{label.split(' ')[1]}</div>
                  <div className="text-[10px] text-white/40 mt-0.5 leading-tight">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Ciclo */}
          <div className="glass-card p-5 anim-fadeup anim-delay-3">
            <h2 className="text-sm font-bold text-white/60 uppercase tracking-widest mb-4">
              📅 Tiempo para cosechar
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {CICLOS.map(({ val, label, desc }) => (
                <button key={val} onClick={() => setCiclo(val)}
                  className={`p-4 rounded-xl border text-left transition-all duration-200
                    ${ciclo === val
                      ? 'bg-green-500/25 border-green-500/60 text-white'
                      : 'bg-white/3 border-white/10 text-white/60 hover:border-white/25 hover:text-white/80'}`}>
                  <div className="font-bold text-sm">{label}</div>
                  <div className="text-[11px] text-white/40 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-500/15 border border-red-500/30
                            text-red-400 text-sm font-medium flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Botón principal */}
          <button onClick={handleRecomendar} disabled={loading}
            className="btn-primary w-full text-base py-4 disabled:opacity-50 disabled:cursor-not-allowed anim-fadeup anim-delay-4">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Analizando condiciones...
              </span>
            ) : '🔍 Obtener recomendaciones'}
          </button>
        </div>

        {/* ── Panel de resultados ── */}
        <div className="lg:col-span-3">

          {/* Estado: vacío */}
          {!resultado && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 anim-fadein">
              <div className="text-7xl mb-4 anim-float">🌾</div>
              <h3 className="text-xl font-bold text-white/60 mb-2">
                Todo listo para sembrar
              </h3>
              <p className="text-white/30 max-w-xs">
                Configura tus condiciones en el panel izquierdo y el sistema IA te recomendará los mejores cultivos
              </p>
            </div>
          )}

          {/* Estado: cargando */}
          {loading && (
            <div className="h-full flex flex-col items-center justify-center text-center py-20">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-full border-4 border-green-500/20 animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center text-4xl">🌱</div>
              </div>
              <p className="text-white/60 font-medium animate-pulse">Consultando condiciones climáticas...</p>
              <p className="text-white/30 text-sm mt-1">Analizando el mejor cultivo para ti</p>
            </div>
          )}

          {/* Estado: resultado */}
          {resultado && (
            <div className="anim-fadein">
              {/* Info del clima detectado */}
              {climaInfo && (
                <div className="glass-card p-4 mb-5 flex items-center gap-4 border-green-500/20 anim-fadeup">
                  <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center text-xl flex-shrink-0">
                    📡
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-green-400/70 uppercase tracking-widest mb-1">
                      Clima detectado — {climaInfo.ciudad}
                    </p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm text-white/80">🌡️ {climaInfo.temperatura_c}°C</span>
                      <span className="text-sm text-white/80">💧 {climaInfo.humedad_pct}%</span>
                      <span className="text-sm text-white/80">☁️ {climaInfo.condicion}</span>
                    </div>
                  </div>
                  {guardado && (
                    <span className="text-xs text-green-400 font-medium flex items-center gap-1 flex-shrink-0">
                      ✅ Guardado
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-black">Cultivos recomendados</h2>
                  <p className="text-white/40 text-sm">{resultado.length} opciones encontradas para tu entorno</p>
                </div>
              </div>

              <div className="space-y-4">
                {resultado.map((c, i) => (
                  <CultivoCard key={c.cultivo} {...c} delay={i * 100} />
                ))}
              </div>

              <button onClick={() => { setResultado(null); setClimaInfo(null); setGuardado(false) }}
                className="btn-outline w-full mt-5">
                🔄 Nueva consulta
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
