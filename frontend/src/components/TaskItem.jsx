import { useState } from 'react';
import { format } from 'date-fns';
import { Clock, Tag as TagIcon, AlertCircle, Edit2, CheckCircle2, Trash2 } from 'lucide-react';

const TaskItem = ({ task, onToggleStatus, onDelete, onEdit }) => {
  const [isSelected, setIsSelected] = useState(false);
  const isCompleted = task.status === 'completed';
  
  // Priority Colors
  const priorityColors = {
    high: 'bg-rose-100 text-rose-700 border-rose-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    low: 'bg-emerald-100 text-emerald-700 border-emerald-200'
  };

  const isOverdue = !isCompleted && task.due_date && new Date(task.due_date) < new Date(new Date().setHours(0,0,0,0));

  return (
    <div className={`p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start justify-between border-b border-slate-100 last:border-0 hover:bg-slate-50/80 transition-colors ${isCompleted ? 'opacity-60' : ''}`}>
      
      <div className="flex items-start gap-4 flex-1">
        <input 
          type="checkbox" 
          checked={isSelected}
          onChange={() => setIsSelected(!isSelected)}
          className="mt-1.5 w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shadow-sm transition-all"
        />
        
        <div className="flex-1">
          <h4 className={`text-lg font-semibold text-slate-800 mb-1 ${isCompleted ? 'line-through text-slate-500' : ''}`}>
            {task.title}
          </h4>
          
          {task.description && (
            <p className="text-slate-500 text-sm mb-3 line-clamp-2">
              {task.description}
            </p>
          )}
          
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border uppercase tracking-wider ${priorityColors[task.priority]}`}>
              {task.priority || 'Medium'}
            </span>
            
            {task.category_name && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-semibold border border-slate-200">
                <TagIcon size={12} />
                {task.category_name}
              </span>
            )}
            
            {task.due_date && (
              <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${isOverdue ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                {isOverdue ? <AlertCircle size={12} /> : <Clock size={12} />}
                {isOverdue ? 'Overdue: ' : 'Due: '}
                {format(new Date(task.due_date + 'T00:00:00'), 'MMM dd, yyyy')}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-start sm:justify-end w-full sm:w-auto pl-9 sm:pl-0 gap-2 min-h-[36px]">
         {/* Edit/Delete/Complete Actions Only shown if selected */}
         {isSelected && (
           <div className="flex items-center gap-2 animate-in slide-in-from-right-2 fade-in duration-200">
             <button 
               onClick={() => {
                 onToggleStatus(task.id, isCompleted ? 'pending' : 'completed');
                 setIsSelected(false);
               }}
               className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors shadow-sm ${isCompleted ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
             >
               <CheckCircle2 size={14} />
               {isCompleted ? 'Reopen' : 'Finish'}
             </button>
             
             <button 
               onClick={() => {
                 onEdit(task);
                 setIsSelected(false);
               }}
               className="flex items-center gap-1.5 text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
             >
               <Edit2 size={14} />
               Edit
             </button>

             <button 
               onClick={() => {
                 onDelete(task.id);
                 setIsSelected(false);
               }}
               className="flex items-center gap-1.5 text-xs font-medium bg-rose-50 text-rose-700 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
             >
               <Trash2 size={14} />
               Delete
             </button>
           </div>
         )}
      </div>
      
    </div>
  );
};

export default TaskItem;
