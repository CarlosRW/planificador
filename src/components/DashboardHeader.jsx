export default function DashboardHeader({ totalGained, onLogout }) {
  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-50 py-4 px-6">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            Study<span className="text-xl font-bold text-pink-500">Flow 🌸</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Promedio Global</span>
            <span className="text-lg font-black text-pink-600">{(totalGained || 0).toFixed(1)}%</span>
          </div>
          
          {/* Botón de Salir añadido */}
          <button 
            onClick={onLogout}
            className="p-2.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-xl border border-slate-100 transition-colors text-xs font-bold"
            title="Cerrar Sesión"
          >
            Log Out
          </button>
        </div>
      </div>
    </header>
  );
}