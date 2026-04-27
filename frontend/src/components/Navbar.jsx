import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Navbar() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const nombre    = localStorage.getItem('nombre') || 'Usuario'

  function cerrarSesion() {
    localStorage.removeItem('token')
    localStorage.removeItem('nombre')
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-black/30 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center
                          group-hover:bg-green-400 transition-colors shadow-lg shadow-green-500/30">
            <span className="text-lg">🌱</span>
          </div>
          <span className="font-bold text-lg tracking-tight">
            Agro<span className="text-green-400">Cultivos</span>
          </span>
        </Link>

        {/* Links centrales */}
        <div className="flex items-center gap-1">
          <Link to="/"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive('/') ? 'bg-green-500/20 text-green-400' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
            🌾 Recomendaciones
          </Link>
          <Link to="/historial"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive('/historial') ? 'bg-green-500/20 text-green-400' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
            📋 Mi Historial
          </Link>
        </div>

        {/* Usuario */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <div className="w-6 h-6 rounded-full bg-green-500/30 flex items-center justify-center text-xs">
              {nombre.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-white/80">{nombre}</span>
          </div>
          <button onClick={cerrarSesion}
            className="px-3 py-1.5 rounded-lg text-sm text-white/50 hover:text-red-400
                       hover:bg-red-500/10 border border-transparent hover:border-red-500/20
                       transition-all duration-200 font-medium">
            Salir
          </button>
        </div>

      </div>
    </nav>
  )
}
