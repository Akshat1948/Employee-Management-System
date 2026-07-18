import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { Laptop, Printer, HardDrive, Monitor, RefreshCw, Landmark, MapPin } from 'lucide-react';

interface StaffHeadStats {
  department_assets: number;
  total_pcs: number;
  total_printers: number;
  total_mfds: number;
  total_scanners: number;
  assets_by_location: { name: string; value: number }[];
}

interface StaffHeadDashboardProps {
  token: string;
  department: string;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  onViewAssets: () => void;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4', '#8b5cf6'];

export default function StaffHeadDashboard({ token, department, addToast, onViewAssets }: StaffHeadDashboardProps) {
  const [stats, setStats] = useState<StaffHeadStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
      const res = await fetch(`${API_BASE}/api/dashboard/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        addToast('Failed to fetch department stats', 'error');
      }
    } catch (err) {
      addToast('Error connecting to backend', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw size={36} className="animate-spin text-indigo-500" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading department dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <p className="text-slate-500 dark:text-slate-400">Failed to load department analytics. Please refresh.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
          Department Overview: <span className="text-indigo-600 dark:text-indigo-400">{department}</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Analytics and hardware allocations specifically for your department. Click on any card to view list.
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Assets */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 cursor-pointer hover:shadow-md transition duration-200"
        >
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Landmark size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Total Workstations</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.department_assets}</div>
          </div>
        </div>

        {/* PCs */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 cursor-pointer hover:shadow-md transition duration-200"
        >
          <div className="p-3 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 rounded-xl">
            <Laptop size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Computers (PCs)</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.total_pcs}</div>
          </div>
        </div>

        {/* Printers */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 cursor-pointer hover:shadow-md transition duration-200"
        >
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Printer size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Printers</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.total_printers}</div>
          </div>
        </div>

        {/* MFDs */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 cursor-pointer hover:shadow-md transition duration-200"
        >
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
            <HardDrive size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">MFDs</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.total_mfds}</div>
          </div>
        </div>

        {/* Scanners */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 col-span-2 lg:col-span-1 cursor-pointer hover:shadow-md transition duration-200"
        >
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl">
            <Monitor size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Scanners</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.total_scanners}</div>
          </div>
        </div>
      </div>

      {/* Row 2: Equipment Distribution & Location Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Assets by Location Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs lg:col-span-2 space-y-4">
          <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Assets by Room/Location (Top 10)</h3>
          {stats.assets_by_location.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              No locations registered for assets.
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.assets_by_location} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(30, 41, 59, 0.95)', 
                      border: 'none', 
                      borderRadius: '8px',
                      color: '#f8fafc'
                    }}
                  />
                  <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]}>
                    {stats.assets_by_location.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Location List List view */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Physical Locations</h3>
            <MapPin size={16} className="text-indigo-500" />
          </div>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {stats.assets_by_location.length === 0 ? (
              <p className="text-xs text-slate-450 dark:text-slate-400">No rooms configured.</p>
            ) : (
              stats.assets_by_location.map((loc) => (
                <div key={loc.name} className="flex justify-between items-center text-xs border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="font-medium text-slate-700 dark:text-slate-355">{loc.name || 'Unknown'}</span>
                  <span className="font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded-sm">
                    {loc.value} {loc.value === 1 ? 'asset' : 'assets'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
