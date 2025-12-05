import React, { useState } from 'react';
import { ChartData, GRID_TO_PILLAR_MAP, PILLAR_TO_GRID_MAP } from '../types';
import { SubGrid } from './SubGrid';

interface MandalaChartProps {
  data: ChartData;
  onChange: (newData: ChartData) => void;
}

export const MandalaChart: React.FC<MandalaChartProps> = ({ data, onChange }) => {
  const [focusedBlock, setFocusedBlock] = useState<number | null>(null); // For mobile "zoom" potentially

  const handleMainGoalChange = (newGoal: string) => {
    onChange({ ...data, mainGoal: newGoal });
  };

  const handlePillarTitleChange = (pillarIndex: number, newTitle: string) => {
    const newPillars = [...data.pillars];
    newPillars[pillarIndex] = { ...newPillars[pillarIndex], title: newTitle };
    onChange({ ...data, pillars: newPillars });
  };

  const handleTaskChange = (pillarIndex: number, taskGridIndex: number, newValue: string) => {
    // taskGridIndex is 0..8 (excluding 4). We need to map it to the tasks array 0..7
    // Using the same map logic: grid index 0->task 0, grid index 1->task 1... grid index 5->task 4...
    
    // Reverse lookup or direct check
    const taskIndex = GRID_TO_PILLAR_MAP[taskGridIndex];
    if (taskIndex === undefined) return; // Should be center cell, handled elsewhere

    const newPillars = [...data.pillars];
    const newTasks = [...newPillars[pillarIndex].tasks];
    newTasks[taskIndex] = newValue;
    newPillars[pillarIndex] = { ...newPillars[pillarIndex], tasks: newTasks };
    onChange({ ...data, pillars: newPillars });
  };

  // Helper to construct the 9-cell array for a pillar's tasks block
  const getCellsForPillarBlock = (pillarIndex: number) => {
    const tasks = data.pillars[pillarIndex].tasks;
    // Map tasks 0..7 back to grid positions 0..8
    const cells = new Array(9).fill('');
    Object.entries(GRID_TO_PILLAR_MAP).forEach(([gridIdxStr, taskIdx]) => {
      cells[parseInt(gridIdxStr)] = tasks[taskIdx] || '';
    });
    return cells;
  };

  // Helper for Center Block cells
  const getCellsForCenterBlock = () => {
    const cells = new Array(9).fill('');
    Object.entries(GRID_TO_PILLAR_MAP).forEach(([gridIdxStr, pillarIdx]) => {
      cells[parseInt(gridIdxStr)] = data.pillars[pillarIdx].title;
    });
    return cells;
  };

  // Render logic: 3x3 layout of SubGrids
  // Block Mapping:
  // 0 1 2
  // 3 4 5
  // 6 7 8
  // Block 4 is CENTER.
  // Others map to pillars using GRID_TO_PILLAR_MAP logic.
  
  const renderBlock = (blockIndex: number) => {
    const isCenterBlock = blockIndex === 4;

    if (isCenterBlock) {
      return (
        <div className="relative h-full flex flex-col" key={blockIndex}>
          <SubGrid
            className="flex-1 shadow-lg z-10 ring-1 ring-slate-900/10"
            cells={getCellsForCenterBlock()}
            isCenterBlock={true}
            centerValue={data.mainGoal}
            onCenterChange={handleMainGoalChange}
            onCellChange={(gridIndex, val) => {
              const pillarIdx = GRID_TO_PILLAR_MAP[gridIndex];
              handlePillarTitleChange(pillarIdx, val);
            }}
            centerCellClassName="text-base sm:text-lg font-bold shadow-inner"
          />
        </div>
      );
    }

    // Outer Blocks
    const pillarIndex = GRID_TO_PILLAR_MAP[blockIndex];
    if (pillarIndex === undefined) return null; // Should not happen
    
    const pillarData = data.pillars[pillarIndex];

    return (
      <div className="relative h-full flex flex-col" key={blockIndex}>
        <SubGrid
          className="flex-1 opacity-95 hover:opacity-100 transition-opacity"
          cells={getCellsForPillarBlock(pillarIndex)}
          isCenterBlock={false}
          centerValue={pillarData.title}
          onCenterChange={() => {}} // Read only in outer blocks
          readOnlyCenter={true}
          onCellChange={(gridIndex, val) => handleTaskChange(pillarIndex, gridIndex, val)}
        />
      </div>
    );
  };

  return (
    <div className="w-full max-w-[1000px] mx-auto p-1 sm:p-2 md:p-4">
      <div className="grid grid-cols-3 gap-1 sm:gap-2 md:gap-4 bg-slate-200 border-2 sm:border-4 border-slate-300 p-1 sm:p-2 rounded-xl shadow-2xl">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(blockIndex => renderBlock(blockIndex))}
      </div>
    </div>
  );
};