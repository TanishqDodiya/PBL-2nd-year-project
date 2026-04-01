import { useState, useEffect, useMemo } from 'react';
import type { ElementType } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getFarmers, getFactories, getListings, getNegotiations, getRequirements, updateFarmer, updateFactory, updateListing, deleteFarmer, deleteFactory, deleteListing as delListing, deleteNegotiation, deleteRequirement as delReq, updateNegotiation, updateRequirement } from '@/lib/storage';
import { Farmer, Factory, CropListing, Negotiation, FactoryRequirement } from '@/lib/types';
import { showToast } from '@/components/Toast';
import { useCountUp } from '@/hooks/use-count-up';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Users, Factory as FactoryIcon, List, MessageSquare, IndianRupee, Clock, Download, Eye, Edit2, X } from 'lucide-react';

const TABS = ['Dashboard', 'Farmers', 'Factories', 'Listings', 'Negotiations', 'Requirements', 'Reports'] as const;
type Tab = typeof TABS[number];
const COLORS = ['#1B4332', '#F59E0B', '#2D6A4F', '#D97706', '#40916C', '#B45309', '#52B788', '#92400E'];
const cropOptions = ['Wheat', 'Rice', 'Soybean', 'Maize', 'Cotton', 'Sugarcane', 'Onion', 'Tomato', 'Potato', 'Pulses', 'Mustard', 'Cumin', 'Groundnut', 'Basmati Rice', 'Bajra', 'Other'];

export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  // Derive active tab from URL path segment
  const pathSegment = location.pathname.split('/').pop() || 'dashboard';
  const urlToTab: Record<string, Tab> = {
    dashboard: 'Dashboard', farmers: 'Farmers', factories: 'Factories',
    listings: 'Listings', negotiations: 'Negotiations', requirements: 'Requirements', reports: 'Reports',
  };
  const tab: Tab = urlToTab[pathSegment] ?? 'Dashboard';

  const setTab = (t: Tab) => {
    const tabToUrl: Record<Tab, string> = {
      Dashboard: '/admin/dashboard', Farmers: '/admin/farmers', Factories: '/admin/factories',
      Listings: '/admin/listings', Negotiations: '/admin/negotiations',
      Requirements: '/admin/requirements', Reports: '/admin/reports',
    };
    navigate(tabToUrl[t]);
  };
  const [farmers, setFarmersState] = useState<Farmer[]>([]);
  const [factories, setFactoriesState] = useState<Factory[]>([]);
  const [listings, setListingsState] = useState<CropListing[]>([]);
  const [negotiations, setNegsState] = useState<Negotiation[]>([]);
  const [requirements, setReqsState] = useState<FactoryRequirement[]>([]);
  const [viewThread, setViewThread] = useState<string | null>(null);

  const reload = () => {
    setFarmersState(getFarmers());
    setFactoriesState(getFactories());
    setListingsState(getListings());
    setNegsState(getNegotiations());
    setReqsState(getRequirements());
  };
  useEffect(reload, []);

  const csvExport = (data: Record<string, unknown>[], filename: string) => {
    if (!data.length) return;
    const keys = Object.keys(data[0]);
    const csv = [keys.join(','), ...data.map(row => keys.map(k => `"${String(row[k] ?? '')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)]">
      <aside className="hidden md:flex w-56 flex-col border-r border-border bg-card p-4 gap-1">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'}`}>{t}</button>
        ))}
      </aside>
      <div className="md:hidden w-full">
        <div className="flex overflow-x-auto border-b border-border bg-card p-2 gap-1">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap px-3 py-1.5 rounded-md text-xs font-medium ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{t}</button>
          ))}
        </div>
      </div>
      <div className="flex-1 p-6 page-enter overflow-x-auto">
        {tab === 'Dashboard' && <DashboardOverview farmers={farmers} factories={factories} listings={listings} negotiations={negotiations} />}
        {tab === 'Farmers' && <FarmersTable farmers={farmers} reload={reload} />}
        {tab === 'Factories' && <FactoriesTable factories={factories} reload={reload} />}
        {tab === 'Listings' && <ListingsTable listings={listings} farmers={farmers} reload={reload} />}
        {tab === 'Negotiations' && <NegotiationsTable negotiations={negotiations} farmers={farmers} factories={factories} listings={listings} reload={reload} viewThread={viewThread} setViewThread={setViewThread} />}
        {tab === 'Requirements' && <RequirementsTable requirements={requirements} factories={factories} reload={reload} />}
        {tab === 'Reports' && <Reports farmers={farmers} factories={factories} listings={listings} negotiations={negotiations} csvExport={csvExport} />}
      </div>
    </div>
  );
}

// ── Stat card with count-up ───────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, prefix = '' }: { label: string; value: number; icon: ElementType; prefix?: string }) {
  const count = useCountUp(value);
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-5 w-5 text-primary" />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="text-xl font-bold">{prefix}{count.toLocaleString('en-IN')}</div>
    </div>
  );
}

function DashboardOverview({ farmers, factories, listings, negotiations }: { farmers: Farmer[]; factories: Factory[]; listings: CropListing[]; negotiations: Negotiation[] }) {
  const activeListings = listings.filter(l => l.status === 'active');
  const totalValue = activeListings.reduce((s, l) => s + l.pricePerUnit * l.quantity, 0);

  const cropData = useMemo(() => {
    const map: Record<string, number> = {};
    listings.forEach(l => { map[l.cropName] = (map[l.cropName] || 0) + 1; });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [listings]);

  const factoryTypeData = useMemo(() => {
    const map: Record<string, number> = {};
    factories.forEach(f => { map[f.processingType] = (map[f.processingType] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [factories]);

  const last7 = useMemo(() => {
    const days: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      days[d] = 0;
    }
    listings.forEach(l => { const d = l.dateCreated.slice(0, 10); if (d in days) days[d]++; });
    return Object.entries(days).map(([date, count]) => ({ date: date.slice(5), count }));
  }, [listings]);

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard label="Registered Farmers" value={farmers.length} icon={Users} />
        <StatCard label="Registered Factories" value={factories.length} icon={FactoryIcon} />
        <StatCard label="Active Listings" value={activeListings.length} icon={List} />
        <StatCard label="Deals Done" value={negotiations.filter(n => n.status === 'done').length} icon={MessageSquare} />
        <StatCard label="Total Listing Value (₹)" value={totalValue} icon={IndianRupee} prefix="₹" />
        <StatCard label="Pending Negotiations" value={negotiations.filter(n => n.status === 'pending' || n.status === 'counter-offered').length} icon={Clock} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="font-display font-semibold mb-4">Crop-wise Listings</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={cropData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis /><Tooltip /><Bar dataKey="count" fill="hsl(153, 46%, 18%)" radius={[4,4,0,0]} /></BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="font-display font-semibold mb-4">Factory Types</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart><Pie data={factoryTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name }) => name}>{factoryTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="font-display font-semibold mb-4">Listings (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={last7}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis /><Tooltip /><Line type="monotone" dataKey="count" stroke="#F59E0B" strokeWidth={2} /></LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ── Farmers Table with filters ────────────────────────────────────────────────
function FarmersTable({ farmers, reload }: { farmers: Farmer[]; reload: () => void }) {
  const [stateFilter, setStateFilter] = useState('');
  const [nameSearch, setNameSearch] = useState('');
  const states = useMemo(() => [...new Set(farmers.map(f => f.state))].sort(), [farmers]);
  const filtered = farmers
    .filter(f => !stateFilter || f.state === stateFilter)
    .filter(f => !nameSearch || f.fullName.toLowerCase().includes(nameSearch.toLowerCase()));

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-4">All Farmers</h2>
      <div className="flex flex-wrap gap-3 mb-4">
        <input placeholder="Search by name..." value={nameSearch} onChange={e => setNameSearch(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm w-48" />
        <select value={stateFilter} onChange={e => setStateFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm">
          <option value="">All States</option>
          {states.map(s => <option key={s}>{s}</option>)}
        </select>
        {(stateFilter || nameSearch) && (
          <button onClick={() => { setStateFilter(''); setNameSearch(''); }} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left">
            <th className="p-2">Name</th><th className="p-2">Mobile</th><th className="p-2">Village</th><th className="p-2">District</th><th className="p-2">State</th><th className="p-2">Aadhaar</th><th className="p-2">Status</th><th className="p-2">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(f => (
              <tr key={f.id} className="border-b border-border hover:bg-accent/30">
                <td className="p-2 font-medium">{f.fullName}</td>
                <td className="p-2">{f.mobile}</td>
                <td className="p-2">{f.village}</td>
                <td className="p-2">{f.district}</td>
                <td className="p-2">{f.state}</td>
                <td className="p-2">****{f.aadhaarLast4}</td>
                <td className="p-2"><span className={`text-xs px-2 py-0.5 rounded-full ${f.status === 'active' ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}`}>{f.status}</span></td>
                <td className="p-2 flex gap-2">
                  <button onClick={() => { updateFarmer(f.id, { status: f.status === 'active' ? 'suspended' : 'active' }); reload(); showToast.success('Updated'); }} className="text-xs text-primary hover:underline">{f.status === 'active' ? 'Suspend' : 'Activate'}</button>
                  <button onClick={() => { deleteFarmer(f.id); reload(); showToast.success('Deleted'); }} className="text-xs text-destructive hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center py-8 text-muted-foreground text-sm">No farmers match filters</p>}
      </div>
    </div>
  );
}

// ── Factories Table with filters ──────────────────────────────────────────────
function FactoriesTable({ factories, reload }: { factories: Factory[]; reload: () => void }) {
  const [stateFilter, setStateFilter] = useState('');
  const states = useMemo(() => [...new Set(factories.map(f => f.state))].sort(), [factories]);
  const filtered = factories.filter(f => !stateFilter || f.state === stateFilter);

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-4">All Factories</h2>
      <div className="flex gap-3 mb-4">
        <select value={stateFilter} onChange={e => setStateFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm">
          <option value="">All States</option>
          {states.map(s => <option key={s}>{s}</option>)}
        </select>
        {stateFilter && <button onClick={() => setStateFilter('')} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left">
            <th className="p-2">Company</th><th className="p-2">Contact</th><th className="p-2">Mobile</th><th className="p-2">Type</th><th className="p-2">State</th><th className="p-2">GSTIN</th><th className="p-2">Capacity</th><th className="p-2">Status</th><th className="p-2">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(f => (
              <tr key={f.id} className="border-b border-border hover:bg-accent/30">
                <td className="p-2 font-medium">{f.companyName}</td>
                <td className="p-2">{f.contactPerson}</td>
                <td className="p-2">{f.mobile}</td>
                <td className="p-2">{f.processingType}</td>
                <td className="p-2">{f.state}</td>
                <td className="p-2 text-xs">{f.gstin}</td>
                <td className="p-2">{f.annualCapacity}T</td>
                <td className="p-2"><span className={`text-xs px-2 py-0.5 rounded-full ${f.status === 'active' ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}`}>{f.status}</span></td>
                <td className="p-2 flex gap-2">
                  <button onClick={() => { updateFactory(f.id, { status: f.status === 'active' ? 'suspended' : 'active' }); reload(); showToast.success('Updated'); }} className="text-xs text-primary hover:underline">{f.status === 'active' ? 'Suspend' : 'Activate'}</button>
                  <button onClick={() => { deleteFactory(f.id); reload(); showToast.success('Deleted'); }} className="text-xs text-destructive hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Listings Table with filters + Edit modal ──────────────────────────────────
function ListingsTable({ listings, farmers, reload }: { listings: CropListing[]; farmers: Farmer[]; reload: () => void }) {
  const [cropFilter, setCropFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editListing, setEditListing] = useState<CropListing | null>(null);
  const [editForm, setEditForm] = useState({ cropName: '', cropVariety: '', quantity: 0, pricePerUnit: 0, qualityGrade: 'A' as 'A'|'B'|'C', status: 'active' as CropListing['status'] });

  const filtered = listings
    .filter(l => !cropFilter || l.cropName === cropFilter)
    .filter(l => !statusFilter || l.status === statusFilter);

  const openEdit = (l: CropListing) => {
    setEditListing(l);
    setEditForm({ cropName: l.cropName, cropVariety: l.cropVariety, quantity: l.quantity, pricePerUnit: l.pricePerUnit, qualityGrade: l.qualityGrade, status: l.status });
  };

  const saveEdit = () => {
    if (!editListing) return;
    updateListing(editListing.id, editForm);
    showToast.success('Listing updated');
    setEditListing(null);
    reload();
  };

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-4">All Listings</h2>
      <div className="flex flex-wrap gap-3 mb-4">
        <select value={cropFilter} onChange={e => setCropFilter(e.target.value)} className="rounded-md border border-input bg-background px-3 py-1.5 text-sm">
          <option value="">All Crops</option>
          {cropOptions.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="rounded-md border border-input bg-background px-3 py-1.5 text-sm">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="sold">Sold</option>
          <option value="negotiated">Negotiated</option>
        </select>
        {(cropFilter || statusFilter) && <button onClick={() => { setCropFilter(''); setStatusFilter(''); }} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>}
      </div>

      {/* Edit Modal */}
      {editListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card rounded-lg border border-border p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold">Edit Listing</h3>
              <button onClick={() => setEditListing(null)}><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Crop Name</label>
                <select value={editForm.cropName} onChange={e => setEditForm(p => ({ ...p, cropName: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  {cropOptions.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Variety</label>
                <input value={editForm.cropVariety} onChange={e => setEditForm(p => ({ ...p, cropVariety: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Quantity (Qtl)</label>
                  <input type="number" value={editForm.quantity} onChange={e => setEditForm(p => ({ ...p, quantity: Number(e.target.value) }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Price (₹/Qtl)</label>
                  <input type="number" value={editForm.pricePerUnit} onChange={e => setEditForm(p => ({ ...p, pricePerUnit: Number(e.target.value) }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Grade</label>
                  <select value={editForm.qualityGrade} onChange={e => setEditForm(p => ({ ...p, qualityGrade: e.target.value as 'A'|'B'|'C' }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option>A</option><option>B</option><option>C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select value={editForm.status} onChange={e => setEditForm(p => ({ ...p, status: e.target.value as CropListing['status'] }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="sold">Sold</option>
                    <option value="negotiated">Negotiated</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={saveEdit} className="flex-1 bg-primary text-primary-foreground py-2 rounded-md text-sm font-medium hover:opacity-90">Save Changes</button>
              <button onClick={() => setEditListing(null)} className="flex-1 border border-border py-2 rounded-md text-sm text-muted-foreground hover:bg-accent">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left">
            <th className="p-2">Farmer</th><th className="p-2">Crop</th><th className="p-2">Variety</th><th className="p-2">Qty</th><th className="p-2">Price</th><th className="p-2">Grade</th><th className="p-2">Location</th><th className="p-2">Status</th><th className="p-2">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(l => {
              const f = farmers.find(fa => fa.id === l.farmerId);
              return (
                <tr key={l.id} className="border-b border-border hover:bg-accent/30">
                  <td className="p-2">{f?.fullName || '-'}</td>
                  <td className="p-2 font-medium">{l.cropName}</td>
                  <td className="p-2">{l.cropVariety}</td>
                  <td className="p-2">{l.quantity} {l.unit}</td>
                  <td className="p-2">₹{l.pricePerUnit}</td>
                  <td className="p-2">{l.qualityGrade}</td>
                  <td className="p-2">{l.location}</td>
                  <td className="p-2"><span className={`text-xs px-2 py-0.5 rounded-full ${l.status === 'active' ? 'bg-success/20 text-success' : l.status === 'sold' ? 'bg-muted text-muted-foreground' : 'bg-warning/20 text-warning'}`}>{l.status}</span></td>
                  <td className="p-2 flex gap-2">
                    <button onClick={() => openEdit(l)} className="text-xs text-primary hover:underline flex items-center gap-0.5"><Edit2 className="h-3 w-3" />Edit</button>
                    <button onClick={() => { delListing(l.id); reload(); showToast.success('Deleted'); }} className="text-xs text-destructive hover:underline">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center py-8 text-muted-foreground text-sm">No listings match filters</p>}
      </div>
    </div>
  );
}

// ── Negotiations Table with deal-done badge ───────────────────────────────────
function NegotiationsTable({ negotiations, farmers, factories, listings, reload, viewThread, setViewThread }: {
  negotiations: Negotiation[]; farmers: Farmer[]; factories: Factory[]; listings: CropListing[];
  reload: () => void; viewThread: string | null; setViewThread: (id: string | null) => void;
}) {
  const statusBadge = (s: string) => {
    if (s === 'done') return <span className="text-xs px-2 py-0.5 rounded-full bg-success/20 text-success font-medium">✅ Deal Done</span>;
    if (s === 'accepted') return <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">accepted</span>;
    if (s === 'declined') return <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/20 text-destructive">declined</span>;
    return <span className="text-xs px-2 py-0.5 rounded-full bg-warning/20 text-warning">{s}</span>;
  };

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-4">All Negotiations</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left">
            <th className="p-2">Farmer</th><th className="p-2">Factory</th><th className="p-2">Crop</th><th className="p-2">Original ₹</th><th className="p-2">Offered ₹</th><th className="p-2">Qty</th><th className="p-2">Status</th><th className="p-2">Actions</th>
          </tr></thead>
          <tbody>
            {negotiations.map(n => {
              const f = farmers.find(fa => fa.id === n.farmerId);
              const fc = factories.find(fa => fa.id === n.factoryId);
              const l = listings.find(li => li.id === n.listingId);
              const lastMsg = n.messages[n.messages.length - 1];
              return (
                <tr key={n.id} className="border-b border-border hover:bg-accent/30">
                  <td className="p-2">{f?.fullName || '-'}</td>
                  <td className="p-2">{fc?.companyName || '-'}</td>
                  <td className="p-2">{l?.cropName || '-'}</td>
                  <td className="p-2">₹{l?.pricePerUnit}</td>
                  <td className="p-2">₹{lastMsg?.price}</td>
                  <td className="p-2">{lastMsg?.quantity}</td>
                  <td className="p-2">{statusBadge(n.status)}</td>
                  <td className="p-2 flex gap-2">
                    <button onClick={() => setViewThread(viewThread === n.id ? null : n.id)} className="text-xs text-primary hover:underline flex items-center gap-0.5"><Eye className="h-3 w-3" />Thread</button>
                    <button onClick={() => { deleteNegotiation(n.id); reload(); showToast.success('Deleted'); }} className="text-xs text-destructive hover:underline">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {viewThread && (() => {
        const neg = negotiations.find(n => n.id === viewThread);
        if (!neg) return null;
        const f = farmers.find(fa => fa.id === neg.farmerId);
        const fc = factories.find(fa => fa.id === neg.factoryId);
        return (
          <div className="mt-4 bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold">Thread: {f?.fullName} ↔ {fc?.companyName}</h3>
              {neg.status === 'done' && <span className="text-sm font-medium text-success">✅ Deal Confirmed</span>}
            </div>
            <div className="space-y-2">
              {neg.messages.map((m, i) => (
                <div key={i} className={`text-xs p-3 rounded-md ${m.sender === 'farmer' ? 'bg-primary/10 ml-8' : 'bg-muted mr-8'}`}>
                  <div className="flex justify-between mb-1"><span className="font-medium">{m.sender === 'farmer' ? f?.fullName : fc?.companyName}</span><span className="text-muted-foreground">{new Date(m.timestamp).toLocaleString()}</span></div>
                  <p>₹{m.price} × {m.quantity}</p>
                  <p className="text-muted-foreground mt-0.5">{m.message}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ── Requirements Table with Edit modal ───────────────────────────────────────
function RequirementsTable({ requirements, factories, reload }: { requirements: FactoryRequirement[]; factories: Factory[]; reload: () => void }) {
  const [editReq, setEditReq] = useState<FactoryRequirement | null>(null);
  const [editForm, setEditForm] = useState({ cropType: '', quantityNeeded: 0, targetPrice: 0, qualityGrade: 'A' as 'A'|'B'|'C', deliveryTimeline: '', status: 'open' as FactoryRequirement['status'] });

  const openEdit = (r: FactoryRequirement) => {
    setEditReq(r);
    setEditForm({ cropType: r.cropType, quantityNeeded: r.quantityNeeded, targetPrice: r.targetPrice, qualityGrade: r.qualityGrade, deliveryTimeline: r.deliveryTimeline, status: r.status });
  };

  const saveEdit = () => {
    if (!editReq) return;
    updateRequirement(editReq.id, editForm);
    showToast.success('Requirement updated');
    setEditReq(null);
    reload();
  };

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-4">All Requirements</h2>

      {editReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card rounded-lg border border-border p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold">Edit Requirement</h3>
              <button onClick={() => setEditReq(null)}><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Crop Type</label>
                <select value={editForm.cropType} onChange={e => setEditForm(p => ({ ...p, cropType: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  {cropOptions.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Quantity (Qtl)</label>
                  <input type="number" value={editForm.quantityNeeded} onChange={e => setEditForm(p => ({ ...p, quantityNeeded: Number(e.target.value) }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Max Price (₹)</label>
                  <input type="number" value={editForm.targetPrice} onChange={e => setEditForm(p => ({ ...p, targetPrice: Number(e.target.value) }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Grade</label>
                  <select value={editForm.qualityGrade} onChange={e => setEditForm(p => ({ ...p, qualityGrade: e.target.value as 'A'|'B'|'C' }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option>A</option><option>B</option><option>C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select value={editForm.status} onChange={e => setEditForm(p => ({ ...p, status: e.target.value as FactoryRequirement['status'] }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="open">Open</option>
                    <option value="fulfilled">Fulfilled</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Timeline</label>
                <input type="date" value={editForm.deliveryTimeline} onChange={e => setEditForm(p => ({ ...p, deliveryTimeline: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={saveEdit} className="flex-1 bg-primary text-primary-foreground py-2 rounded-md text-sm font-medium hover:opacity-90">Save Changes</button>
              <button onClick={() => setEditReq(null)} className="flex-1 border border-border py-2 rounded-md text-sm text-muted-foreground hover:bg-accent">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left">
            <th className="p-2">Factory</th><th className="p-2">Crop</th><th className="p-2">Qty</th><th className="p-2">Price</th><th className="p-2">Grade</th><th className="p-2">Timeline</th><th className="p-2">Status</th><th className="p-2">Actions</th>
          </tr></thead>
          <tbody>
            {requirements.map(r => {
              const fc = factories.find(f => f.id === r.factoryId);
              return (
                <tr key={r.id} className="border-b border-border hover:bg-accent/30">
                  <td className="p-2">{fc?.companyName || '-'}</td>
                  <td className="p-2 font-medium">{r.cropType}</td>
                  <td className="p-2">{r.quantityNeeded} Qtl</td>
                  <td className="p-2">₹{r.targetPrice}</td>
                  <td className="p-2">{r.qualityGrade}</td>
                  <td className="p-2">{r.deliveryTimeline}</td>
                  <td className="p-2"><span className={`text-xs px-2 py-0.5 rounded-full ${r.status === 'open' ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'}`}>{r.status}</span></td>
                  <td className="p-2 flex gap-2">
                    <button onClick={() => openEdit(r)} className="text-xs text-primary hover:underline flex items-center gap-0.5"><Edit2 className="h-3 w-3" />Edit</button>
                    <button onClick={() => { delReq(r.id); reload(); showToast.success('Deleted'); }} className="text-xs text-destructive hover:underline">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Reports ───────────────────────────────────────────────────────────────────
function Reports({ farmers, factories, listings, negotiations, csvExport }: {
  farmers: Farmer[]; factories: Factory[]; listings: CropListing[]; negotiations: Negotiation[];
  csvExport: (data: Record<string, unknown>[], filename: string) => void;
}) {
  const cropSummary = useMemo(() => {
    const map: Record<string, { qty: number; value: number }> = {};
    listings.forEach(l => {
      if (!map[l.cropName]) map[l.cropName] = { qty: 0, value: 0 };
      map[l.cropName].qty += l.quantity;
      map[l.cropName].value += l.quantity * l.pricePerUnit;
    });
    return Object.entries(map).map(([crop, d]) => ({ crop, totalQty: d.qty, totalValue: d.value }));
  }, [listings]);

  const stateSummary = useMemo(() => {
    const map: Record<string, number> = {};
    farmers.forEach(f => { map[f.state] = (map[f.state] || 0) + 1; });
    return Object.entries(map).map(([state, count]) => ({ state, farmerCount: count }));
  }, [farmers]);

  const factoryDeals = useMemo(() => {
    const map: Record<string, number> = {};
    negotiations.filter(n => n.status === 'accepted' || n.status === 'done').forEach(n => {
      const fc = factories.find(f => f.id === n.factoryId);
      const name = fc?.companyName || n.factoryId;
      map[name] = (map[name] || 0) + 1;
    });
    return Object.entries(map).map(([factory, deals]) => ({ factory, deals }));
  }, [negotiations, factories]);

  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-6">Reports & Stats</h2>
      <div className="space-y-8">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-semibold">Crop-wise Summary</h3>
            <button onClick={() => csvExport(cropSummary as any, 'crop_summary.csv')} className="flex items-center gap-1 text-xs text-primary hover:underline"><Download className="h-3 w-3" />Export CSV</button>
          </div>
          <table className="w-full text-sm"><thead><tr className="border-b border-border text-left"><th className="p-2">Crop</th><th className="p-2">Total Qty</th><th className="p-2">Total Value (₹)</th></tr></thead>
            <tbody>{cropSummary.map(r => <tr key={r.crop} className="border-b border-border"><td className="p-2">{r.crop}</td><td className="p-2">{r.totalQty}</td><td className="p-2">₹{r.totalValue.toLocaleString()}</td></tr>)}</tbody>
          </table>
        </div>
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-semibold">State-wise Farmers</h3>
            <button onClick={() => csvExport(stateSummary as any, 'state_farmers.csv')} className="flex items-center gap-1 text-xs text-primary hover:underline"><Download className="h-3 w-3" />Export CSV</button>
          </div>
          <table className="w-full text-sm"><thead><tr className="border-b border-border text-left"><th className="p-2">State</th><th className="p-2">Farmer Count</th></tr></thead>
            <tbody>{stateSummary.map(r => <tr key={r.state} className="border-b border-border"><td className="p-2">{r.state}</td><td className="p-2">{r.farmerCount}</td></tr>)}</tbody>
          </table>
        </div>
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-semibold">Factory-wise Deals</h3>
            <button onClick={() => csvExport(factoryDeals as any, 'factory_deals.csv')} className="flex items-center gap-1 text-xs text-primary hover:underline"><Download className="h-3 w-3" />Export CSV</button>
          </div>
          <table className="w-full text-sm"><thead><tr className="border-b border-border text-left"><th className="p-2">Factory</th><th className="p-2">Deals</th></tr></thead>
            <tbody>{factoryDeals.map(r => <tr key={r.factory} className="border-b border-border"><td className="p-2">{r.factory}</td><td className="p-2">{r.deals}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
