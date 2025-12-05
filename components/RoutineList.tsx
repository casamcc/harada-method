import React from 'react';
import { ChartData } from '../types';
import { CheckSquare, Square } from 'lucide-react';

interface RoutineListProps {
  data: ChartData;
}

export const RoutineList: React.FC<RoutineListProps> = ({ data }) => {
  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Routine Check Sheet</h2>
        <p className="text-slate-500 mt-2">Transforming "{data.mainGoal || 'Goal'}" into daily actions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.pillars.map((pillar, idx) => {
          // Filter out empty tasks
          const activeTasks = pillar.tasks.filter(t => t.trim().length > 0);
          
          if (!pillar.title && activeTasks.length === 0) return null;

          return (
            <div key={pillar.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-slate-200">
              <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center">
                <h3 className="font-semibold text-slate-700 uppercase tracking-wide text-sm">
                  {idx + 1}. {pillar.title || "Untitled Pillar"}
                </h3>
                <span className="text-xs text-slate-400 font-mono">{activeTasks.length} Tasks</span>
              </div>
              <div className="p-4">
                {activeTasks.length > 0 ? (
                  <ul className="space-y-3">
                    {activeTasks.map((task, taskIdx) => (
                      <li key={taskIdx} className="flex items-start gap-3 group">
                        <button className="text-slate-300 hover:text-indigo-500 transition-colors mt-0.5">
                          <Square className="w-5 h-5" />
                        </button>
                        <span className="text-slate-600 group-hover:text-slate-900 transition-colors text-sm">
                          {task}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400 italic text-center py-4">No tasks defined yet.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};