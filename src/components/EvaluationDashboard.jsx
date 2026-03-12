import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Activity, AlertCircle, CheckCircle, Database, Play, RefreshCw, TrendingUp } from 'lucide-react';

// detect host to avoid localhost vs 127.0.0.1 issues
const host = window.location.hostname || 'localhost';
const API_BASE_URL = `http://${host}:5000/api`;

const EvaluationDashboard = () => {
    const [dataset, setDataset] = useState([]);
    const [matrix, setMatrix] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        try {
            const [datasetRes, matrixRes, statsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/dataset`),
                fetch(`${API_BASE_URL}/accuracy-matrix`),
                fetch(`${API_BASE_URL}/statistics`)
            ]);

            const datasetData = await datasetRes.json();
            const matrixData = await matrixRes.json();
            const statsData = await statsRes.json();

            setDataset(datasetData);
            setMatrix(matrixData);
            setStats(statsData);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const runEvaluation = async () => {
        setRefreshing(true);
        try {
            await fetch(`${API_BASE_URL}/run-evaluation`, { method: 'POST' });
            await fetchData();
        } catch (error) {
            console.error('Error running evaluation:', error);
            setRefreshing(false);
        }
    };

    if (loading) return <div className="flex items-center justify-center h-screen bg-slate-900 text-white">Loading Evaluation Dashboard...</div>;

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                        Shirt Design Transfer Accuracy
                    </h1>
                    <p className="text-slate-400 mt-1">Real-time performance evaluation and metrics</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => fetchData()}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
                    >
                        <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                    <button
                        onClick={runEvaluation}
                        disabled={refreshing}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors font-semibold"
                    >
                        <Play size={18} />
                        Run Evaluation
                    </button>
                </div>
            </div>

            {/* SECTION 1: Summary Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-slate-400 font-medium">Sample Count</span>
                        <Database className="text-blue-400" size={24} />
                    </div>
                    <div className="text-4xl font-bold">{stats?.total_sample_count}</div>
                    <div className="text-sm text-slate-500 mt-2">Total records in dataset</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-slate-400 font-medium">Aggregate Accuracy</span>
                        <TrendingUp className="text-emerald-400" size={24} />
                    </div>
                    <div className="text-4xl font-bold text-emerald-400">{stats?.aggregate_feature_accuracy}%</div>
                    <div className="text-sm text-slate-500 mt-2 text-emerald-900/40 font-medium">Mean(overall_score) * 100</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-slate-400 font-medium">Failure Rate</span>
                        <AlertCircle className="text-red-400" size={24} />
                    </div>
                    <div className="text-4xl font-bold text-red-400">{stats?.failure_rate}%</div>
                    <div className="text-sm text-slate-500 mt-2">Overall failure frequency</div>
                </div>
            </div>

            {/* SECTION 4: Visualization Charts Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Activity className="text-blue-400" size={20} />
                        Accuracy Trends
                    </h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats?.chart_data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <XAxis dataKey="session_id" stroke="#94a3b8" fontSize={12} />
                                <YAxis stroke="#94a3b8" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend />
                                <Line type="monotone" dataKey="overall_score" stroke="#10b981" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="iou" stroke="#3b82f6" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="ssim" stroke="#f59e0b" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <TrendingUp className="text-emerald-400" size={20} />
                        Metric Comparison (Last 10 Samples)
                    </h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats?.chart_data?.slice(-10)}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <XAxis dataKey="session_id" stroke="#94a3b8" fontSize={12} />
                                <YAxis stroke="#94a3b8" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                                />
                                <Bar dataKey="iou" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="ssim" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* SECTION 2: Accuracy Evaluation Matrix Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden mb-8">
                <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
                    <h2 className="text-xl font-bold">Accuracy Evaluation Matrix</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-800/30 text-slate-400 text-sm">
                                <th className="px-6 py-4 font-semibold">Session ID</th>
                                <th className="px-6 py-4 font-semibold">Mean IoU %</th>
                                <th className="px-6 py-4 font-semibold">Mean SSIM %</th>
                                <th className="px-6 py-4 font-semibold">Overall Score %</th>
                                <th className="px-6 py-4 font-semibold">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {matrix.map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-6 py-4 font-mono text-blue-400 font-medium">{row.session_id}</td>
                                    <td className="px-6 py-4">{(row.mean_iou * 100).toFixed(1)}%</td>
                                    <td className="px-6 py-4">{(row.mean_ssim * 100).toFixed(1)}%</td>
                                    <td className={`px-6 py-4 font-bold ${row.mean_overall >= 0.8 ? 'text-emerald-400' : row.mean_overall >= 0.65 ? 'text-amber-400' : 'text-red-400'}`}>
                                        {(row.mean_overall * 100).toFixed(1)}%
                                    </td>
                                    <td className="px-6 py-4 text-slate-400 text-sm">{new Date(row.timestamp).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* SECTION 3: Raw Dataset Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
                    <h2 className="text-xl font-bold">Raw Dataset</h2>
                    <span className="text-sm text-slate-400">{dataset.length} records found</span>
                </div>
                <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                    <table className="w-full text-left">
                        <thead className="sticky top-0 bg-slate-900 shadow-md">
                            <tr className="bg-slate-800/30 text-slate-400 text-sm">
                                <th className="px-6 py-4 font-semibold">ID</th>
                                <th className="px-6 py-4 font-semibold">Design / Shirt</th>
                                <th className="px-6 py-4 font-semibold text-center">Metrics (I/S/L)</th>
                                <th className="px-6 py-4 font-semibold">Overall</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Reason</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {dataset.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-6 py-3 text-slate-500">#{row.id}</td>
                                    <td className="px-6 py-3">
                                        <div className="flex flex-col">
                                            <span className="text-slate-100 font-medium">{row.design_name}</span>
                                            <span className="text-slate-500 text-xs italic">{row.shirt_name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3">
                                        <div className="flex justify-center gap-2 items-center">
                                            <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 text-[10px] rounded border border-blue-500/20">{row.iou.toFixed(2)}</span>
                                            <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 text-[10px] rounded border border-amber-500/20">{row.ssim.toFixed(2)}</span>
                                            <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 text-[10px] rounded border border-purple-500/20">{row.lpips.toFixed(2)}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3 font-mono font-bold">{row.overall_score.toFixed(3)}</td>
                                    <td className="px-6 py-3">
                                        {row.is_failure ? (
                                            <span className="flex items-center gap-1.5 text-red-500 font-semibold bg-red-500/10 px-2 py-1 rounded-full text-xs">
                                                <AlertCircle size={14} /> Failure
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 text-emerald-500 font-semibold bg-emerald-500/10 px-2 py-1 rounded-full text-xs">
                                                <CheckCircle size={14} /> Success
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-3 text-slate-500 text-sm italic">{row.failure_reason || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default EvaluationDashboard;
