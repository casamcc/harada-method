export interface ChartData {
  mainGoal: string;
  // Pillars are indexed 0-7, corresponding to the surrounding cells of the center grid
  // 0: TL, 1: TC, 2: TR, 3: ML, 4: MR, 5: BL, 6: BC, 7: BR
  pillars: PillarData[];
  // References to the selected "Critical 10" tasks
  criticalTasks: CriticalTaskRef[];
  // Log of completed tasks: Key is date (YYYY-MM-DD), Value is array of task IDs (e.g., "0-1")
  completionLog: Record<string, string[]>;
}

export interface PillarData {
  id: string;
  title: string;
  // Tasks are indexed 0-7, similar layout to pillars
  tasks: string[]; 
}

export interface CriticalTaskRef {
  pillarIndex: number;
  taskIndex: number;
}

// Maps the linear index (0-8) of a 3x3 grid to the Pillar Index (0-7)
// The center cell (index 4) is skipped in this mapping
export const GRID_TO_PILLAR_MAP: Record<number, number> = {
  0: 0, 1: 1, 2: 2,
  3: 3,       5: 4,
  6: 5, 7: 6, 8: 7
};

// Inverse map for lookup
export const PILLAR_TO_GRID_MAP: Record<number, number> = {
  0: 0, 1: 1, 2: 2,
  3: 3,       4: 5,
  5: 6, 6: 7, 7: 8
};

export type ViewMode = 'chart' | 'list' | 'routine';
