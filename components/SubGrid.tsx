import React from 'react';
import { GRID_TO_PILLAR_MAP } from '../types';

interface SubGridProps {
  // Array of 9 strings representing the cells in this 3x3 grid
  cells: string[];
  // If true, this is the center block of the entire chart
  isCenterBlock?: boolean;
  // The value of the center cell (index 4)
  centerValue: string;
  // Callback when a cell changes
  onCellChange: (cellIndex: number, value: string) => void;
  // Callback when the center cell changes (only for center block)
  onCenterChange?: (value: string) => void;
  // Optional highlighting or styling
  className?: string;
  activePillarIndex?: number | null;
  // For external styling of the center cell
  centerCellClassName?: string;
  readOnlyCenter?: boolean;
}

export const SubGrid: React.FC<SubGridProps> = ({
  cells,
  isCenterBlock,
  centerValue,
  onCellChange,
  onCenterChange,
  className = "",
  activePillarIndex,
  centerCellClassName = "",
  readOnlyCenter = false
}) => {

  return (
    <div className={`grid grid-cols-3 gap-0.5 bg-gray-300 border border-gray-300 ${className}`}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((gridIndex) => {
        const isCenterCell = gridIndex === 4;

        // Determine value
        // If it's the center cell, use centerValue prop
        // Otherwise, map gridIndex to the cells array (which usually holds 8 items or 9 items depending on implementation)
        // Here, we assume 'cells' prop contains the surrounding 8 items mapped by GRID_TO_PILLAR_MAP logic if it's data
        // Let's simplify: passed 'cells' is always length 9, but index 4 is ignored/overwritten by centerValue

        let value = '';
        if (isCenterCell) {
          value = centerValue;
        } else {
          // We expect cells to be a full 9-element array for simpler rendering loops, 
          // even if index 4 is unused in the data structure passed down.
          value = cells[gridIndex];
        }

        // Determine styling
        let bgClass = "bg-white";
        if (isCenterBlock) {
          if (isCenterCell) bgClass = "bg-rose-100 font-bold text-rose-900"; // Main Goal
          else bgClass = "bg-slate-100 font-medium text-slate-800"; // Pillars
        } else {
          if (isCenterCell) bgClass = "bg-slate-100 font-medium text-slate-800"; // Pillar Title
          else bgClass = "bg-white text-gray-600 focus-within:bg-blue-50"; // Tasks
        }

        // Highlight active pillar context
        if (isCenterBlock && !isCenterCell && activePillarIndex !== null) {
          const pillarIdx = GRID_TO_PILLAR_MAP[gridIndex];
          if (pillarIdx === activePillarIndex) {
            bgClass = "bg-blue-100 ring-2 ring-inset ring-blue-400";
          }
        }

        return (
          <div key={gridIndex} className={`relative w-full h-full min-h-[60px] sm:min-h-[80px] flex flex-col`}>
            <textarea
              value={value}
              onChange={(e) => {
                if (isCenterCell) {
                  onCenterChange?.(e.target.value);
                } else {
                  onCellChange(gridIndex, e.target.value);
                }
              }}
              disabled={isCenterCell && readOnlyCenter}
              className={`w-full h-full p-0.5 sm:p-1 text-[10px] sm:text-xs md:text-sm text-center resize-none border-none outline-none flex flex-col justify-center leading-snug break-words hyphens-auto ${bgClass} ${isCenterCell ? centerCellClassName : ''} transition-colors duration-200`}
              placeholder={isCenterCell && isCenterBlock ? "MAIN GOAL" : ""}
              style={{ lineHeight: '1.2' }}
            />
          </div>
        );
      })}
    </div>
  );
};