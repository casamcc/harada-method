import React, { useState, useMemo } from 'react';
import { ChartData, CriticalTaskRef } from '../types';
import { Check, Plus, Minus, AlertCircle, Calendar, Trophy, GripVertical, ArrowUpDown } from 'lucide-react';

interface RoutineCheckSheetProps {
  data: ChartData;
  onChange: (newData: ChartData) => void;
}

type PillarFilter = 'all' | 'pillar-asc' | 'pillar-desc';

export const RoutineCheckSheet: React.FC<RoutineCheckSheetProps> = ({ data, onChange }) => {
  const [activeTab, setActiveTab] = useState<'select' | 'track'>('track');
  const [pillarSort, setPillarSort] = useState<PillarFilter>('all');
  const criticalTasks = data.criticalTasks || [];
  
  // Helper to toggle a task selection
  const toggleSelection = (pillarIndex: number, taskIndex: number) => {
    const existingIdx = criticalTasks.findIndex(
      ct => ct.pillarIndex === pillarIndex && ct.taskIndex === taskIndex
    );

    let newCriticalTasks = [...criticalTasks];
    if (existingIdx >= 0) {
      newCriticalTasks.splice(existingIdx, 1);
    } else {
      if (newCriticalTasks.length >= 10) {
        alert("The Harada Method recommends focusing on a maximum of 10 critical habits at a time.");
        return;
      }
      newCriticalTasks.push({ pillarIndex, taskIndex });
    }
    onChange({ ...data, criticalTasks: newCriticalTasks });
  };

  // Helper to generate date keys for the last 7 days + today + next 6 days
  const getDates = () => {
    const dates = [];
    const today = new Date();
    // Show previous 2 days, today, and next 4 days for a week view
    for (let i = -2; i < 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const dates = getDates();

  const toggleCompletion = (dateKey: string, taskId: string) => {
    const currentLog = data.completionLog || {};
    const daysCompleted = currentLog[dateKey] || [];
    
    let newDaysCompleted;
    if (daysCompleted.includes(taskId)) {
      newDaysCompleted = daysCompleted.filter(id => id !== taskId);
    } else {
      newDaysCompleted = [...daysCompleted, taskId];
    }

    onChange({
      ...data,
      completionLog: {
        ...currentLog,
        [dateKey]: newDaysCompleted
      }
    });
  };

  const formatDateKey = (date: Date) => date.toISOString().split('T')[0];
  const formatDisplayDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
  };
  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth();
  };

  // Drag and drop handlers (always available, updates actual order)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragStart = (originalIndex: number) => {
    setDraggedIndex(originalIndex);
  };

  const handleDragOver = (e: React.DragEvent, originalIndex: number) => {
    e.preventDefault();
    setDragOverIndex(originalIndex);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropOriginalIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropOriginalIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    // Update the actual criticalTasks array order
    const newTasks = [...criticalTasks];
    const [draggedTask] = newTasks.splice(draggedIndex, 1);
    newTasks.splice(dropOriginalIndex, 0, draggedTask);

    onChange({ ...data, criticalTasks: newTasks });
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Display tasks with optional sorting (VIEW ONLY - doesn't change data)
  const displayedTasks = useMemo(() => {
    // Map tasks with their original indices
    const tasksWithIndices = criticalTasks.map((ct, idx) => ({ ct, originalIndex: idx }));
    
    switch (pillarSort) {
      case 'pillar-asc':
        return [...tasksWithIndices].sort((a, b) => {
          const pillarA = data.pillars[a.ct.pillarIndex]?.title || '';
          const pillarB = data.pillars[b.ct.pillarIndex]?.title || '';
          return pillarA.localeCompare(pillarB);
        });
      case 'pillar-desc':
        return [...tasksWithIndices].sort((a, b) => {
          const pillarA = data.pillars[a.ct.pillarIndex]?.title || '';
          const pillarB = data.pillars[b.ct.pillarIndex]?.title || '';
          return pillarB.localeCompare(pillarA);
        });
      case 'all':
      default:
        return tasksWithIndices; // Show in original custom order
    }
  }, [criticalTasks, pillarSort, data.pillars]);

  return (
    <div className="w-full max-w-5xl mx-auto p-2 sm:p-4 space-y-6">
      
      {/* Header / Tab Switcher */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
           <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
             <Trophy className="text-amber-500" size={24} />
             Routine Check Sheet
           </h2>
           <p className="text-sm text-slate-500">Select your "Critical 10" habits and track them daily.</p>
        </div>
        
        <div className="flex p-1 bg-slate-100 rounded-lg">
           <button
             onClick={() => setActiveTab('select')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'select' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             Selection ({criticalTasks.length}/10)
           </button>
           <button
             onClick={() => setActiveTab('track')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'track' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             Tracking Sheet
           </button>
        </div>
      </div>

      {/* SELECTION VIEW */}
      {activeTab === 'select' && (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="mb-4 flex items-center gap-2 p-3 bg-blue-50 text-blue-800 text-sm rounded-lg border border-blue-100">
            <AlertCircle size={16} />
            <span>Select the tasks that will have the highest impact on your main goal. Limit: 10 items.</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.pillars.map((pillar, pIdx) => {
              if (!pillar.title) return null;
              return (
                <div key={pIdx} className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
                  <div className="bg-slate-50 p-2 border-b border-slate-200 font-semibold text-slate-700 text-xs uppercase tracking-wider">
                    {pillar.title}
                  </div>
                  <div className="divide-y divide-slate-100">
                    {pillar.tasks.map((task, tIdx) => {
                      if (!task) return null;
                      const isSelected = criticalTasks.some(ct => ct.pillarIndex === pIdx && ct.taskIndex === tIdx);
                      return (
                        <button
                          key={`${pIdx}-${tIdx}`}
                          onClick={() => toggleSelection(pIdx, tIdx)}
                          className={`w-full text-left p-3 text-sm flex items-start gap-3 transition-colors hover:bg-slate-50 ${isSelected ? 'bg-indigo-50 hover:bg-indigo-50' : ''}`}
                        >
                          <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'}`}>
                            {isSelected && <Check size={10} />}
                          </div>
                          <span className={`${isSelected ? 'text-indigo-900 font-medium' : 'text-slate-600'}`}>{task}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TRACKING VIEW */}
      {activeTab === 'track' && (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {criticalTasks.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
               <div className="bg-slate-100 p-4 rounded-full mb-4">
                 <Plus className="text-slate-400" size={32} />
               </div>
               <h3 className="text-lg font-semibold text-slate-900">No Critical Habits Selected</h3>
               <p className="text-slate-500 mb-6 max-w-sm">Go to the "Selection" tab to choose up to 10 tasks from your Mandala Chart to track daily.</p>
               <button 
                onClick={() => setActiveTab('select')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
               >
                 Select Habits
               </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="p-2 font-semibold text-slate-700 text-center w-12"></th>
                    <th className="p-4 font-semibold text-slate-700 min-w-[200px]">
                      <div className="flex items-center gap-2">
                        <span>Habit / Task</span>
                        <span className="text-[10px] text-slate-400 font-normal">(drag to reorder)</span>
                      </div>
                    </th>
                    <th className="p-4 font-semibold text-slate-700 hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        <span>Pillar</span>
                        <select
                          value={pillarSort}
                          onChange={(e) => setPillarSort(e.target.value as PillarFilter)}
                          className="ml-2 px-2 py-1 text-xs border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          title="Sort view by pillar"
                        >
                          <option value="all">My Order</option>
                          <option value="pillar-asc">A → Z</option>
                          <option value="pillar-desc">Z → A</option>
                        </select>
                      </div>
                    </th>
                    {dates.map(d => (
                      <th key={d.toISOString()} className={`p-2 text-center min-w-[60px] ${isToday(d) ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 font-medium'}`}>
                        <div className="flex flex-col items-center">
                           <span className="text-[10px] uppercase">{d.toLocaleDateString('en-US', { weekday: 'short'})}</span>
                           <span className="text-lg">{d.getDate()}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedTasks.map(({ ct, originalIndex }) => {
                    const pillar = data.pillars[ct.pillarIndex];
                    const task = pillar.tasks[ct.taskIndex];
                    const taskId = `${ct.pillarIndex}-${ct.taskIndex}`;
                    const isDragging = draggedIndex === originalIndex;
                    const isDragOver = dragOverIndex === originalIndex;
                    
                    return (
                      <tr 
                        key={taskId} 
                        draggable={true}
                        onDragStart={() => handleDragStart(originalIndex)}
                        onDragOver={(e) => handleDragOver(e, originalIndex)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, originalIndex)}
                        onDragEnd={handleDragEnd}
                        className={`transition-all cursor-move ${
                          isDragging ? 'opacity-50 bg-indigo-50' : 
                          isDragOver ? 'border-t-2 border-indigo-500' : 
                          'hover:bg-slate-50'
                        }`}
                      >
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing">
                            <GripVertical size={18} />
                          </div>
                        </td>
                        <td className="p-4 text-slate-800 font-medium">
                          {task}
                        </td>
                        <td className="p-4 text-slate-500 hidden md:table-cell text-xs uppercase tracking-wide">
                            <span className="bg-slate-100 px-2 py-1 rounded text-slate-600">{pillar.title}</span>
                        </td>
                        {dates.map(d => {
                          const dKey = formatDateKey(d);
                          const isCompleted = (data.completionLog?.[dKey] || []).includes(taskId);
                          const isCurrent = isToday(d);
                          
                          return (
                            <td key={dKey} className={`p-2 text-center ${isCurrent ? 'bg-indigo-50/30' : ''}`}>
                               <button
                                 onClick={() => toggleCompletion(dKey, taskId)}
                                 className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 mx-auto ${
                                   isCompleted 
                                    ? 'bg-indigo-500 text-white shadow-md scale-100' 
                                    : 'bg-white border-2 border-slate-200 text-transparent hover:border-indigo-300 scale-90 hover:scale-100'
                                 }`}
                               >
                                 <Check size={16} strokeWidth={3} />
                               </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="p-4 bg-slate-50 border-t border-slate-200 text-center text-xs text-slate-400">
                 💡 Tip: Drag tasks using ⋮⋮ to reorder. Use Pillar dropdown to view by category.
              </div>
            </div>
          )}
          </div>
        </div>
      )}
    </div>
  );
};
