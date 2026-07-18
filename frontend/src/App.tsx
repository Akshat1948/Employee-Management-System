import React, { useState, useEffect } from 'react';
import { 
  Shield, Landmark, Users, Laptop, LogOut, Sun, Moon, 
  Menu, X, CheckCircle, AlertCircle, Info, User, HelpCircle 
} from 'lucide-react';

import AdminDashboard from './components/AdminDashboard';
import StaffHeadDashboard from './components/StaffHeadDashboard';
import StaffDashboard from './components/StaffDashboard';
import AssetManagement from './components/AssetManagement';
import UserManagement from './components/UserManagement';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface UserSession {
  role: string;
  username: string;
  full_name: string;
  staff_number: string | null;
  department: string | null;
}

export default function App() {
  const [token, setToken] = useState<string>(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // UI Navigation states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Toast notifications
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [toastIdCounter, setToastIdCounter] = useState(0);

  // Login Form states
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Sync dark mode class on document element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  // Set default tab when user switches
  useEffect(() => {
    if (user) {
      if (user.role === 'STAFF') {
        setActiveTab('my_assets');
      } else {
        setActiveTab('dashboard');
      }
    }
  }, [user]);

  const addToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = toastIdCounter;
    setToastIdCounter(prev => prev + 1);
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto remove toasts after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword })
      });
      
      if (res.ok) {
        const data = await res.json();
        const session: UserSession = {
          role: data.role,
          username: data.username,
          full_name: data.full_name,
          staff_number: data.staff_number,
          department: data.department
        };
        
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('user', JSON.stringify(session));
        
        setToken(data.access_token);
        setUser(session);
        addToast(`Welcome back, ${session.full_name}!`, 'success');
      } else {
        const data = await res.json();
        addToast(data.detail || 'Login failed. Please verify credentials.', 'error');
      }
    } catch (err) {
      addToast('Cannot connect to login API server', 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    addToast('You have logged out successfully', 'info');
  };

  // Render Login View if not authenticated
  if (!token || !user) {
    return (
      <div className={`min-h-screen flex flex-col justify-center items-center p-4 bg-slate-50 dark:bg-slate-950 font-sans transition-all duration-300`}>
        {/* Toast Container */}
        <div className="fixed top-4 right-4 z-50 space-y-2 w-full max-w-sm">
          {toasts.map(toast => (
            <div 
              key={toast.id} 
              className={`flex items-center gap-2 p-3.5 rounded-xl border text-sm shadow-md animate-in fade-in slide-in-from-top-3 ${
                toast.type === 'success' 
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-250 text-emerald-800 dark:text-emerald-400' 
                  : toast.type === 'error'
                  ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-250 text-rose-800 dark:text-rose-400'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 text-slate-800 dark:text-slate-200'
              }`}
            >
              {toast.type === 'success' && <CheckCircle size={18} />}
              {toast.type === 'error' && <AlertCircle size={18} />}
              {toast.type === 'info' && <Info size={18} />}
              <span className="flex-1 font-medium">{toast.message}</span>
            </div>
          ))}
        </div>

        {/* Theme Toggle in Login */}
        <button 
          onClick={() => setDarkMode(!darkMode)}
          className="absolute top-4 right-4 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-250/70 dark:border-slate-800 rounded-2xl shadow-lg p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-2xl shadow-xs">
              <Laptop size={32} />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-850 dark:text-white">SAIL Asset Management</h2>
            <p className="text-sm text-slate-450 dark:text-slate-400">Sign in to manage and view computer equipment</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Username</label>
              <input
                type="text"
                required
                placeholder="Enter your username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Password</label>
              <input
                type="password"
                required
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-all duration-200 shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {loginLoading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Seed credentials helpful info block */}
          <div className="border-t border-slate-150 dark:border-slate-800 pt-4">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-2">
              <HelpCircle size={14} />
              DEMO CREDENTIALS FOR TESTING
            </div>
            <div className="space-y-1.5 text-xs text-slate-450 dark:text-slate-400 font-mono">
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-1">
                <span>Admin (Full Access):</span>
                <span><strong>admin</strong> / admin123</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-1">
                <span>Staff Head (ACVS Dept):</span>
                <span><strong>head001</strong> / head123</span>
              </div>
              <div className="flex justify-between">
                <span>Staff User (R. Kumar):</span>
                <span><strong>staff001</strong> / staff123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Sidebar Tabs Config based on role
  const tabs = [];
  if (user.role === 'ADMIN') {
    tabs.push(
      { id: 'dashboard', label: 'Dashboard', icon: Landmark },
      { id: 'assets', label: 'Computer Assets', icon: Laptop },
      { id: 'users', label: 'User Management', icon: Users }
    );
  } else if (user.role === 'STAFF_HEAD') {
    tabs.push(
      { id: 'dashboard', label: 'Dashboard', icon: Landmark },
      { id: 'assets', label: 'Department Assets', icon: Laptop }
    );
  } else if (user.role === 'STAFF') {
    tabs.push(
      { id: 'my_assets', label: 'My Equipment', icon: Laptop }
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 font-sans flex transition-all duration-300`}>
      {/* Toast Notification Layer */}
      <div className="fixed top-4 right-4 z-50 space-y-2 w-full max-w-sm">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`flex items-center gap-2 p-3.5 rounded-xl border text-sm shadow-md animate-in fade-in slide-in-from-top-3 ${
              toast.type === 'success' 
                ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-250 text-emerald-800 dark:text-emerald-400' 
                : toast.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-250 text-rose-800 dark:text-rose-400'
                : 'bg-slate-55 dark:bg-slate-900 border-slate-200 text-slate-800 dark:text-slate-200'
            }`}
          >
            {toast.type === 'success' && <CheckCircle size={18} />}
            {toast.type === 'error' && <AlertCircle size={18} />}
            {toast.type === 'info' && <Info size={18} />}
            <span className="flex-1 font-medium">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* SIDEBAR NAVIGATION (Desktop) */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transform lg:translate-x-0 lg:static transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Sidebar Header */}
        <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 text-white rounded-lg">
              <Laptop size={18} />
            </div>
            <span className="font-bold text-slate-850 dark:text-white tracking-wide">SAIL ASSETS</span>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* User Card Widget */}
        <div className="p-4 mx-4 my-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              {user.full_name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-800 dark:text-white truncate">{user.full_name}</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-0.5">{user.role.replace('_', ' ')}</div>
            </div>
          </div>
          {user.department && (
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 pt-2 border-t border-slate-200 dark:border-slate-850 flex justify-between">
              <span>Department:</span>
              <span className="font-semibold">{user.department}</span>
            </div>
          )}
        </div>

        {/* Navigation Tabs List */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-550 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer / Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-850">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition cursor-pointer"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* HEADER BAR */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <Menu size={20} />
            </button>
            <span className="lg:hidden font-bold text-slate-800 dark:text-white">SAIL ASSETS</span>
            
            {/* Context location breadcrumb */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <span>Home</span>
              <span>/</span>
              <span className="text-slate-650 dark:text-slate-300 uppercase tracking-wider font-semibold">
                {activeTab.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle Button */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white rounded-lg transition cursor-pointer"
              title="Toggle Dark/Light Mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            
            {/* Role Header Badge */}
            <div className="flex items-center gap-2">
              <span className={`hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm border ${
                user.role === 'ADMIN' 
                  ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900 dark:text-rose-455' 
                  : user.role === 'STAFF_HEAD'
                  ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-455'
                  : 'bg-emerald-50 border-emerald-250 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-455'
              }`}>
                {user.role.replace('_', ' ')}
              </span>
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-200">
                <User size={16} />
              </div>
            </div>
          </div>
        </header>

        {/* VIEW BODY SCROLL AREA */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-[1400px] mx-auto animate-in fade-in duration-200">
            {activeTab === 'dashboard' && user.role === 'ADMIN' && (
              <AdminDashboard token={token} addToast={addToast} onViewAssets={() => setActiveTab('assets')} onViewUsers={() => setActiveTab('users')} />
            )}
            {activeTab === 'dashboard' && user.role === 'STAFF_HEAD' && (
              <StaffHeadDashboard token={token} department={user.department || ''} addToast={addToast} onViewAssets={() => setActiveTab('assets')} />
            )}
            {activeTab === 'assets' && (
              <AssetManagement token={token} role={user.role} department={user.department} addToast={addToast} />
            )}
            {activeTab === 'users' && user.role === 'ADMIN' && (
              <UserManagement token={token} addToast={addToast} />
            )}
            {activeTab === 'my_assets' && user.role === 'STAFF' && (
              <StaffDashboard token={token} staffNumber={user.staff_number} addToast={addToast} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
