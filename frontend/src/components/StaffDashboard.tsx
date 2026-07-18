import React, { useState, useEffect } from 'react';
import { 
  Laptop, Printer, HardDrive, ShieldCheck, MapPin, 
  Tag, Info, RefreshCw, Cpu, Monitor, Compass, ShieldAlert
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

interface StaffDashboardProps {
  token: string;
  staffNumber: string | null;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function StaffDashboard({ token, staffNumber, addToast }: StaffDashboardProps) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyEquipment = async () => {
    setLoading(true);
    try {
      const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
      const res = await fetch(`${API_BASE}/api/dashboard/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAssets(data.items || []);
      } else {
        addToast('Failed to load your equipment details', 'error');
      }
    } catch (err) {
      addToast('Error connecting to backend database', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEquipment();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw size={36} className="animate-spin text-indigo-500" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Fetching your assigned assets...</p>
        </div>
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <div className="text-center p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3 max-w-lg mx-auto mt-8">
        <div className="inline-flex p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-full">
          <ShieldAlert size={28} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">No Assets Assigned</h3>
        <p className="text-sm text-slate-550 dark:text-slate-450">
          We could not find any equipment assigned to your Staff Number: <span className="font-mono font-semibold">{staffNumber || 'Not Set'}</span>.
        </p>
        <p className="text-xs text-slate-400">
          If this is incorrect, please contact the System Administrator to map your Staff Number to your workstations.
        </p>
      </div>
    );
  }

  // Calculate total received equipment
  let totalReceived = 0;
  let pcCount = 0;
  let printerCount = 0;
  let scannerCount = 0;
  let mfdCount = 0;
  let upsCount = 0;

  assets.forEach(asset => {
    if (asset.pc_make) { pcCount++; totalReceived++; }
    if (asset.printer_make) { printerCount++; totalReceived++; }
    if (asset.scanner_make) { scannerCount++; totalReceived++; }
    if (asset.mfd_make) { mfdCount++; totalReceived++; }
    if (asset.ups_make) { upsCount++; totalReceived++; }
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">My Workstation Equipment</h1>
        <p className="text-slate-500 dark:text-slate-450 text-sm">
          Active hardware profile linked to Staff Number: <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">{staffNumber}</span>.
        </p>
      </div>

      {/* Received Equipment Summary Widget */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="font-semibold text-slate-850 dark:text-white text-base">Equipment Receipt Summary</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total number of hardware equipment pieces officially assigned to you.</p>
          </div>
          <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 px-4 py-2 rounded-xl text-center">
            <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider block">Total Received</span>
            <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">{totalReceived}</span>
          </div>
        </div>
        
        {/* Breakdown of received gear */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div className={`p-3 rounded-xl border text-center ${pcCount > 0 ? 'bg-indigo-50/20 border-indigo-100 dark:border-indigo-900/30' : 'bg-slate-50/50 border-slate-100 dark:bg-slate-950/20 dark:border-slate-850'}`}>
            <span className="text-slate-450 dark:text-slate-400 block mb-0.5">Computers</span>
            <span className={`text-base font-bold ${pcCount > 0 ? 'text-indigo-650 dark:text-indigo-400' : 'text-slate-455'}`}>{pcCount}</span>
          </div>
          <div className={`p-3 rounded-xl border text-center ${printerCount > 0 ? 'bg-emerald-50/20 border-emerald-100 dark:border-emerald-900/30' : 'bg-slate-50/50 border-slate-100 dark:bg-slate-950/20 dark:border-slate-850'}`}>
            <span className="text-slate-450 dark:text-slate-400 block mb-0.5">Printers</span>
            <span className={`text-base font-bold ${printerCount > 0 ? 'text-emerald-650 dark:text-emerald-400' : 'text-slate-455'}`}>{printerCount}</span>
          </div>
          <div className={`p-3 rounded-xl border text-center ${scannerCount > 0 ? 'bg-amber-50/20 border-amber-100 dark:border-amber-900/30' : 'bg-slate-50/50 border-slate-100 dark:bg-slate-950/20 dark:border-slate-850'}`}>
            <span className="text-slate-450 dark:text-slate-400 block mb-0.5">Scanners</span>
            <span className={`text-base font-bold ${scannerCount > 0 ? 'text-amber-650 dark:text-amber-400' : 'text-slate-455'}`}>{scannerCount}</span>
          </div>
          <div className={`p-3 rounded-xl border text-center ${mfdCount > 0 ? 'bg-rose-50/20 border-rose-100 dark:border-rose-900/30' : 'bg-slate-50/50 border-slate-100 dark:bg-slate-950/20 dark:border-slate-850'}`}>
            <span className="text-slate-450 dark:text-slate-400 block mb-0.5">MFDs</span>
            <span className={`text-base font-bold ${mfdCount > 0 ? 'text-rose-650 dark:text-rose-455' : 'text-slate-455'}`}>{mfdCount}</span>
          </div>
          <div className={`p-3 rounded-xl border text-center ${upsCount > 0 ? 'bg-cyan-50/20 border-cyan-100 dark:border-cyan-900/30' : 'bg-slate-50/50 border-slate-100 dark:bg-slate-950/20 dark:border-slate-850'}`}>
            <span className="text-slate-450 dark:text-slate-400 block mb-0.5">UPS Units</span>
            <span className={`text-base font-bold ${upsCount > 0 ? 'text-cyan-650 dark:text-cyan-400' : 'text-slate-455'}`}>{upsCount}</span>
          </div>
        </div>
      </div>

      {assets.map((asset, index) => (
        <div key={asset.id} className="space-y-6">
          {assets.length > 1 && (
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-850 pb-2">
              Workstation {index + 1} (Tag #{asset.tagging_no})
            </div>
          )}

          {/* Grid of hardware details */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* CARD 1: My Computer */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/70 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4 hover:border-indigo-400/50 dark:hover:border-indigo-500/30 transition duration-200">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-850 dark:text-white text-base">My Computer</h3>
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
                  <Laptop size={20} />
                </div>
              </div>
              {asset.pc_make ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400">Make & Model</span>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {asset.pc_make} {asset.pc_model}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400">Serial Number</span>
                      <p className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-205 truncate">
                        {asset.pc_sl_no || 'NA'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400">Lot ID</span>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-205">
                        {asset.lot_id || 'NA'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-450 italic">No computer assigned to this workstation.</p>
              )}
            </div>

            {/* CARD 2: My Printer */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/70 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4 hover:border-indigo-400/50 dark:hover:border-indigo-500/30 transition duration-200">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-850 dark:text-white text-base">My Printer</h3>
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <Printer size={20} />
                </div>
              </div>
              {asset.printer_make ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400">Make & Model</span>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {asset.printer_make} {asset.printer_model || '(Model Unknown)'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400">Serial Number</span>
                      <p className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-205 truncate">
                        {asset.printer_sl_no || 'NA'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400">Lot ID</span>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-205">
                        {asset.printer_lot_id || 'NA'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-450 italic">No printer assigned to this workstation.</p>
              )}
            </div>

            {/* CARD 3: My Scanner */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/70 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4 hover:border-indigo-400/50 dark:hover:border-indigo-500/30 transition duration-200">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-850 dark:text-white text-base">My Scanner</h3>
                <div className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg">
                  <Monitor size={20} />
                </div>
              </div>
              {asset.scanner_make ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400">Make & Model</span>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {asset.scanner_make} {asset.scanner_model || '(Model Unknown)'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400">Serial Number</span>
                      <p className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-205 truncate">
                        {asset.scanner_sl_no || 'NA'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400">Lot ID</span>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-205">
                        {asset.scanner_lot_id || 'NA'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-450 italic">No scanner assigned to this workstation.</p>
              )}
            </div>

            {/* CARD 4: My MFD */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/70 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4 hover:border-indigo-400/50 dark:hover:border-indigo-500/30 transition duration-200">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-850 dark:text-white text-base">My MFD</h3>
                <div className="p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg">
                  <HardDrive size={20} />
                </div>
              </div>
              {asset.mfd_make ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400">Make & Model</span>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {asset.mfd_make} {asset.mfd_model || '(Model Unknown)'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400">Serial Number</span>
                      <p className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-205 truncate">
                        {asset.mfd_sl_no || 'NA'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400">Lot ID</span>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-205">
                        {asset.mfd_lot_id || 'NA'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-450 italic">No MFD assigned to this workstation.</p>
              )}
            </div>

            {/* CARD 5: My UPS */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/70 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4 hover:border-indigo-400/50 dark:hover:border-indigo-500/30 transition duration-200">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-850 dark:text-white text-base">My UPS</h3>
                <div className="p-2 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 rounded-lg">
                  <Cpu size={20} />
                </div>
              </div>
              {asset.ups_make ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400">Make & Model</span>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {asset.ups_make} {asset.ups_model || '(Model Unknown)'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-450 italic">No UPS unit configured.</p>
              )}
            </div>

            {/* CARD 6: My System Details */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/70 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4 hover:border-indigo-400/50 dark:hover:border-indigo-500/30 transition duration-200 md:col-span-2 lg:col-span-1">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-850 dark:text-white text-base">System Details</h3>
                <div className="p-2 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-lg">
                  <Compass size={20} />
                </div>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-1.5">
                  <span className="text-slate-400">Host Name</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{asset.host_name || 'NA'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-1.5">
                  <span className="text-slate-400">MAC Address</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{asset.mac_address || 'NA'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-1.5">
                  <span className="text-slate-400">Operating System</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Windows {asset.os || 'NA'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 dark:border-slate-850 pb-1.5">
                  <span className="text-slate-400">RAM (Installed)</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{asset.ram || 'NA'} GB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Trinetra Active</span>
                  <span className={`font-semibold ${asset.trinetra === 'YES' ? 'text-emerald-500' : 'text-slate-500'}`}>{asset.trinetra || 'NA'}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Asset Metadata Details */}
          <div className="bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-850 p-4 rounded-xl flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1">
              <Tag size={14} className="text-slate-400" />
              Tagging ID: <strong className="text-slate-700 dark:text-slate-200 font-mono ml-0.5">#{asset.tagging_no}</strong>
            </div>
            <div className="flex items-center gap-1">
              <MapPin size={14} className="text-slate-400" />
              Location: <strong className="text-slate-700 dark:text-slate-200 ml-0.5">{asset.deptt} | {asset.section} | {asset.location}</strong>
            </div>
            <div className="flex items-center gap-1">
              <ShieldCheck size={14} className="text-slate-400" />
              Status: <strong className="text-emerald-500 ml-0.5">Audited & Verified</strong>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
