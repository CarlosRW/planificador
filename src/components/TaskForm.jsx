import { useState, useEffect } from 'react';

export default function TaskForm({ onAddTask, editingTask, onUpdateTask, onCancelEdit }) {
  const [name, setName] = useState("");
  const [percentage, setPercentage] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    if (editingTask) {
      setName(editingTask.name);
      setPercentage(editingTask.percentage);
      
      // VALIDACIÓN: Solo formatear si existe una fecha válida
      if (editingTask.dueDate) {
        try {
          const dateObj = editingTask.dueDate.seconds 
            ? new Date(editingTask.dueDate.seconds * 1000) 
            : new Date(editingTask.dueDate);
          setDueDate(dateObj.toISOString().split('T')[0]);
        } catch (e) {
          setDueDate("");
        }
      }
    } else {
      setName(""); setPercentage(""); setDueDate("");
    }
  }, [editingTask]);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Guardamos la fecha como objeto Date para Firebase
    const data = { 
      name, 
      percentage: parseFloat(percentage), 
      dueDate: new Date(dueDate).getTime() // Guardamos timestamp para evitar líos de zona horaria
    };
    
    editingTask ? onUpdateTask({ ...editingTask, ...data }) : onAddTask(data);
    setName(""); setPercentage(""); setDueDate("");
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">
        {editingTask ? "✏️ Editando Entrega" : "🎯 Nueva Entrega"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" placeholder="Nombre (ej: Proyecto Final)" value={name} onChange={e => setName(e.target.value)} required 
          className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-700 outline-none focus:border-pink-300 font-medium" />
        
        <div className="grid grid-cols-2 gap-3">
          <input type="number" placeholder="Valor %" value={percentage} onChange={e => setPercentage(e.target.value)} required 
            className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-700 outline-none focus:border-pink-300 font-medium" />
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required 
            className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-400 outline-none focus:border-pink-300 font-medium" />
        </div>

        <div className="flex gap-2 pt-2">
          <button type="submit" className="flex-1 py-3 rounded-xl font-bold text-white bg-pink-500 hover:bg-pink-600 transition-colors shadow-sm">
            {editingTask ? "Guardar Cambios" : "Agregar a la lista"}
          </button>
          {editingTask && (
            <button type="button" onClick={onCancelEdit} className="px-4 py-3 bg-slate-100 rounded-xl text-slate-500 font-bold hover:bg-slate-200 transition-colors">Cancelar</button>
          )}
        </div>
      </form>
    </div>
  );
}