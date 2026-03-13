import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LogOut, LayoutDashboard, CheckCircle, Clock, 
  ListTodo, Plus, Calendar, Tag, AlertCircle, Menu
} from 'lucide-react';
import api from '../services/api';
import TaskItem from '../components/TaskItem';
import NewTaskModal from '../components/NewTaskModal';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalTasks: 0, doneToday: 0, overdue: 0 });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, tasksRes] = await Promise.all([
        api.get('/tasks/dashboard'),
        api.get('/tasks')
      ]);
      setStats(statsRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleTaskSaved = (savedTask) => {
    // Re-fetch everything to ensure proper ordering and exact dashboard metric sync
    fetchDashboardData();
  };

  const openNewTaskModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleToggleTaskStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchDashboardData(); // Refresh UI to sync stats 
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchDashboardData(); // Refresh UI
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col h-screen sticky top-0">
        <div className="p-6 pb-2 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-600/30 font-bold text-white tracking-tighter italic">
            PT 
          </div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">ProTasker</span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 mt-4 px-3">Overview</div>
          
          <button className="w-full flex items-center gap-3 px-3 py-2.5 bg-indigo-50 text-indigo-700 rounded-xl font-medium transition-colors">
            <LayoutDashboard size={20} />
            Dashboard
          </button>
          
          <button className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-medium transition-colors">
            <ListTodo size={20} />
            All Tasks
          </button>

          <button className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-medium transition-colors">
            <Calendar size={20} />
            Upcoming
          </button>

          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 mt-8 px-3">Categories</div>
          {/* Static Mock Categories for aesthetics */}
          <button className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-medium transition-colors">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
            Work
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-medium transition-colors">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
            Personal
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:bg-red-50 hover:text-red-700 rounded-xl font-medium transition-colors"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-20 bg-white/70 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-6 sm:px-10 flex items-center justify-between">
            <div className="flex h-full items-center">
               <button className="md:hidden mr-4 text-slate-600">
                 <Menu size={24} />
               </button>
               <h1 className="text-2xl font-bold text-slate-800">Welcome Back 👋</h1>
            </div>
            
            <div className="flex items-center">
              <button 
                 onClick={openNewTaskModal}
                 className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-5 rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 transform active:scale-95"
              >
                 <Plus size={18} />
                 <span className="hidden sm:inline">New Task</span>
              </button>
            </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 p-6 sm:px-10 py-8 overflow-y-auto w-full max-w-6xl mx-auto">
           {/* Stat Cards */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {/* Total Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-500">Total Tasks</h3>
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                       <ListTodo size={20} />
                    </div>
                 </div>
                 <div className="text-4xl font-bold text-slate-800">{stats.totalTasks}</div>
                 <div className="text-sm font-medium text-slate-400 mt-2">All active and completed</div>
              </div>

              {/* Done Today Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                 <div className="flex items-center justify-between mb-4 relative z-10">
                    <h3 className="font-semibold text-slate-500">Done Today</h3>
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                       <CheckCircle size={20} />
                    </div>
                 </div>
                 <div className="text-4xl font-bold text-slate-800 relative z-10">{stats.doneToday}</div>
                 <div className="text-sm font-medium text-emerald-600 mt-2 relative z-10 bg-emerald-50 w-fit px-2 py-0.5 rounded-md">Great job! 🎉</div>
              </div>

              {/* Overdue Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-500">Overdue Tasks</h3>
                    <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                       <AlertCircle size={20} />
                    </div>
                 </div>
                 <div className="text-4xl font-bold text-slate-800">{stats.overdue}</div>
                 <div className="text-sm font-medium text-rose-500 mt-2 bg-rose-50 w-fit px-2 py-0.5 rounded-md">Needs attention</div>
              </div>
           </div>

           {/* Tasks List Area */}
           <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                 <h2 className="text-xl font-bold text-slate-800 tracking-tight">Recent Tasks</h2>
              </div>
              
              <div>
                 {loading ? (
                    <div className="p-10 flex justify-center flex-col items-center text-slate-500">
                      <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                      <p>Loading your tasks...</p>
                    </div>
                 ) : tasks.length === 0 ? (
                    <div className="p-10 flex flex-col items-center text-slate-500 text-center">
                       <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                          <CheckCircle className="text-slate-300 w-8 h-8" />
                       </div>
                       <p className="font-medium text-slate-600 mb-2">You have no tasks yet.</p>
                       <p className="text-sm">Click "New Task" above to get started.</p>
                    </div>
                 ) : (
                    <div className="flex flex-col">
                      {tasks.map(task => (
                        <TaskItem 
                          key={task.id} 
                          task={task} 
                          onToggleStatus={handleToggleTaskStatus}
                          onDelete={handleDeleteTask}
                          onEdit={handleEditTask}
                        />
                      ))}
                    </div>
                 )}
              </div>
           </div>
        </div>
      </main>

      {/* Overlays */}
      <NewTaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onTaskSaved={handleTaskSaved}
        taskToEdit={taskToEdit}
      />
    </div>
  );
};

export default Dashboard;
