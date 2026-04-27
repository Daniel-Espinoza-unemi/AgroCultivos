import { useState } from 'react'

const EMOJIS = {
  'Tomate':        '🍅', 'Cebolla':    '🧅', 'Lechuga':  '🥬',
  'Zanahoria':     '🥕', 'Rábano':     '🌱', 'Pepino':   '🥒',
  'Fréjol':        '🫘', 'Cilantro':   '🌿', 'Espinaca': '🥗',
  'Pimiento':      '🫑', 'Col / Repollo':'🥦','Maíz':     '🌽',
  'Acelga':        '🥬', 'Perejil':    '🌿', 'Arveja':   '🫛',
  'Zapallo':       '🎃', 'Brócoli':    '🥦', 'Coliflor': '🥦',
  'Melloco':       '🌱', 'Papa':       '🥔', 'Berenjena':'🍆',
  'Albahaca':      '🌿', 'Menta':      '🌿',
}

export default function CultivoCard({ cultivo, compatibilidad, tiempo_cosecha, riego, abono, descripcion, delay = 0 }) {
  const [expanded, setExpanded] = useState(false)
  const emoji = EMOJIS[cultivo] || '🌱'

  const pctColor =
    compatibilidad >= 66 ? 'from-green-500 to-emerald-400' :
    compatibilidad >= 33 ? 'from-yellow-500 to-amber-400'  :
                           'from-orange-500 to-red-400'

  const badge =
    compatibilidad >= 66 ? { text: 'Alta compatibilidad',  cls: 'bg-green-500/20 text-green-400  border-green-500/30' } :
    compatibilidad >= 33 ? { text: 'Buena compatibilidad', cls: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'} :
                           { text: 'Compatible',           cls: 'bg-orange-500/20 text-orange-400 border-orange-500/30'}

  return (
    <div
      className="glass-card glow-hover anim-fadeup overflow-hidden
                 transition-all duration-300 hover:border-green-500/30 cursor-pointer"
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Cabecera */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-green-500/15 border border-green-500/25
                            flex items-center justify-center text-3xl anim-float">
              {emoji}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">{cultivo}</h3>
              <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.cls}`}>
                {badge.text}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black text-green-400">{compatibilidad}%</span>
          </div>
        </div>

        {/* Barra de compatibilidad */}
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mb-5">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${pctColor} transition-all duration-1000`}
            style={{ width: `${compatibilidad}%` }}
          />
        </div>

        {/* Info rápida */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: '⏱️', label: 'Cosecha',  val: tiempo_cosecha },
            { icon: '💧', label: 'Riego',    val: riego },
            { icon: '🌿', label: 'Abono',    val: abono },
          ].map(({ icon, label, val }) => (
            <div key={label} className="bg-white/5 rounded-xl p-3 text-center border border-white/8">
              <div className="text-lg mb-1">{icon}</div>
              <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-0.5">{label}</div>
              <div className="text-xs font-semibold text-white/80 leading-tight">{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Descripción expandible */}
      <div className={`overflow-hidden transition-all duration-300 ${expanded ? 'max-h-40' : 'max-h-0'}`}>
        <div className="px-6 pb-5 border-t border-white/8 pt-4">
          <p className="text-sm text-white/60 leading-relaxed">{descripcion}</p>
        </div>
      </div>

      <div className="px-6 pb-3 flex justify-center">
        <span className="text-xs text-white/25 font-medium">
          {expanded ? '▲ Ocultar detalles' : '▼ Ver descripción'}
        </span>
      </div>
    </div>
  )
}
