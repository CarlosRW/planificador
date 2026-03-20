export default function SubjectCard({ subject, onClick, onDelete }) {
  const earned = subject.tasks.reduce((a, t) => a + (t.percentage * (t.gradeObtained / 100 || 0)), 0);
  const isPassed = earned >= 70;

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`¿Segura de eliminar ${subject.name}?`)) onDelete();
  };

  return (
    <div onClick={onClick} className="group cursor-pointer bg-white rounded-[2rem] p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 hover:border-pink-200 transition-all hover:shadow-pink-100/50 relative overflow-hidden">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-800 tracking-tight">{subject.name}</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            {subject.tasks.length} entregas totales
          </p>
        </div>
        <button onClick={handleDelete} className="text-slate-200 hover:text-rose-400 transition-colors p-1 text-sm">🗑️</button>
      </div>
      
      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-[10px] font-black text-pink-300 uppercase">Acumulado</p>
            <p className={`text-3xl font-black ${isPassed ? 'text-green-500' : 'text-slate-800'}`}>
              {earned.toFixed(1)}%
            </p>
          </div>
          <div className="text-right pb-1">
            <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${isPassed ? 'bg-green-50 text-green-600' : 'bg-pink-50 text-pink-500'}`}>
              {isPassed ? 'APROBADO' : `FALTA ${Math.max(0, 70 - earned).toFixed(1)}`}
            </span>
          </div>
        </div>

        {/* Barra de Progreso Minimalista */}
        <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden border border-slate-100">
          <div 
            className={`h-full transition-all duration-1000 ${isPassed ? 'bg-green-400' : 'bg-pink-400'}`}
            style={{ width: `${Math.min(100, (earned / 100) * 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}