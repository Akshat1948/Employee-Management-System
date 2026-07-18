import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  Monitor, Printer, HardDrive, ShieldAlert, Users, Layers, MapPin, 
  Layers3, RefreshCw, Laptop, ChevronDown
} from 'lucide-react';

interface Stats {
  total_assets: number;
  total_employees: number;
  total_departments: number;
  total_pcs: number;
  total_printers: number;
  total_mfds: number;
  total_scanners: number;
  missing_tags: number;
  assets_by_department: { name: string; value: number }[];
  assets_by_location: { name: string; value: number }[];
  asset_distribution: { name: string; value: number }[];
}

interface AdminDashboardProps {
  token: string;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  onViewAssets: () => void;
  onViewUsers: () => void;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4', '#8b5cf6'];

export default function AdminDashboard({ token, addToast, onViewAssets, onViewUsers }: AdminDashboardProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [departments, setDepartments] = useState<string[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const fetchDepartments = async () => {
    try {
      const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
      const res = await fetch(`${API_BASE}/api/departments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDepartments(data);
      }
    } catch (err) {
      console.error("Error fetching departments", err);
    }
  };

  const fetchStats = async (dept: string, isInitial: boolean = false) => {
    if (isInitial) {
      setInitialLoading(true);
    } else {
      setIsFetching(true);
    }
    try {
      const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
      let url = `${API_BASE}/api/dashboard/analytics`;
      if (dept) {
        url += `?department=${encodeURIComponent(dept)}`;
      }
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        addToast('Failed to fetch dashboard stats', 'error');
      }
    } catch (err) {
      addToast('Error connecting to backend', 'error');
    } finally {
      setInitialLoading(false);
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchStats('', true);
  }, []);

  const isFirstRender = React.useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchStats(selectedDept, false);
  }, [selectedDept]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredDepts = departments.filter(d => 
    d.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw size={36} className="animate-spin text-indigo-500" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading analytics dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <p className="text-slate-500 dark:text-slate-400">Failed to load analytics. Please refresh.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Searchable Department Dropdown */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Admin Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">System-wide asset analytics, employee assignments, and physical locations. Click on any card to view details.</p>
        </div>

        {/* Searchable Department Dropdown */}
        <div ref={dropdownRef} className="relative w-full md:w-72 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Dept:</span>
            <div className="relative flex-1">
              <button
                type="button"
                onClick={() => { setIsOpen(!isOpen); setSearchTerm(''); }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition duration-150 shadow-xs"
              >
                <span className="truncate pr-2">{selectedDept || 'All Departments'}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isFetching && <RefreshCw size={14} className="animate-spin text-indigo-500" />}
                  <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </div>
              </button>
              
              {isOpen && (
                <div className="absolute z-50 left-0 right-0 mt-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg overflow-hidden animate-in fade-in duration-100">
                  <div className="p-2 border-b border-slate-100 dark:border-slate-850">
                    <input
                      type="text"
                      placeholder="Search department..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      autoFocus
                    />
                  </div>
                  <ul className="max-h-56 overflow-y-auto py-1 text-xs">
                    <li
                      onClick={() => { setSelectedDept(''); setIsOpen(false); }}
                      className={`px-3 py-2 cursor-pointer transition duration-150 ${!selectedDept ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                    >
                      All Departments
                    </li>
                    {filteredDepts.map(dept => (
                      <li
                        key={dept}
                        onClick={() => { setSelectedDept(dept); setIsOpen(false); }}
                        className={`px-3 py-2 cursor-pointer truncate transition duration-150 ${selectedDept === dept ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                      >
                        {dept}
                      </li>
                    ))}
                    {filteredDepts.length === 0 && searchTerm && (
                      <li className="px-3 py-2.5 text-slate-400 dark:text-slate-500 text-center">
                        No departments found
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={`space-y-6 transition-all duration-300 ${isFetching ? 'opacity-65 blur-[1px] pointer-events-none' : ''}`}>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Assets */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200 cursor-pointer"
        >
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Layers3 size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Total Workstations</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.total_assets}</div>
          </div>
        </div>

        {/* Total Employees */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200 cursor-pointer"
        >
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Unique Employees</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.total_employees}</div>
          </div>
        </div>

        {/* Total Departments */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200 cursor-pointer"
        >
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
            <Layers size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Departments</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.total_departments}</div>
          </div>
        </div>

        {/* Total PCs */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200 cursor-pointer"
        >
          <div className="p-3 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 rounded-xl">
            <Laptop size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Total Computers</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.total_pcs}</div>
          </div>
        </div>

        {/* Missing Tags */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200 cursor-pointer"
        >
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl">
            <ShieldAlert size={24} />
          </div>
          <div>
            <div className="text-xs text-slate-450 dark:text-slate-400 font-medium">Missing Tags</div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">{stats.missing_tags}</div>
          </div>
        </div>
      </div>

      {/* Equipment KPI Breakdown */}
      <div className="grid grid-cols-3 gap-4">
        {/* Printers */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs flex items-center justify-between cursor-pointer hover:shadow-md transition duration-250"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-lg">
              <Printer size={18} />
            </div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Printers</div>
          </div>
          <div className="text-lg font-bold text-slate-800 dark:text-white">{stats.total_printers}</div>
        </div>

        {/* MFDs */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs flex items-center justify-between cursor-pointer hover:shadow-md transition duration-250"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-lg">
              <HardDrive size={18} />
            </div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">MFDs</div>
          </div>
          <div className="text-lg font-bold text-slate-800 dark:text-white">{stats.total_mfds}</div>
        </div>

        {/* Scanners */}
        <div 
          onClick={onViewAssets}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs flex items-center justify-between cursor-pointer hover:shadow-md transition duration-250"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-lg">
              <Monitor size={18} />
            </div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Scanners</div>
          </div>
          <div className="text-lg font-bold text-slate-800 dark:text-white">{stats.total_scanners}</div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Assets by Department (Bar Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs lg:col-span-2">
          <h3 className="font-semibold text-slate-800 dark:text-white text-sm mb-4">Assets by Department (Top 10)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.assets_by_department} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} angle={-15} textAnchor="end" interval={0} />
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
                  {stats.assets_by_department.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Asset Type Distribution (Pie Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs">
          <h3 className="font-semibold text-slate-800 dark:text-white text-sm mb-4">Asset Type Distribution</h3>
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.asset_distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.asset_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(30, 41, 59, 0.95)', 
                    border: 'none', 
                    borderRadius: '8px',
                    color: '#f8fafc'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Count */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-slate-850 dark:text-white">
                {stats.total_pcs + stats.total_printers + stats.total_mfds + stats.total_scanners}
              </span>
              <span className="text-[10px] text-slate-400 uppercase font-medium">Total Items</span>
            </div>
          </div>
          {/* Legend Grid */}
          <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
            {stats.asset_distribution.map((entry, idx) => (
              <div key={entry.name} className="flex items-center gap-1.5 justify-center">
                <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="text-slate-500 dark:text-slate-400 font-medium">{entry.name}: {entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Assets by Location & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Assets by Location Bar List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Assets by Location (Top 10)</h3>
            <MapPin size={16} className="text-slate-400" />
          </div>
          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {stats.assets_by_location.map((loc, idx) => (
              <div key={loc.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-350">{loc.name}</span>
                  <span className="font-bold text-slate-850 dark:text-white">{loc.value} {loc.value === 1 ? 'asset' : 'assets'}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500" 
                    style={{ width: `${(loc.value / Math.max(...stats.assets_by_location.map(l => l.value))) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity Mock / Logs */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Recent System Activity</h3>
            <ShieldAlert size={16} className="text-slate-400" />
          </div>
          <div className="space-y-4 max-h-80 overflow-y-auto text-xs pr-1">
            <div className="flex gap-3 border-l-2 border-indigo-500 pl-3 py-0.5">
              <div>
                <div className="font-medium text-slate-700 dark:text-slate-300">Database seeded successfully</div>
                <div className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">User accounts admin, head001, and staff001 verified.</div>
              </div>
            </div>
            <div className="flex gap-3 border-l-2 border-indigo-500 pl-3 py-0.5">
              <div>
                <div className="font-medium text-slate-700 dark:text-slate-300">Excel Data auto-imported</div>
                <div className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">Imported 2030 equipment records automatically. Excluded Monitor info.</div>
              </div>
            </div>
            <div className="flex gap-3 border-l-2 border-indigo-500 pl-3 py-0.5">
              <div>
                <div className="font-medium text-slate-700 dark:text-slate-300">FastAPI backend live</div>
                <div className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">API Server listening on port 8000. Fallback database initialized.</div>
              </div>
            </div>
            <div className="flex gap-3 border-l-2 border-slate-300 dark:border-slate-750 pl-3 py-0.5">
              <div>
                <div className="font-medium text-slate-500 dark:text-slate-400">JWT Token Security Configured</div>
                <div className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">Algorithm HS256 active, bcrypt hashing enforced on Users table.</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
  );
}
