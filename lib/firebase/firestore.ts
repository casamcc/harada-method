import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './config';
import { ChartData } from '@/types';

const COLLECTION_NAME = 'harada-users'; // Distinct collection for Harada Method data
const CHART_DOC_ID = 'main-chart'; // Single chart per user for now

/**
 * Save chart data to Firestore
 */
export const saveChart = async (userId: string, chartData: ChartData): Promise<void> => {
  if (!db) {
    console.warn('Firestore not initialized (likely during build)');
    return;
  }
  
  try {
    const docRef = doc(db, COLLECTION_NAME, userId, 'charts', CHART_DOC_ID);
    
    await setDoc(docRef, {
      ...chartData,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(), // Will only set on first create
    }, { merge: true });

    console.log('Chart saved successfully to Firestore');
  } catch (error) {
    console.error('Error saving chart to Firestore:', error);
    throw error;
  }
};

/**
 * Load chart data from Firestore
 */
export const loadChart = async (userId: string): Promise<ChartData | null> => {
  if (!db) {
    console.warn('Firestore not initialized (likely during build)');
    return null;
  }
  
  try {
    const docRef = doc(db, COLLECTION_NAME, userId, 'charts', CHART_DOC_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      // Remove Firestore metadata
      const { createdAt, updatedAt, ...chartData } = data;
      console.log('Chart loaded successfully from Firestore');
      return chartData as ChartData;
    } else {
      console.log('No chart found in Firestore');
      return null;
    }
  } catch (error) {
    console.error('Error loading chart from Firestore:', error);
    throw error;
  }
};

/**
 * Subscribe to real-time chart updates
 */
export const subscribeToChart = (
  userId: string,
  onUpdate: (chartData: ChartData | null) => void,
  onError?: (error: Error) => void
): Unsubscribe => {
  if (!db) {
    console.warn('Firestore not initialized (likely during build)');
    return () => {}; // Return no-op unsubscribe
  }
  
  const docRef = doc(db, COLLECTION_NAME, userId, 'charts', CHART_DOC_ID);

  return onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const { createdAt, updatedAt, ...chartData } = data;
        onUpdate(chartData as ChartData);
      } else {
        onUpdate(null);
      }
    },
    (error) => {
      console.error('Error in Firestore subscription:', error);
      if (onError) onError(error);
    }
  );
};

/**
 * Migrate data from localStorage to Firestore
 */
export const migrateFromLocalStorage = async (userId: string): Promise<boolean> => {
  try {
    const localData = localStorage.getItem('harada-chart-data');
    if (!localData) {
      console.log('No localStorage data to migrate');
      return false;
    }

    const chartData: ChartData = JSON.parse(localData);
    await saveChart(userId, chartData);
    
    console.log('Successfully migrated data from localStorage to Firestore');
    return true;
  } catch (error) {
    console.error('Error migrating from localStorage:', error);
    return false;
  }
};

