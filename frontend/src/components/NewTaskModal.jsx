import { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Loader2, PlusCircle } from 'lucide-react';
import api from '../services/api';

const NewTaskModal = ({ isOpen, onClose, onTaskSaved, taskToEdit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  
  const [categories, setCategories] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      if (taskToEdit) {
        setTitle(taskToEdit.title);
        setDescription(taskToEdit.description || '');
        setPriority(taskToEdit.priority || 'medium');
        setDueDate(taskToEdit.due_date ? taskToEdit.due_date.split('T')[0] : '');
        setCategoryId(taskToEdit.category_id || '');
      } else {
        // Reset form on open
        setTitle('');
        setDescription('');
        setPriority('medium');
        setDueDate('');
        setCategoryId('');
      }
      setNewCategoryName('');
      setIsCreatingCategory(false);
      setError('');
    }
  }, [isOpen, taskToEdit]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/tasks/categories/all');
      setCategories(res.data);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) return;
    
    setIsSubmitting(true);
    setError('');

    try {
      let finalCategoryId = categoryId;

      if (isCreatingCategory && newCategoryName.trim()) {
        const catRes = await api.post('/tasks/categories/new', { name: newCategoryName.trim() });
        finalCategoryId = catRes.data.id;
      }

      const payload = {
        title,
        description,
        priority,
        due_date: dueDate || null,
        category_id: finalCategoryId || null
      };

      if (taskToEdit) {
        const res = await api.put(`/tasks/${taskToEdit.id}`, payload);
        onTaskSaved(res.data);
      } else {
        const res = await api.post('/tasks', payload);
        onTaskSaved(res.data);
      }
      onClose();
    } catch (err) {
      setError(`Failed to ${taskToEdit ? 'update' : 'create'} task. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-800">{taskToEdit ? 'Edit Task' : 'Create New Task'}</h2>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1 flex items-center gap-1">Task Title <span className="text-rose-500">*</span></label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-700 font-medium transition-all"
                placeholder="What needs to be done?"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Description (Optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-600 text-sm resize-none transition-all"
                placeholder="Add more details about this task..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-700 text-sm font-medium transition-all appearance-none cursor-pointer"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Due Date</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500">
                    <CalendarIcon size={16} />
                  </div>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-700 text-sm font-medium transition-all cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
               <div className="flex items-center justify-between mb-2">
                 <label className="block text-sm font-semibold text-slate-700 ml-1">Category</label>
                 <button 
                   type="button" 
                   onClick={() => setIsCreatingCategory(!isCreatingCategory)}
                   className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                 >
                   {isCreatingCategory ? 'Select existing' : <><PlusCircle size={14}/> New Category</>}
                 </button>
               </div>
               
               {isCreatingCategory ? (
                 <input
                   type="text"
                   value={newCategoryName}
                   onChange={(e) => setNewCategoryName(e.target.value)}
                   className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-700 text-sm font-medium transition-all"
                   placeholder="e.g. Finances, Health..."
                   required={isCreatingCategory}
                 />
               ) : (
                 <select
                   value={categoryId}
                   onChange={(e) => setCategoryId(e.target.value)}
                   className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-700 text-sm font-medium transition-all appearance-none cursor-pointer"
                 >
                   <option value="">No category (Inbox)</option>
                   {categories.map(cat => (
                     <option key={cat.id} value={cat.id}>{cat.name}</option>
                   ))}
                 </select>
               )}
            </div>
          </div>

          <div className="mt-8 flex gap-3 justify-end border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-xl transition-all flex items-center gap-2 transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (taskToEdit ? 'Save Changes' : 'Save Task')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewTaskModal;
