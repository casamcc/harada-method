import { Timestamp } from 'firebase/firestore';
import { ChartData } from '@/types';

// Firestore document structure
export interface FirestoreChartData extends ChartData {
  userId: string;
  chartId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// For creating new charts
export type CreateChartData = Omit<FirestoreChartData, 'userId' | 'chartId' | 'createdAt' | 'updatedAt'>;



