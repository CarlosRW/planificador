import { useState, useEffect } from 'react'
import { auth, db } from './firebase' 
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut 
} from 'firebase/auth'
import { doc, setDoc, onSnapshot } from 'firebase/firestore'

import DashboardHeader from './components/DashboardHeader'
import SubjectCard from './components/SubjectCard'
import SubjectView from './components/SubjectView'

// --- Dependencias para el Drag & Drop ---
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Componente envoltorio para Drag & Drop
function SortableItem({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.8 : 1,
  };
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [feedFilter, setFeedFilter] = useState('todos');
  const [loading, setLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // 1. Manejo de Sesión
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Escucha de datos en tiempo real
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
      if (docSnap.exists()) {
        setSubjects(docSnap.data().subjects || []);
      }
    });
    return () => unsub();
  }, [user]);

  // 3. Función de sincronización
  const syncToCloud = async (newList) => {
    if (!user) return;
    try {
      await setDoc(doc(db, "users", user.uid), { subjects: newList });
    } catch (err) { console.error("Error al sincronizar:", err); }
  };

  const handleAuth = async (e, mode) => {
    e.preventDefault();
    try {
      if (mode === 'login') await signInWithEmailAndPassword(auth, email, password);
      else await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) { alert("Error: " + err.message); }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      const oldIndex = subjects.findIndex((i) => i.id === active.id);
      const newIndex = subjects.findIndex((i) => i.id === over.id);
      const newList = arrayMove(subjects, oldIndex, newIndex);
      setSubjects(newList);
      syncToCloud(newList);
    }
  };

  // FIX: Función de borrado corregida para Firebase
  const clearAllData = async () => {
    if (window.confirm("⚠️ ¿Estás segura? Esto borrará TODOS tus cursos permanentemente.")) {
      if (window.confirm("ADVERTENCIA FINAL: No hay vuelta atrás. ¿Borrar todo?")) {
        await syncToCloud([]);
        setSubjects([]);
        alert("Nube limpia. ✨");
      }
    }
  };

  // FIX: Promedio Global sin NaN
  const globalTotal = subjects.length > 0 
    ? subjects.reduce((acc, s) => {
        const gained = s.tasks?.reduce((a, t) => a + (t.percentage * ((t.gradeObtained || 0) / 100)), 0) || 0;
        return acc + gained;
      }, 0) / subjects.length 
    : 0;

  const allTasks = subjects.flatMap(s => s.tasks.map(t => ({ ...t, subjectName: s.name })));
  const getFilteredTasks = () => {
    let filtered = [...allTasks];
    if (feedFilter === 'pendientes') filtered = allTasks.filter(t => !t.isSubmitted);
    if (feedFilter === 'entregados') filtered = allTasks.filter(t => t.isSubmitted && !t.isReviewed);
    if (feedFilter === 'revisados') filtered = allTasks.filter(t => t.isReviewed);
    
    return filtered.sort((a, b) => {
      if (a.isSubmitted !== b.isSubmitted) return a.isSubmitted ? 1 : -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black text-pink-300 animate-pulse">CARGANDO NUBE...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FFFBFB] flex items-center justify-center p-6">
        <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-pink-50 max-w-md w-full text-center">
          <span className="text-6xl">🌸</span>
          <h1 className="text-4xl font-black text-pink-950 mt-6 mb-2">Study Flow</h1>
          <p className="text-slate-400 font-medium mb-10">Tu espacio para organizar y respirar.</p>
          <div className="space-y-4">
            <input type="email" placeholder="Email" className="w-full p-5 bg-pink-50/50 rounded-2xl outline-none focus:ring-2 focus:ring-pink-200 font-bold" onChange={e => setEmail(e.target.value)} />
            <input type="password" placeholder="Contraseña" className="w-full p-5 bg-pink-50/50 rounded-2xl outline-none focus:ring-2 focus:ring-pink-200 font-bold" onChange={e => setPassword(e.target.value)} />
            <div className="flex gap-4 pt-6">
              <button onClick={e => handleAuth(e, 'login')} className="flex-1 bg-pink-600 text-white py-5 rounded-2xl font-black shadow-lg hover:bg-pink-700 transition-all">ENTRAR</button>
              <button onClick={e => handleAuth(e, 'signup')} className="flex-1 border-2 border-pink-100 text-pink-600 py-5 rounded-2xl font-black hover:bg-pink-50 transition-all">REGISTRAR</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBFC] pb-32 font-sans text-slate-900">
      <DashboardHeader totalGained={globalTotal} onLogout={() => signOut(auth)} />

      <main className="max-w-6xl mx-auto p-6 mt-4">
        {!activeId ? (
          <div className="space-y-12">
            <div className="relative bg-white p-10 rounded-[3rem] border border-pink-50 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
              <div>
                <h2 className="text-4xl font-black text-pink-950">¡Hola! 🌸</h2>
                <p className="text-slate-400 font-medium italic mt-1">Sincronizado en la nube.</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => {
                  const name = prompt("Nombre del curso:");
                  if(name) syncToCloud([...subjects, { id: Date.now(), name: name.toUpperCase(), tasks: [] }]);
                }} className="bg-pink-600 text-white px-10 py-5 rounded-[2rem] font-black shadow-xl hover:-translate-y-1 transition-all text-xs uppercase tracking-widest">
                  + Nuevo Curso
                </button>
                <button onClick={clearAllData} className="bg-rose-50 text-rose-400 p-5 rounded-[1.5rem] hover:bg-rose-100 transition-colors" title="Borrar todo">
                  🗑️
                </button>
              </div>
            </div>
            
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <SortableContext items={subjects.map(s => s.id)} strategy={rectSortingStrategy}>
                  {subjects.map(s => (
                    <SortableItem key={s.id} id={s.id}>
                      <SubjectCard subject={s} onClick={() => setActiveId(s.id)} onDelete={() => syncToCloud(subjects.filter(x => x.id !== s.id))} />
                    </SortableItem>
                  ))}
                </SortableContext>
              </div>
            </DndContext>

            <div className="bg-white p-10 rounded-[3.5rem] border border-pink-50 shadow-sm">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-xl font-black text-pink-900 uppercase tracking-tighter">📅 Cronograma Global</h3>
                <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                  {['todos', 'pendientes', 'entregados', 'revisados'].map(f => (
                    <button key={f} onClick={() => setFeedFilter(f)} className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase transition-all ${feedFilter === f ? 'bg-white text-pink-600 shadow-sm' : 'text-slate-400'}`}>{f}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                {getFilteredTasks().map(task => (
                  <div key={task.id} className="flex items-center justify-between p-6 bg-white border border-slate-100 rounded-[2rem]">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center text-xl">📝</div>
                      <div>
                        <span className="text-[9px] font-black text-pink-400 uppercase tracking-widest">{task.subjectName}</span>
                        <h4 className="font-bold text-slate-800 text-lg">{task.name}</h4>
                      </div>
                    </div>
                    <div className="text-right text-[10px] font-black uppercase text-slate-400">
                      {task.isSubmitted ? "✅ Entregado" : `Pendiente`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <SubjectView 
            subject={subjects.find(s => s.id === activeId)} 
            onBack={() => setActiveId(null)} 
            onUpdateTasks={(newTasks) => syncToCloud(subjects.map(s => s.id === activeId ? { ...s, tasks: newTasks } : s))}
          />
        )}
      </main>

      <footer className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/40 backdrop-blur-xl px-12 py-4 rounded-full shadow-xl border border-white/50 text-[10px] font-black text-pink-300 uppercase tracking-[0.4em] z-50">
        Nube activa: {user.email} 🌸
      </footer>
    </div>
  )
}

export default App;