import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'

export default function Register() {
  const navigate  = useNavigate()
  const [form, setForm]     = useState({ nombre: '', email: '', password: '', confirmar: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmar) {
      setError('Las contraseñas no coinciden')
      return
    }
    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }
    setLoading(true)
    try {
      const { data } = await authAPI.register({
        nombre:   form.nombre,
        email:    form.email,
        password: form.password,
      })
      localStorage.setItem('token',  data.token)
      localStorage.setItem('nombre', data.nombre)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al crear la cuenta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-grid flex items-center justify-center px-4 relative overflow-hidden">

      {/* Decoraciones */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 -left-24 w-80 h-80 bg-green-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 -right-24 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10 py-8">

        {/* Logo */}
        <div className="text-center mb-8 anim-fadeup">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl
                          bg-green-500 shadow-2xl shadow-green-500/40 mb-4">
            <span className="text-3xl">🌱</span>
          </div>
          <h1 className="font-bold text-3xl tracking-tight">
            Agro<span className="text-green-400">Cultivos</span>
          </h1>
          <p className="text-white/40 mt-2 font-medium">Crea tu cuenta y empieza a sembrar</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8 anim-fadeup anim-delay-1">
          <h2 className="text-xl font-bold mb-1">Crear cuenta</h2>
          <p className="text-white/40 text-sm mb-6">Es gratis y solo toma un momento</p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/15 border border-red-500/30
                            text-red-400 text-sm font-medium flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label">Nombre completo</label>
              <input type="text" required placeholder="Juan Pérez" className="input-field"
                value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Correo electrónico</label>
              <input type="email" required placeholder="tu@email.com" className="input-field"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Contraseña</label>
              <input type="password" required placeholder="Mínimo 6 caracteres" className="input-field"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Confirmar contraseña</label>
              <input type="password" required placeholder="Repite tu contraseña" className="input-field"
                value={form.confirmar} onChange={e => setForm({ ...form, confirmar: e.target.value })} />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Creando cuenta...
                </span>
              ) : 'Crear mi cuenta'}
            </button>
          </form>

          <p className="text-center text-white/40 text-sm mt-6">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-green-400 font-semibold hover:text-green-300 transition-colors">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
