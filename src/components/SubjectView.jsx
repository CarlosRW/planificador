import { useState } from 'react';
import TaskForm from './TaskForm';

export default function SubjectView({ subject, onBack, onUpdateTasks }) {
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('todos'); // todos, pendientes, entregados

  const getDays = (date) => {
    const diff = new Date(date) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const earned = subject.tasks.reduce((a, t) => a + (t.percentage * (t.gradeObtained / 100 || 0)), 0);

  const filteredTasks = subject.tasks.filter(t => {
    if (filter === 'pendientes') return !t.isSubmitted;
    if (filter === 'entregados') return t.isSubmitted;
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <button onClick={onBack} className="text-slate-400 hover:text-pink-500 font-bold text-xs uppercase tracking-widest flex items-center gap-2 transition-colors">
        ← Volver
      </button>

      {/* BARRA DE PROGRESO DE LA CLASE (0-100 con marca en 70) */}
      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">{subject.name}</h2>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Nota Actual del Curso</p>
            <p className="text-4xl font-black text-pink-600">{earned.toFixed(1)}<span className="text-lg text-slate-300">/100</span></p>
          </div>
        </div>
        
        <div className="relative h-6 bg-slate-50 rounded-full border border-slate-100 p-1">
          {/* Marca del 70 */}
          <div className="absolute left-[70%] top-0 bottom-0 w-0.5 bg-pink-200 z-10 flex flex-col items-center">
             <span className="text-[8px] font-bold text-pink-300 mt-7">META 70</span>
          </div>
          {/* Progreso real */}
          <div 
            className={`h-full rounded-full transition-all duration-1000 shadow-sm ${earned >= 70 ? 'bg-green-400' : 'bg-pink-400'}`}
            style={{ width: `${earned}%` }}
          ></div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[320px,1fr] gap-8 items-start">
        <aside className="space-y-4 sticky top-24">
          <TaskForm 
            onAddTask={(t) => onUpdateTasks([...subject.tasks, { ...t, id: Date.now(), gradeObtained: null, isSubmitted: false, isReviewed: false }])}
            editingTask={editingTask}
            onUpdateTask={(t) => { onUpdateTasks(subject.tasks.map(x => x.id === t.id ? t : x)); setEditingTask(null); }}
            onCancelEdit={() => setEditingTask(null)}
          />
        </aside>

        <section className="space-y-4">
          {/* Filtros Internos */}
          <div className="flex bg-slate-100/50 p-1 rounded-xl w-fit border border-slate-100">
            {['todos', 'pendientes', 'entregados'].map(f => (
              <button key={f} onClick={() => setFilter(f)} 
                className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${filter === f ? 'bg-white text-pink-600 shadow-sm' : 'text-slate-400'}`}>
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredTasks.map(task => {
              const days = getDays(task.dueDate);
              const isUrgent = days >= 0 && days <= 1 && !task.isSubmitted;

              return (
                <div key={task.id} className={`bg-white p-5 rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-center gap-4 ${task.isSubmitted ? 'border-slate-100 opacity-60' : 'border-slate-200 shadow-sm'}`}>
                  <div className="flex-1 w-full">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-slate-800">{task.name}</h4>
                      {isUrgent && <span className="text-sm animate-bounce" title="¡Vence pronto!">⚠️</span>}
                    </div>
                    <div className="flex gap-3">
                      <span className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">{task.percentage}%</span>
                      <span className={`text-[10px] font-bold uppercase ${days < 0 ? 'text-slate-300' : isUrgent ? 'text-rose-500 font-black' : 'text-slate-400'}`}>
                        {days === 0 ? "Vence hoy 🔥" : days < 0 ? "Finalizado" : `Faltan ${days} días`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <button onClick={() => onUpdateTasks(subject.tasks.map(t => t.id === task.id ? { ...t, isSubmitted: !t.isSubmitted } : t))} 
                      className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${task.isSubmitted ? 'bg-green-500 text-white shadow-sm' : 'bg-white text-slate-400 border border-slate-200 hover:border-pink-200'}`}>
                      {task.isSubmitted ? "Enviado ✓" : "Enviar"}
                    </button>

                    {task.isSubmitted && (
                      <button onClick={() => onUpdateTasks(subject.tasks.map(t => t.id === task.id ? { ...t, isReviewed: !t.isReviewed } : t))} 
                        className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${task.isReviewed ? 'bg-indigo-500 text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>
                        {task.isReviewed ? "Revisado" : "Pendiente"}
                      </button>
                    )}

                    {task.isReviewed && (
                      <input type="number" placeholder="--" className="w-12 p-2 text-center bg-white border border-pink-100 rounded-lg text-pink-600 font-bold text-sm outline-none focus:ring-1 focus:ring-pink-300"
                        value={task.gradeObtained ?? ""} onChange={e => {
                          const val = e.target.value === "" ? null : parseFloat(e.target.value);
                          onUpdateTasks(subject.tasks.map(x => x.id === task.id ? { ...x, gradeObtained: val } : x));
                        }} />
                    )}

                    <div className="flex gap-2 ml-2 border-l border-slate-200 pl-3">
                      <button onClick={() => setEditingTask(task)} className="text-slate-300 hover:text-amber-500 transition-colors">✏️</button>
                      <button onClick={() => { if(window.confirm("¿Borrar?")) onUpdateTasks(subject.tasks.filter(t => t.id !== task.id)) }} className="text-slate-300 hover:text-rose-500 transition-colors">🗑️</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}