import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { getListings, getNegotiations, getFarmers, getFactories, addNegotiation, updateNegotiation, getRequirements, addRequirement, updateRequirement, deleteRequirement as delReq } from '@/lib/storage';
import { CropListing, Negotiation, FactoryRequirement, Farmer } from '@/lib/types';
import { showToast } from '@/components/Toast';
import { Search, Filter, MessageSquare, Plus, Edit2, Trash2, Send, X, ClipboardList } from 'lucide-react';
import SkeletonCard from '@/components/SkeletonCard';

const cropEmoji: Record<string, string> = {
  Soybean: '🫘', Wheat: '🌾', Cotton: '🌿', Rice: '🍚', 'Basmati Rice': '🍚',
  Onion: '🧅', Mustard: '🌻', Cumin: '🌿', Groundnut: '🥜', Maize: '🌽',
  Sugarcane: '🎋', Pulses: '🫘', Bajra: '🌾', Tomato: '🍅', Potato: '🥔',
};

const cropOptions = ['Wheat', 'Rice', 'Soybean', 'Maize', 'Cotton', 'Sugarcane', 'Onion', 'Tomato', 'Potato', 'Pulses', 'Mustard', 'Cumin', 'Groundnut', 'Basmati Rice', 'Bajra', 'Other'];

export default function FactoryDashboard() {
  const { session } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const factory = getFactories().find(f => f.id === session?.id);

  // Derive tab from URL: /factory/browse → 'browse', /factory/requirements → 'requirements'
  const pathSegment = location.pathname.split('/').pop() || 'dashboard';
  const tab: 'browse' | 'requirements' = pathSegment === 'requirements' ? 'requirements' : 'browse';
  const setTab = (t: 'browse' | 'requirements') => navigate(`/factory/${t}`);

  // Active negotiations count for badge
  const activeNegs = getNegotiations().filter(n => n.factoryId === session?.id && (n.status === 'pending' || n.status === 'counter-offered')).length;

  return (
    <div className="container py-8">
      {/* Welcome */}
      <div className="mb-8 p-6 rounded-lg bg-primary text-primary-foreground grain-overlay relative overflow-hidden">
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold mb-1">Welcome, {factory?.companyName || session?.name}!</h1>
            <p className="opacity-80 text-sm">{factory?.processingType} • {factory?.district}, {factory?.state}</p>
          </div>
          {activeNegs > 0 && (
            <div className="relative">
              <MessageSquare className="h-7 w-7 text-primary-foreground/80" />
              <span className="notif-badge">{activeNegs}</span>
            </div>
          )}
        </div>
      </div>

      {/* Tab switch */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('browse')} className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === 'browse' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:bg-accent'}`}>
          <Search className="h-4 w-4" /> Browse Crops
        </button>
        <button onClick={() => setTab('requirements')} className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === 'requirements' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:bg-accent'}`}>
          <ClipboardList className="h-4 w-4" /> My Requirements
        </button>
      </div>

      {tab === 'browse' ? <BrowseListings factoryId={session!.id} /> : <RequirementsBoard factoryId={session!.id} />}
    </div>
  );
}

function BrowseListings({ factoryId }: { factoryId: string }) {
  const [listings, setListings] = useState<CropListing[]>([]);
  const [farmers, setFarmersState] = useState<Farmer[]>([]);
  const [negotiations, setNegs] = useState<Negotiation[]>([]);
  const [filters, setFilters] = useState({ crop: '', state: '', minPrice: '', maxPrice: '', grade: '' as string, minQty: '', sort: 'newest' });
  const [negModal, setNegModal] = useState<string | null>(null);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerQty, setOfferQty] = useState('');
  const [offerMsg, setOfferMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const reload = () => {
    setListings(getListings().filter(l => l.status === 'active'));
    setFarmersState(getFarmers());
    setNegs(getNegotiations().filter(n => n.factoryId === factoryId));
  };
  useEffect(() => {
    const t = setTimeout(() => { reload(); setLoading(false); }, 400);
    return () => clearTimeout(t);
  }, [factoryId]);

  let filtered = [...listings];
  if (filters.crop) filtered = filtered.filter(l => l.cropName === filters.crop);
  if (filters.state) filtered = filtered.filter(l => l.state.toLowerCase().includes(filters.state.toLowerCase()));
  if (filters.grade) filtered = filtered.filter(l => l.qualityGrade === filters.grade);
  if (filters.minPrice) filtered = filtered.filter(l => l.pricePerUnit >= Number(filters.minPrice));
  if (filters.maxPrice) filtered = filtered.filter(l => l.pricePerUnit <= Number(filters.maxPrice));
  if (filters.minQty) filtered = filtered.filter(l => l.quantity >= Number(filters.minQty));
  if (filters.sort === 'price-asc') filtered.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
  else if (filters.sort === 'qty') filtered.sort((a, b) => b.quantity - a.quantity);
  else filtered.sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime());

  const submitOffer = (listingId: string) => {
    if (!offerPrice || !offerQty || !offerMsg) { showToast.error('Fill all fields'); return; }
    const listing = listings.find(l => l.id === listingId);
    if (!listing) return;
    const existing = negotiations.find(n => n.listingId === listingId);
    if (existing) {
      const msgs = [...existing.messages, { sender: 'factory' as const, price: Number(offerPrice), quantity: Number(offerQty), message: offerMsg, timestamp: new Date().toISOString() }];
      updateNegotiation(existing.id, { messages: msgs, status: 'pending' });
    } else {
      addNegotiation({
        listingId, farmerId: listing.farmerId, factoryId,
        status: 'pending',
        messages: [{ sender: 'factory', price: Number(offerPrice), quantity: Number(offerQty), message: offerMsg, timestamp: new Date().toISOString() }],
      });
    }
    showToast.success('Offer sent!');
    setOfferPrice(''); setOfferQty(''); setOfferMsg('');
    setNegModal(null);
    reload();
  };

  return (
    <div>
      {/* Filter bar */}
      <div className="bg-card border border-border rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 mb-3 text-sm font-medium text-muted-foreground"><Filter className="h-4 w-4" /> Filters</div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <select value={filters.crop} onChange={e => setFilters(p => ({ ...p, crop: e.target.value }))} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm">
            <option value="">All Crops</option>
            {cropOptions.map(c => <option key={c}>{c}</option>)}
          </select>
          <input placeholder="State" value={filters.state} onChange={e => setFilters(p => ({ ...p, state: e.target.value }))} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm" />
          <input type="number" placeholder="Min ₹" value={filters.minPrice} onChange={e => setFilters(p => ({ ...p, minPrice: e.target.value }))} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm" />
          <input type="number" placeholder="Max ₹" value={filters.maxPrice} onChange={e => setFilters(p => ({ ...p, maxPrice: e.target.value }))} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm" />
          <select value={filters.grade} onChange={e => setFilters(p => ({ ...p, grade: e.target.value }))} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm">
            <option value="">All Grades</option>
            <option>A</option><option>B</option><option>C</option>
          </select>
          <select value={filters.sort} onChange={e => setFilters(p => ({ ...p, sort: e.target.value }))} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm">
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low–High</option>
            <option value="qty">Quantity</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(l => {
            const f = farmers.find(fa => fa.id === l.farmerId);
            const hasNeg = negotiations.some(n => n.listingId === l.id);
            const photo = (l as any).photoBase64;
            return (
              <div key={l.id} className="card-hover bg-card border border-border rounded-lg overflow-hidden">
                <div className="bg-primary/5 p-4 flex items-start gap-3">
                  {photo
                    ? <img src={photo} alt={l.cropName} className="w-14 h-14 rounded-md object-cover border border-border flex-shrink-0" />
                    : <div className="w-14 h-14 rounded-md bg-muted/40 flex items-center justify-center text-3xl flex-shrink-0">{cropEmoji[l.cropName] || '🌾'}</div>
                  }
                  <div>
                    <h3 className="font-display font-semibold text-lg">{l.cropName} <span className="text-sm font-normal text-muted-foreground">({l.cropVariety})</span></h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{f?.fullName?.split(' ')[0]} • {l.location}, {l.district}</p>
                  </div>
                </div>
                <div className="p-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Quantity</span><span className="font-medium">{l.quantity} {l.unit}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-medium">₹{l.pricePerUnit}/{l.unit}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Grade</span><span className="font-medium">{l.qualityGrade}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Harvest</span><span>{l.harvestDate}</span></div>
                  {l.description && <p className="text-xs text-muted-foreground pt-1 border-t border-border">{l.description}</p>}
                </div>
                <div className="border-t border-border p-3">
                  <button onClick={() => setNegModal(l.id)} className="btn-micro w-full flex items-center justify-center gap-1 bg-secondary text-secondary-foreground py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
                    <MessageSquare className="h-4 w-4" /> {hasNeg ? 'Continue Negotiation' : 'Make Offer'}
                  </button>
                </div>

                {negModal === l.id && (
                  <div className="border-t border-border bg-accent/30 p-4">
                    {negotiations.filter(n => n.listingId === l.id).map(neg => (
                      <div key={neg.id} className="neg-card mb-3 space-y-1.5">
                        {neg.messages.map((m, i) => (
                          <div key={i} className={`text-xs p-2 rounded ${m.sender === 'factory' ? 'bg-primary/10 ml-4' : 'bg-muted mr-4'}`}>
                            <div className="flex justify-between mb-0.5">
                              <span className="font-medium">{m.sender === 'factory' ? 'You' : f?.fullName}</span>
                              <span className="text-muted-foreground">{new Date(m.timestamp).toLocaleDateString()}</span>
                            </div>
                            <p>₹{m.price} × {m.quantity} {l.unit}</p>
                            <p className="text-muted-foreground">{m.message}</p>
                          </div>
                        ))}
                        <div className={`text-xs px-2 py-0.5 rounded-full inline-block ${neg.status === 'done' ? 'bg-success/20 text-success' : neg.status === 'accepted' ? 'bg-primary/20 text-primary' : neg.status === 'declined' ? 'bg-destructive/20 text-destructive' : 'bg-warning/20 text-warning'}`}>
                          {neg.status === 'done' ? '✅ Deal Done' : neg.status}
                        </div>
                      </div>
                    ))}
                    <div className="space-y-2 mt-2">
                      <div className="flex gap-2">
                        <input type="number" placeholder="₹ Price" value={offerPrice} onChange={e => setOfferPrice(e.target.value)} className="flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm" />
                        <input type="number" placeholder="Quantity" value={offerQty} onChange={e => setOfferQty(e.target.value)} className="flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm" />
                      </div>
                      <input placeholder="Message / note" value={offerMsg} onChange={e => setOfferMsg(e.target.value)} className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm" />
                      <div className="flex gap-2">
                        <button onClick={() => submitOffer(l.id)} className="btn-micro flex items-center gap-1 bg-primary text-primary-foreground px-4 py-1.5 rounded-md text-sm font-medium"><Send className="h-3.5 w-3.5" />Send Offer</button>
                        <button onClick={() => setNegModal(null)} className="text-sm text-muted-foreground hover:text-foreground">Cancel</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {!loading && filtered.length === 0 && <p className="text-center py-12 text-muted-foreground">No listings match your filters</p>}
    </div>
  );
}

function RequirementsBoard({ factoryId }: { factoryId: string }) {
  const [reqs, setReqs] = useState<FactoryRequirement[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    cropType: 'Wheat', quantityNeeded: 0, targetPrice: 0, qualityGrade: 'A' as 'A' | 'B' | 'C',
    deliveryLocation: '', deliveryTimeline: '', notes: '', status: 'open' as 'open' | 'fulfilled' | 'cancelled',
  });

  const reload = () => setReqs(getRequirements().filter(r => r.factoryId === factoryId));
  useEffect(reload, [factoryId]);

  const resetForm = () => { setForm({ cropType: 'Wheat', quantityNeeded: 0, targetPrice: 0, qualityGrade: 'A', deliveryLocation: '', deliveryTimeline: '', notes: '', status: 'open' }); setEditId(null); setShowForm(false); };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.quantityNeeded || !form.targetPrice || !form.deliveryLocation || !form.deliveryTimeline) {
      showToast.error('Fill all required fields'); return;
    }
    if (editId) {
      updateRequirement(editId, form);
      showToast.success('Requirement updated');
    } else {
      addRequirement({ ...form, factoryId });
      showToast.success('Requirement posted');
    }
    resetForm();
    reload();
  };

  const startEdit = (r: FactoryRequirement) => {
    setForm({ cropType: r.cropType, quantityNeeded: r.quantityNeeded, targetPrice: r.targetPrice, qualityGrade: r.qualityGrade, deliveryLocation: r.deliveryLocation, deliveryTimeline: r.deliveryTimeline, notes: r.notes, status: r.status as 'open' | 'fulfilled' | 'cancelled' });
    setEditId(r.id);
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-semibold">My Requirements</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-1 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />Add Requirement</button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold">{editId ? 'Edit' : 'New'} Requirement</h3>
            <button onClick={resetForm}><X className="h-5 w-5 text-muted-foreground" /></button>
          </div>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Crop Type *</label>
              <select value={form.cropType} onChange={e => setForm(p => ({ ...p, cropType: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {cropOptions.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quantity (Qtl) *</label>
              <input type="number" value={form.quantityNeeded || ''} onChange={e => setForm(p => ({ ...p, quantityNeeded: Number(e.target.value) }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Target Price (₹/Qtl) *</label>
              <input type="number" value={form.targetPrice || ''} onChange={e => setForm(p => ({ ...p, targetPrice: Number(e.target.value) }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quality Grade</label>
              <select value={form.qualityGrade} onChange={e => setForm(p => ({ ...p, qualityGrade: e.target.value as 'A' | 'B' | 'C' }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option>A</option><option>B</option><option>C</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Delivery Location *</label>
              <input value={form.deliveryLocation} onChange={e => setForm(p => ({ ...p, deliveryLocation: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Timeline *</label>
              <input type="date" value={form.deliveryTimeline} onChange={e => setForm(p => ({ ...p, deliveryTimeline: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium mb-1">Notes</label>
              <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="bg-primary text-primary-foreground px-6 py-2 rounded-md text-sm font-medium hover:opacity-90">{editId ? 'Update' : 'Post'} Requirement</button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reqs.map(r => (
          <div key={r.id} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-display font-semibold">{r.cropType}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full ${r.status === 'open' ? 'bg-success/20 text-success' : r.status === 'fulfilled' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>{r.status}</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Qty</span><span>{r.quantityNeeded} Qtl</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span>₹{r.targetPrice}/Qtl</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Grade</span><span>{r.qualityGrade}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">By</span><span>{r.deliveryTimeline}</span></div>
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => startEdit(r)} className="text-muted-foreground hover:text-foreground"><Edit2 className="h-4 w-4" /></button>
              <button onClick={() => { delReq(r.id); reload(); showToast.success('Deleted'); }} className="text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
      {reqs.length === 0 && <p className="text-center py-12 text-muted-foreground">No requirements posted yet.</p>}
    </div>
  );
}
