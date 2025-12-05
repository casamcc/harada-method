"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChartData, ViewMode } from '@/types';
import { MandalaChart } from '@/components/MandalaChart';
import { RoutineList } from '@/components/RoutineList';
import { RoutineCheckSheet } from '@/components/RoutineCheckSheet';
import { LayoutGrid, ListTodo, Download, RotateCcw, ClipboardCheck, Cloud, CloudOff } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { useAuth } from '@/lib/firebase/AuthContext';
import { saveChart, loadChart, migrateFromLocalStorage } from '@/lib/firebase/firestore';

// Initial Empty State
const createEmptyChart = (): ChartData => ({
    mainGoal: '',
    pillars: Array.from({ length: 8 }, () => ({
        id: crypto.randomUUID(),
        title: '',
        tasks: Array(8).fill('')
    })),
    criticalTasks: [],
    completionLog: {}
});

const SHOHEI_TEMPLATE: ChartData = {
    mainGoal: "Drafted #1 by 8 Teams",
    pillars: [
        { id: "p0", title: "Control", tasks: ["Eliminate anxiety", "Improve body usage", "Strengthen release point", "Release point stability", "Axis stability", "Unstable postures", "Stride", "Lower body strength"] },
        { id: "p1", title: "Sharpness", tasks: ["Late break", "Slider usage", "Curveball", "Fastball rotation", "Splitter", "Forkball", "Wrist strength", "Finger sensation"] },
        { id: "p2", title: "Speed 160km/h", tasks: ["Shoulder mobility", "Lower body training", "Core rotation", "Pylometrics", "Weight training", "Sprint training", "Shoulder strength", "Nutrition"] },
        { id: "p3", title: "Moral/Personality", tasks: ["Be loved", "Plan ahead", "Grateful", "Sensitivity", "Trustworthy", "Persistence", "Positive thinking", "Respect others"] },
        { id: "p4", title: "Mental", tasks: ["Clear goals", "Don't be swayed", "Win against self", "Calmness", "Ambition", "Head high when losing", "Atmosphere", "Analysis"] },
        { id: "p5", title: "Humanity", tasks: ["Sensitivity", "Thoughtfulness", "Gratitude", "Respect", "Compassion", "Responsibility", "Trust", "Politeness"] },
        { id: "p6", title: "Luck", tasks: ["Pick up trash", "Use equipment with care", "Greeting", "Clean room", "Positive attitude", "Read books", "Support referees", "Believe in self"] },
        { id: "p7", title: "Body Building", tasks: ["Supplements", "Flexibility", "Stamina", "Meal timing", "High protein", "Sleep quality", "Hydration", "Recovery"] },
    ],
    criticalTasks: [
        { pillarIndex: 6, taskIndex: 0 }, // Pick up trash
        { pillarIndex: 6, taskIndex: 2 }, // Greeting
        { pillarIndex: 7, taskIndex: 3 }, // Meal timing
        { pillarIndex: 2, taskIndex: 7 }, // Nutrition
        { pillarIndex: 6, taskIndex: 5 }, // Read books
    ],
    completionLog: {}
};

const App: React.FC = () => {
    const { user, loading: authLoading } = useAuth();
    const [data, setData] = useState<ChartData>(createEmptyChart());
    const [mode, setMode] = useState<ViewMode>('chart');
    const [mounted, setMounted] = useState(false);
    const [saving, setSaving] = useState(false);
    const [syncStatus, setSyncStatus] = useState<'synced' | 'saving' | 'offline'>('synced');
    const [showMigrationPrompt, setShowMigrationPrompt] = useState(false);
    const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Load data from Firestore when user is authenticated
    useEffect(() => {
        if (!user || !mounted) return;

        const loadData = async () => {
            try {
                // Try loading from Firestore first
                const firestoreData = await loadChart(user.uid);
                
                if (firestoreData) {
                    // Data exists in Firestore
                    setData(firestoreData);
                    setSyncStatus('synced');
                } else {
                    // No Firestore data, check localStorage
                    const localData = localStorage.getItem('harada-chart-data');
                    if (localData) {
                        // Prompt user to migrate
                        setShowMigrationPrompt(true);
                        const parsed = JSON.parse(localData);
                        if (!parsed.criticalTasks) parsed.criticalTasks = [];
                        if (!parsed.completionLog) parsed.completionLog = {};
                        setData(parsed);
                    }
                }
            } catch (error) {
                console.error('Error loading data:', error);
                // Fallback to localStorage
                const localData = localStorage.getItem('harada-chart-data');
                if (localData) {
                    try {
                        const parsed = JSON.parse(localData);
                        if (!parsed.criticalTasks) parsed.criticalTasks = [];
                        if (!parsed.completionLog) parsed.completionLog = {};
                        setData(parsed);
                        setSyncStatus('offline');
                    } catch (e) {
                        console.error("Failed to parse saved data");
                    }
                }
            }
        };

        loadData();
    }, [user, mounted]);

    // Initial mount
    useEffect(() => {
        setMounted(true);
    }, []);

    // Debounced save to Firestore
    const debouncedSave = useCallback(async (chartData: ChartData) => {
        if (!user) return;

        // Clear existing timeout
        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }

        // Set new timeout
        saveTimeoutRef.current = setTimeout(async () => {
            setSaving(true);
            setSyncStatus('saving');
            try {
                await saveChart(user.uid, chartData);
                // Also save to localStorage as backup
                localStorage.setItem('harada-chart-data', JSON.stringify(chartData));
                setSyncStatus('synced');
            } catch (error) {
                console.error('Error saving to Firestore:', error);
                // Fallback to localStorage
                localStorage.setItem('harada-chart-data', JSON.stringify(chartData));
                setSyncStatus('offline');
            } finally {
                setSaving(false);
            }
        }, 2000); // Wait 2 seconds after last change
    }, [user]);

    // Save when data changes
    useEffect(() => {
        if (mounted && user) {
            debouncedSave(data);
        }
    }, [data, mounted, user, debouncedSave]);

    // Handle migration from localStorage to Firestore
    const handleMigrate = async () => {
        if (!user) return;
        
        try {
            setSaving(true);
            setSyncStatus('saving');
            const success = await migrateFromLocalStorage(user.uid);
            if (success) {
                setShowMigrationPrompt(false);
                setSyncStatus('synced');
                alert('Data successfully migrated to cloud storage!');
            }
        } catch (error) {
            console.error('Migration error:', error);
            alert('Failed to migrate data. Your data is still safe in localStorage.');
            setSyncStatus('offline');
        } finally {
            setSaving(false);
        }
    };

    const handleExportPDF = async () => {
        const id = mode === 'chart' ? 'mandala-container' : 'root';
        const element = document.getElementById(id);

        if (mode !== 'chart') {
            alert("Please switch to Grid View for the best PDF export result.");
            return;
        }

        if (!element) return;

        try {
            const canvas = await html2canvas(element, { scale: 2, useCORS: true });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
            });
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save('my-harada-chart.pdf');
        } catch (e) {
            console.error("Export failed", e);
            alert("Export failed, please try again.");
        }
    };

    const loadExample = () => {
        if (window.confirm("This will overwrite your current chart with Shohei Ohtani's example. Continue?")) {
            setData(SHOHEI_TEMPLATE);
        }
    }

    const resetChart = () => {
        if (window.confirm("Are you sure you want to clear the entire chart?")) {
            setData(createEmptyChart());
        }
    }

    if (authLoading || !mounted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading your Harada Method chart...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            {/* Migration Prompt */}
            {showMigrationPrompt && (
                <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-white border border-indigo-200 rounded-lg shadow-lg p-4 max-w-md">
                    <div className="flex items-start gap-3">
                        <Cloud className="text-indigo-600 flex-shrink-0 mt-1" size={24} />
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-900 mb-1">Migrate to Cloud Storage?</h3>
                            <p className="text-sm text-slate-600 mb-3">
                                We found data in your browser. Would you like to sync it to the cloud so you can access it from any device?
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleMigrate}
                                    disabled={saving}
                                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-medium disabled:opacity-50"
                                >
                                    {saving ? 'Migrating...' : 'Yes, Migrate'}
                                </button>
                                <button
                                    onClick={() => setShowMigrationPrompt(false)}
                                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-sm font-medium"
                                >
                                    Not Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 md:gap-4">
                        <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg">
                            H
                        </div>
                        <div>
                            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900">Ohtani Vision</h1>
                            <p className="text-[10px] md:text-xs text-slate-500 hidden sm:block">Harada Method Goal Setting Tool</p>
                        </div>
                        {/* Sync Status Indicator */}
                        <div className="hidden md:flex items-center gap-1 text-xs">
                            {syncStatus === 'synced' && <Cloud size={14} className="text-green-600" />}
                            {syncStatus === 'saving' && <Cloud size={14} className="text-yellow-600 animate-pulse" />}
                            {syncStatus === 'offline' && <CloudOff size={14} className="text-slate-400" />}
                            <span className="text-slate-500">
                                {syncStatus === 'synced' && 'Synced'}
                                {syncStatus === 'saving' && 'Saving...'}
                                {syncStatus === 'offline' && 'Offline'}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setMode('chart')}
                            className={`p-2 rounded-lg transition-all ${mode === 'chart' ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50'}`}
                            title="Grid View"
                        >
                            <LayoutGrid size={20} />
                        </button>
                        <button
                            onClick={() => setMode('list')}
                            className={`p-2 rounded-lg transition-all ${mode === 'list' ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50'}`}
                            title="Full List"
                        >
                            <ListTodo size={20} />
                        </button>
                        <button
                            onClick={() => setMode('routine')}
                            className={`p-2 rounded-lg transition-all ${mode === 'routine' ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50'}`}
                            title="Critical 10 Check Sheet"
                        >
                            <ClipboardCheck size={20} />
                        </button>
                        <div className="w-px h-6 bg-slate-200 mx-1" />
                        <button
                            onClick={handleExportPDF}
                            className="flex items-center gap-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                            <Download size={16} />
                            <span className="hidden sm:inline">Export</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto py-8 px-2 md:px-4">
                {mode === 'chart' && (
                    <div id="mandala-container" className="animate-in fade-in duration-500">
                        <div className="text-center mb-6 px-4">
                            <h2 className="text-3xl font-bold text-slate-800 mb-2">{data.mainGoal || "What is your dream?"}</h2>
                            <p className="text-slate-500 max-w-lg mx-auto text-sm">
                                Start by entering your main goal in the center pink box. Then, fill in the 8 pillars around it.
                            </p>
                        </div>
                        <MandalaChart data={data} onChange={setData} />
                    </div>
                )}

                {mode === 'list' && (
                    <div className="animate-in slide-in-from-bottom-4 duration-500">
                        <RoutineList data={data} />
                    </div>
                )}

                {mode === 'routine' && (
                    <div className="animate-in slide-in-from-bottom-4 duration-500">
                        <RoutineCheckSheet data={data} onChange={setData} />
                    </div>
                )}
            </main>

            {/* Footer / Controls */}
            <footer className="bg-white border-t border-slate-200 py-6">
                <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
                    <p>© {new Date().getFullYear()} Harada Method Tool • Cloud Sync Enabled</p>
                    <div className="flex items-center gap-4">
                        <button onClick={loadExample} className="hover:text-indigo-600 underline">Load "Shohei Ohtani" Example</button>
                        <button onClick={resetChart} className="flex items-center gap-1 hover:text-red-600 transition-colors">
                            <RotateCcw size={14} /> Reset
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default App;
