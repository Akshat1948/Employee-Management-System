import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Edit2, Trash2, Search, X, Check, ArrowUpDown, ChevronLeft, ChevronRight,
  Download, Upload, Filter, Monitor, Printer, RefreshCw, AlertCircle
} from 'lucide-react';

interface Asset {
  id: number;
  orcl_roll_stat: string | null;
  tagging_no: number;
  staff_no: string | null;
  p_no: string | null;
  name: string | null;
  deptt: string | null;
  section: string | null;
  location: string | null;
  
  lot_id: string | null;
  pc_make: string | null;
  pc_model: string | null;
  pc_sl_no: string | null;
  
  mfd_lot_id: string | null;
  mfd_make: string | null;
  mfd_model: string | null;
  mfd_sl_no: string | null;
  
  printer_lot_id: string | null;
  printer_make: string | null;
  printer_model: string | null;
  printer_sl_no: string | null;
  
  scanner_lot_id: string | null;
  scanner_make: string | null;
  scanner_model: string | null;
  scanner_sl_no: string | null;
  
  ups_make: string | null;
  ups_model: string | null;
  
  host_name: string | null;
  mac_address: string | null;
  os: string | null;
  ram: string | null;
  domain: string | null;
  trinetra: string | null;
}

interface AssetManagementProps {
  token: string;
  role: string;
  department: string | null;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface UniqueFilters {
  departments: string[];
  sections: string[];
  locations: string[];
  operating_systems: string[];
  pc_makes: string[];
  printer_makes: string[];
  scanner_makes: string[];
  mfd_makes: string[];
  ups_makes: string[];
}

export default function AssetManagement({ token, role, department: userDept, addToast }: AssetManagementProps) {
  const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Query States
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('tagging_no');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Filter Dropdown Options
  const [uniqueFilters, setUniqueFilters] = useState<UniqueFilters>({
    departments: [], sections: [], locations: [], operating_systems: [],
    pc_makes: [], printer_makes: [], scanner_makes: [], mfd_makes: [], ups_makes: []
  });
  
  // Selected Filters
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedSec, setSelectedSec] = useState('');
  const [selectedLoc, setSelectedLoc] = useState('');
  const [selectedOS, setSelectedOS] = useState('');
  const [selectedPCMake, setSelectedPCMake] = useState('');
  const [selectedPrinterMake, setSelectedPrinterMake] = useState('');
  const [selectedScannerMake, setSelectedScannerMake] = useState('');
  const [selectedMFDMake, setSelectedMFDMake] = useState('');
  const [selectedUPSMake, setSelectedUPSMake] = useState('');
  
  const [showFilters, setShowFilters] = useState(false);

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  // Import Upload Summary
  const [importSummary, setImportSummary] = useState<any>(null);
  const [importLoading, setImportLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form Fields State
  const [formData, setFormData] = useState({
    orcl_roll_stat: 'Y',
    tagging_no: '',
    staff_no: '',
    p_no: '',
    name: '',
    deptt: '',
    section: '',
    location: '',
    lot_id: '',
    pc_make: '',
    pc_model: '',
    pc_sl_no: '',
    mfd_lot_id: '',
    mfd_make: '',
    mfd_model: '',
    mfd_sl_no: '',
    printer_lot_id: '',
    printer_make: '',
    printer_model: '',
    printer_sl_no: '',
    scanner_lot_id: '',
    scanner_make: '',
    scanner_model: '',
    scanner_sl_no: '',
    ups_make: '',
    ups_model: '',
    host_name: '',
    mac_address: '',
    os: '',
    ram: '',
    domain: 'YES',
    trinetra: 'YES'
  });

  const fetchFilters = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/assets/filters`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUniqueFilters(data);
      }
    } catch (err) {
      console.error('Failed to fetch unique filter values', err);
    }
  };

  const fetchAssets = async () => {
    setLoading(true);
    try {
      let queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sort_by: sortBy,
        sort_order: sortOrder
      });

      if (search) queryParams.append('search', search);
      if (selectedDept) queryParams.append('department', selectedDept);
      if (selectedSec) queryParams.append('section', selectedSec);
      if (selectedLoc) queryParams.append('location', selectedLoc);
      if (selectedOS) queryParams.append('os', selectedOS);
      if (selectedPCMake) queryParams.append('pc_make', selectedPCMake);
      if (selectedPrinterMake) queryParams.append('printer_make', selectedPrinterMake);
      if (selectedScannerMake) queryParams.append('scanner_make', selectedScannerMake);
      if (selectedMFDMake) queryParams.append('mfd_make', selectedMFDMake);
      if (selectedUPSMake) queryParams.append('ups_make', selectedUPSMake);

      const res = await fetch(`${API_BASE}/api/assets?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setAssets(data.items);
        setTotal(data.total);
      } else {
        addToast('Failed to fetch assets', 'error');
      }
    } catch (err) {
      addToast('Error connecting to server', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [
    page, limit, sortBy, sortOrder, 
    selectedDept, selectedSec, selectedLoc, selectedOS,
    selectedPCMake, selectedPrinterMake, selectedScannerMake, selectedMFDMake, selectedUPSMake
  ]);

  useEffect(() => {
    if (role !== 'STAFF') {
      fetchFilters();
    }
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchAssets();
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleExport = async () => {
    try {
      addToast('Generating download file...', 'info');
      const res = await fetch(`${API_BASE}/api/assets/export`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = role === 'STAFF_HEAD' ? `${userDept}_assets.xlsx` : 'sail_assets.xlsx';
        document.body.appendChild(a);
        a.click();
        a.remove();
        addToast('File downloaded successfully', 'success');
      } else {
        addToast('Failed to export data', 'error');
      }
    } catch (err) {
      addToast('Error exporting data', 'error');
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileInputRef.current || !fileInputRef.current.files || fileInputRef.current.files.length === 0) {
      addToast('Please select a file to import', 'error');
      return;
    }
    
    const file = fileInputRef.current.files[0];
    const formDataObj = new FormData();
    formDataObj.append('file', file);
    
    setImportLoading(true);
    setImportSummary(null);
    
    try {
      const res = await fetch(`${API_BASE}/api/assets/import`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formDataObj
      });
      
      if (res.ok) {
        const data = await res.json();
        setImportSummary(data);
        addToast('Import processed successfully', 'success');
        fetchAssets();
        fetchFilters();
      } else {
        const data = await res.json();
        addToast(data.detail || 'Failed to import Excel data', 'error');
      }
    } catch (err) {
      addToast('Error importing file', 'error');
    } finally {
      setImportLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const method = selectedAsset ? 'PUT' : 'POST';
    const endpoint = selectedAsset ? `${API_BASE}/api/assets/${selectedAsset.id}` : `${API_BASE}/api/assets`;
    
    const payload = {
      ...formData,
      tagging_no: parseInt(formData.tagging_no)
    };

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        addToast(selectedAsset ? 'Asset updated successfully' : 'Asset added successfully', 'success');
        setIsFormOpen(false);
        fetchAssets();
        fetchFilters();
      } else {
        const data = await res.json();
        addToast(data.detail || 'Operation failed', 'error');
      }
    } catch (err) {
      addToast('Error saving asset record', 'error');
    }
  };

  const handleDelete = async () => {
    if (!selectedAsset) return;
    try {
      const res = await fetch(`${API_BASE}/api/assets/${selectedAsset.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        addToast('Asset record deleted successfully', 'success');
        setIsDeleteOpen(false);
        fetchAssets();
        fetchFilters();
      } else {
        addToast('Failed to delete asset', 'error');
      }
    } catch (err) {
      addToast('Error deleting asset', 'error');
    }
  };

  const openAddModal = () => {
    setSelectedAsset(null);
    setFormData({
      orcl_roll_stat: 'Y',
      tagging_no: '',
      staff_no: '',
      p_no: '',
      name: '',
      deptt: role === 'STAFF_HEAD' ? (userDept || '') : '',
      section: '',
      location: '',
      lot_id: '',
      pc_make: '',
      pc_model: '',
      pc_sl_no: '',
      mfd_lot_id: '',
      mfd_make: '',
      mfd_model: '',
      mfd_sl_no: '',
      printer_lot_id: '',
      printer_make: '',
      printer_model: '',
      printer_sl_no: '',
      scanner_lot_id: '',
      scanner_make: '',
      scanner_model: '',
      scanner_sl_no: '',
      ups_make: '',
      ups_model: '',
      host_name: '',
      mac_address: '',
      os: '',
      ram: '',
      domain: 'YES',
      trinetra: 'YES'
    });
    setIsFormOpen(true);
  };

  const openEditModal = (asset: Asset) => {
    setSelectedAsset(asset);
    setFormData({
      orcl_roll_stat: asset.orcl_roll_stat || 'Y',
      tagging_no: asset.tagging_no.toString(),
      staff_no: asset.staff_no || '',
      p_no: asset.p_no || '',
      name: asset.name || '',
      deptt: asset.deptt || '',
      section: asset.section || '',
      location: asset.location || '',
      lot_id: asset.lot_id || '',
      pc_make: asset.pc_make || '',
      pc_model: asset.pc_model || '',
      pc_sl_no: asset.pc_sl_no || '',
      mfd_lot_id: asset.mfd_lot_id || '',
      mfd_make: asset.mfd_make || '',
      mfd_model: asset.mfd_model || '',
      mfd_sl_no: asset.mfd_sl_no || '',
      printer_lot_id: asset.printer_lot_id || '',
      printer_make: asset.printer_make || '',
      printer_model: asset.printer_model || '',
      printer_sl_no: asset.printer_sl_no || '',
      scanner_lot_id: asset.scanner_lot_id || '',
      scanner_make: asset.scanner_make || '',
      scanner_model: asset.scanner_model || '',
      scanner_sl_no: asset.scanner_sl_no || '',
      ups_make: asset.ups_make || '',
      ups_model: asset.ups_model || '',
      host_name: asset.host_name || '',
      mac_address: asset.mac_address || '',
      os: asset.os || '',
      ram: asset.ram || '',
      domain: asset.domain || 'YES',
      trinetra: asset.trinetra || 'YES'
    });
    setIsFormOpen(true);
  };

  const clearFilters = () => {
    setSelectedDept('');
    setSelectedSec('');
    setSelectedLoc('');
    setSelectedOS('');
    setSelectedPCMake('');
    setSelectedPrinterMake('');
    setSelectedScannerMake('');
    setSelectedMFDMake('');
    setSelectedUPSMake('');
    setPage(1);
  };

  const hasActiveFilters = 
    selectedDept || selectedSec || selectedLoc || selectedOS || 
    selectedPCMake || selectedPrinterMake || selectedScannerMake || selectedMFDMake || selectedUPSMake;

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Computer Assets</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {role === 'ADMIN' && 'View, import, and manage computer equipment globally.'}
            {role === 'STAFF_HEAD' && `Manage asset allocations for the ${userDept} department.`}
            {role === 'STAFF' && 'Your assigned workstations and technical equipment details.'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {role === 'ADMIN' && (
            <button
              onClick={() => setIsImportOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs transition text-sm font-medium cursor-pointer"
            >
              <Upload size={16} />
              Import Excel
            </button>
          )}
          {role !== 'STAFF' && (
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs transition text-sm font-medium cursor-pointer"
            >
              <Download size={16} />
              Export
            </button>
          )}
          {role !== 'STAFF' && (
            <button
              onClick={openAddModal}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition text-sm font-medium cursor-pointer"
            >
              <Plus size={18} />
              Add Asset
            </button>
          )}
        </div>
      </div>

      {/* Control Bar: Search & Filters Toggle */}
      {role !== 'STAFF' && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search by Employee Name, Staff No, Host, IP, Serials..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-20 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition"
              />
              <button
                type="submit"
                className="absolute right-2 top-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-400 rounded-md text-xs font-medium cursor-pointer"
              >
                Search
              </button>
            </form>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 px-3 py-2 border rounded-lg text-sm font-medium transition cursor-pointer ${
                  showFilters || hasActiveFilters
                    ? 'border-indigo-250 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Filter size={16} />
                Filters
                {hasActiveFilters && (
                  <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                )}
              </button>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 transition cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Filter Dropdowns Grid */}
          {showFilters && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs animate-in slide-in-from-top-2 duration-150">
              {role === 'ADMIN' && (
                <div>
                  <label className="block text-slate-400 mb-1">Department</label>
                  <select
                    value={selectedDept}
                    onChange={(e) => { setSelectedDept(e.target.value); setPage(1); }}
                    className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">All Departments</option>
                    {uniqueFilters.departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-slate-400 mb-1">Section</label>
                <select
                  value={selectedSec}
                  onChange={(e) => { setSelectedSec(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All Sections</option>
                  {uniqueFilters.sections.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Location</label>
                <select
                  value={selectedLoc}
                  onChange={(e) => { setSelectedLoc(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All Locations</option>
                  {uniqueFilters.locations.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">OS</label>
                <select
                  value={selectedOS}
                  onChange={(e) => { setSelectedOS(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All OS</option>
                  {uniqueFilters.operating_systems.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">PC Make</label>
                <select
                  value={selectedPCMake}
                  onChange={(e) => { setSelectedPCMake(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All PC Makes</option>
                  {uniqueFilters.pc_makes.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Printer Make</label>
                <select
                  value={selectedPrinterMake}
                  onChange={(e) => { setSelectedPrinterMake(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All Printers</option>
                  {uniqueFilters.printer_makes.map(pm => <option key={pm} value={pm}>{pm}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Scanner Make</label>
                <select
                  value={selectedScannerMake}
                  onChange={(e) => { setSelectedScannerMake(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All Scanners</option>
                  {uniqueFilters.scanner_makes.map(sm => <option key={sm} value={sm}>{sm}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">MFD Make</label>
                <select
                  value={selectedMFDMake}
                  onChange={(e) => { setSelectedMFDMake(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All MFDs</option>
                  {uniqueFilters.mfd_makes.map(mm => <option key={mm} value={mm}>{mm}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">UPS Make</label>
                <select
                  value={selectedUPSMake}
                  onChange={(e) => { setSelectedUPSMake(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All UPSs</option>
                  {uniqueFilters.ups_makes.map(um => <option key={um} value={um}>{um}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Asset Listings Grid / Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider select-none">
                <th className="px-6 py-4 cursor-pointer hover:text-slate-800 dark:hover:text-white" onClick={() => handleSort('tagging_no')}>
                  <div className="flex items-center gap-1">
                    Tagging No
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:text-slate-800 dark:hover:text-white" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">
                    Employee
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th className="px-6 py-4">Staff No</th>
                <th className="px-6 py-4">Dept / Location</th>
                <th className="px-6 py-4">Workstation PC Details</th>
                <th className="px-6 py-4">Other Assigned Gear</th>
                <th className="px-6 py-4">System Details</th>
                {role !== 'STAFF' && <th className="px-6 py-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={role === 'STAFF' ? 7 : 8} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw size={20} className="animate-spin text-indigo-500" />
                      Loading asset database...
                    </div>
                  </td>
                </tr>
              ) : assets.length === 0 ? (
                <tr>
                  <td colSpan={role === 'STAFF' ? 7 : 8} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
                    No asset records found matching search criteria.
                  </td>
                </tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all duration-150">
                    <td className="px-6 py-4 font-mono font-medium text-slate-900 dark:text-white">
                      #{asset.tagging_no}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800 dark:text-slate-100">{asset.name || 'Unassigned'}</div>
                      <div className="text-xs text-slate-400">{asset.p_no ? `P. No: ${asset.p_no}` : ''}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      {asset.staff_no || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-850 dark:text-slate-200">{asset.deptt || '-'}</div>
                      <div className="text-xs text-slate-400">{asset.section ? `${asset.section} | ` : ''}{asset.location}</div>
                    </td>
                    <td className="px-6 py-4">
                      {asset.pc_make ? (
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-sm bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400">
                            <Monitor size={10} />
                            PC
                          </span>
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200">{asset.pc_make} {asset.pc_model}</div>
                          <div className="text-[11px] font-mono text-slate-400">S/N: {asset.pc_sl_no || '-'}</div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No PC Assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-xs">
                        {asset.printer_make && (
                          <div>
                            <span className="font-semibold text-slate-600 dark:text-slate-400">Printer: </span>
                            {asset.printer_make} {asset.printer_model} <span className="font-mono text-[10px] text-slate-400">({asset.printer_sl_no || 'NA'})</span>
                          </div>
                        )}
                        {asset.scanner_make && (
                          <div>
                            <span className="font-semibold text-slate-600 dark:text-slate-400">Scanner: </span>
                            {asset.scanner_make} {asset.scanner_model} <span className="font-mono text-[10px] text-slate-400">({asset.scanner_sl_no || 'NA'})</span>
                          </div>
                        )}
                        {asset.mfd_make && (
                          <div>
                            <span className="font-semibold text-slate-600 dark:text-slate-400">MFD: </span>
                            {asset.mfd_make} {asset.mfd_model} <span className="font-mono text-[10px] text-slate-400">({asset.mfd_sl_no || 'NA'})</span>
                          </div>
                        )}
                        {asset.ups_make && (
                          <div>
                            <span className="font-semibold text-slate-600 dark:text-slate-400">UPS: </span>
                            {asset.ups_make} {asset.ups_model}
                          </div>
                        )}
                        {!asset.printer_make && !asset.scanner_make && !asset.mfd_make && !asset.ups_make && (
                          <span className="text-xs text-slate-400 italic">No additional gear</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-0.5 text-xs">
                        <div className="font-medium text-slate-800 dark:text-slate-200">Host: {asset.host_name || 'NA'}</div>
                        <div className="text-[11px] font-mono text-slate-400">MAC: {asset.mac_address || 'NA'}</div>
                        <div className="text-[11px] text-slate-400">OS: Win {asset.os || 'NA'} | RAM: {asset.ram || 'NA'}GB</div>
                      </div>
                    </td>
                    {role !== 'STAFF' && (
                      <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => openEditModal(asset)}
                          className="inline-flex items-center p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
                          title="Edit Asset Details"
                        >
                          <Edit2 size={15} />
                        </button>
                        {role === 'ADMIN' && (
                          <button
                            onClick={() => { setSelectedAsset(asset); setIsDeleteOpen(true); }}
                            className="inline-flex items-center p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                            title="Delete Asset Record"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Info Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div className="text-slate-500 dark:text-slate-400">
              Showing <span className="font-medium text-slate-800 dark:text-white">{(page - 1) * limit + 1}</span> to{' '}
              <span className="font-medium text-slate-800 dark:text-white">{Math.min(page * limit, total)}</span> of{' '}
              <span className="font-medium text-slate-800 dark:text-white">{total}</span> records
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-md hover:bg-white dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                // Show max 5 pages around the current page
                if (p === 1 || p === totalPages || (p >= page - 2 && p <= page + 2)) {
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-7 h-7 rounded-md text-xs font-semibold transition cursor-pointer ${
                        page === p
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'border border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {p}
                    </button>
                  );
                } else if (p === page - 3 || p === page + 3) {
                  return <span key={p} className="text-slate-400 px-1">...</span>;
                }
                return null;
              })}
              <button
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-md hover:bg-white dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================================================= */}
      {/* MODAL: ADD / EDIT ASSET FORM                      */}
      {/* ================================================= */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-150 dark:border-slate-800">
              <h3 className="font-semibold text-slate-850 dark:text-white">
                {selectedAsset ? `Edit Workstation Asset Details: #${selectedAsset.tagging_no}` : 'Add New Workstation Asset'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* SECTION 1: Ownership & Tagging */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3">Workstation Identification</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Tagging No. (Required)</label>
                    <input
                      type="number"
                      required
                      disabled={!!selectedAsset}
                      placeholder="e.g. 3001"
                      value={formData.tagging_no}
                      onChange={(e) => setFormData({ ...formData, tagging_no: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Roll Status</label>
                    <select
                      value={formData.orcl_roll_stat}
                      onChange={(e) => setFormData({ ...formData, orcl_roll_stat: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Y">Active (Y)</option>
                      <option value="N">Retired/Inactive (N)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Staff Number</label>
                    <input
                      type="text"
                      placeholder="e.g. 87998"
                      value={formData.staff_no}
                      onChange={(e) => setFormData({ ...formData, staff_no: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Personal No. (P. No.)</label>
                    <input
                      type="text"
                      placeholder="e.g. C02734"
                      value={formData.p_no}
                      onChange={(e) => setFormData({ ...formData, p_no: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Employee Name</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Department</label>
                    <input
                      type="text"
                      disabled={role === 'STAFF_HEAD'}
                      placeholder="e.g. ACVS"
                      value={formData.deptt}
                      onChange={(e) => setFormData({ ...formData, deptt: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Section</label>
                    <input
                      type="text"
                      placeholder="e.g. MAINT"
                      value={formData.section}
                      onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Location</label>
                    <input
                      type="text"
                      placeholder="e.g. Room 102"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: PC Details */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3">PC Assignment</h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">PC Lot ID</label>
                    <input
                      type="text"
                      value={formData.lot_id}
                      onChange={(e) => setFormData({ ...formData, lot_id: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">PC Make</label>
                    <input
                      type="text"
                      placeholder="e.g. DELL"
                      value={formData.pc_make}
                      onChange={(e) => setFormData({ ...formData, pc_make: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">PC Model</label>
                    <input
                      type="text"
                      placeholder="e.g. Optiplex 7090"
                      value={formData.pc_model}
                      onChange={(e) => setFormData({ ...formData, pc_model: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">PC Serial Number (S/N)</label>
                    <input
                      type="text"
                      value={formData.pc_sl_no}
                      onChange={(e) => setFormData({ ...formData, pc_sl_no: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Monitor fields omitted entirely */}

              {/* SECTION 3: Printer & Scanner Details */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Column 1: Printer */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Printer Details</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Printer Lot ID</label>
                        <input
                          type="text"
                          value={formData.printer_lot_id}
                          onChange={(e) => setFormData({ ...formData, printer_lot_id: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Printer Make</label>
                        <input
                          type="text"
                          value={formData.printer_make}
                          onChange={(e) => setFormData({ ...formData, printer_make: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Printer Model</label>
                        <input
                          type="text"
                          value={formData.printer_model}
                          onChange={(e) => setFormData({ ...formData, printer_model: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Printer Serial</label>
                        <input
                          type="text"
                          value={formData.printer_sl_no}
                          onChange={(e) => setFormData({ ...formData, printer_sl_no: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Column 2: Scanner */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Scanner Details</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Scanner Lot ID</label>
                        <input
                          type="text"
                          value={formData.scanner_lot_id}
                          onChange={(e) => setFormData({ ...formData, scanner_lot_id: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Scanner Make</label>
                        <input
                          type="text"
                          value={formData.scanner_make}
                          onChange={(e) => setFormData({ ...formData, scanner_make: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Scanner Model</label>
                        <input
                          type="text"
                          value={formData.scanner_model}
                          onChange={(e) => setFormData({ ...formData, scanner_model: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Scanner Serial</label>
                        <input
                          type="text"
                          value={formData.scanner_sl_no}
                          onChange={(e) => setFormData({ ...formData, scanner_sl_no: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 4: MFD & UPS Details */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Column 1: MFD */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">MFD Details</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">MFD Lot ID</label>
                        <input
                          type="text"
                          value={formData.mfd_lot_id}
                          onChange={(e) => setFormData({ ...formData, mfd_lot_id: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">MFD Make</label>
                        <input
                          type="text"
                          value={formData.mfd_make}
                          onChange={(e) => setFormData({ ...formData, mfd_make: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">MFD Model</label>
                        <input
                          type="text"
                          value={formData.mfd_model}
                          onChange={(e) => setFormData({ ...formData, mfd_model: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">MFD Serial</label>
                        <input
                          type="text"
                          value={formData.mfd_sl_no}
                          onChange={(e) => setFormData({ ...formData, mfd_sl_no: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Column 2: UPS */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">UPS Details</h4>
                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">UPS Make</label>
                        <input
                          type="text"
                          value={formData.ups_make}
                          onChange={(e) => setFormData({ ...formData, ups_make: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">UPS Model</label>
                        <input
                          type="text"
                          value={formData.ups_model}
                          onChange={(e) => setFormData({ ...formData, ups_model: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 5: Network & System */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3">System & Network Settings</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Host Name</label>
                    <input
                      type="text"
                      value={formData.host_name}
                      onChange={(e) => setFormData({ ...formData, host_name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">MAC Address</label>
                    <input
                      type="text"
                      placeholder="e.5. 00-E0-4C-..."
                      value={formData.mac_address}
                      onChange={(e) => setFormData({ ...formData, mac_address: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">OS (Windows Version)</label>
                    <input
                      type="text"
                      placeholder="e.g. 10 or 11"
                      value={formData.os}
                      onChange={(e) => setFormData({ ...formData, os: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">RAM (GB)</label>
                    <input
                      type="text"
                      placeholder="e.g. 8"
                      value={formData.ram}
                      onChange={(e) => setFormData({ ...formData, ram: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Domain Joined</label>
                    <select
                      value={formData.domain}
                      onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="YES">YES</option>
                      <option value="NO">NO</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Trinetra Active</label>
                    <select
                      value={formData.trinetra}
                      onChange={(e) => setFormData({ ...formData, trinetra: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="YES">YES</option>
                      <option value="NO">NO</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-150 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-250 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium cursor-pointer"
                >
                  {selectedAsset ? 'Save Changes' : 'Create Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* MODAL: EXCEL IMPORT UPLOAD                        */}
      {/* ================================================= */}
      {isImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-xl rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-150 dark:border-slate-800">
              <h3 className="font-semibold text-slate-850 dark:text-white flex items-center gap-2">
                <Upload size={18} className="text-indigo-500" />
                Import Workstation Assets
              </h3>
              <button onClick={() => { setIsImportOpen(false); setImportSummary(null); }} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {!importSummary ? (
                <form onSubmit={handleImport} className="space-y-4">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Upload your completed SAIL asset spreadsheet (.xlsx or .xls). Columns will be matched automatically. Tagging numbers will be verified, and duplicates will be skipped. Monitor details will be skipped automatically and excluded.
                  </p>
                  
                  <div className="border-2 border-dashed border-slate-250 dark:border-slate-800 rounded-xl p-8 text-center bg-slate-50 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept=".xlsx, .xls"
                      className="hidden"
                      id="excel-file-upload"
                      onChange={(e) => {
                        // Force refresh component state if needed
                      }}
                    />
                    <label htmlFor="excel-file-upload" className="cursor-pointer space-y-3 block">
                      <div className="inline-flex p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-full">
                        <Upload size={24} />
                      </div>
                      <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {fileInputRef.current?.files?.[0] ? fileInputRef.current.files[0].name : 'Click to browse Excel spreadsheet'}
                      </div>
                      <p className="text-xs text-slate-400">Only .xlsx or .xls files up to 20MB are supported</p>
                    </label>
                  </div>

                  <div className="flex gap-3 justify-end pt-4 border-t border-slate-150 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsImportOpen(false)}
                      className="px-4 py-2 border border-slate-250 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-400 text-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={importLoading}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 cursor-pointer flex items-center gap-2"
                    >
                      {importLoading ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          Processing...
                        </>
                      ) : (
                        'Upload & Import'
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 rounded-xl space-y-1">
                    <h4 className="font-semibold text-sm flex items-center gap-1.5">
                      <Check size={16} />
                      Import Process Completed
                    </h4>
                    <p className="text-xs">Summary of rows read from the spreadsheet:</p>
                  </div>

                  <div className="grid grid-cols-4 gap-3 text-center">
                    <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
                      <div className="text-lg font-bold text-slate-800 dark:text-white">{importSummary.total_records}</div>
                      <div className="text-[10px] text-slate-450 dark:text-slate-400 uppercase font-medium mt-0.5">Total Rows</div>
                    </div>
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/10 p-3 rounded-lg border border-emerald-100/50 dark:border-emerald-900/30">
                      <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{importSummary.success_count}</div>
                      <div className="text-[10px] text-emerald-500 uppercase font-medium mt-0.5">Imported</div>
                    </div>
                    <div className="bg-slate-55 dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
                      <div className="text-lg font-bold text-slate-500 dark:text-slate-400">{importSummary.skipped_count}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-medium mt-0.5">Duplicates</div>
                    </div>
                    <div className={`p-3 rounded-lg border ${
                      importSummary.error_count > 0 
                        ? 'bg-rose-50/50 dark:bg-rose-950/10 border-rose-100/50 dark:border-rose-900/30' 
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-150 dark:border-slate-850'
                    }`}>
                      <div className={`text-lg font-bold ${importSummary.error_count > 0 ? 'text-rose-600 dark:text-rose-450' : 'text-slate-400'}`}>
                        {importSummary.error_count}
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase font-medium mt-0.5">Errors</div>
                    </div>
                  </div>

                  {importSummary.errors && importSummary.errors.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-rose-600 dark:text-rose-450 flex items-center gap-1">
                        <AlertCircle size={14} />
                        Validation/Import Details (Top 50 errors):
                      </div>
                      <div className="bg-rose-50/30 dark:bg-rose-950/5 border border-rose-100 dark:border-rose-900/40 rounded-lg p-3 max-h-40 overflow-y-auto text-xs font-mono text-rose-700 dark:text-rose-400 space-y-1">
                        {importSummary.errors.map((err: string, i: number) => (
                          <div key={i}>{err}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-4 border-t border-slate-150 dark:border-slate-800">
                    <button
                      onClick={() => { setIsImportOpen(false); setImportSummary(null); }}
                      className="px-5 py-2 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-650 text-white rounded-lg text-sm font-medium cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* MODAL: CONFIRM DELETE                             */}
      {/* ================================================= */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="inline-flex p-3 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-450 rounded-full">
                <Trash2 size={32} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-850 dark:text-white text-lg">Remove Workstation Asset</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                  Are you sure you want to permanently delete asset <strong>#{selectedAsset?.tagging_no}</strong> assigned to <strong>{selectedAsset?.name || 'Unassigned'}</strong>? This action cannot be undone.
                </p>
              </div>
              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={() => setIsDeleteOpen(false)}
                  className="px-4 py-2 border border-slate-250 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-450 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium cursor-pointer"
                >
                  Delete Asset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
