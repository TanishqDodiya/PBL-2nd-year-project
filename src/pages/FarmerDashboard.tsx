import { useState, useEffect, useRef } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getListings, getNegotiations, getFarmers, addListing, updateListing, deleteListing as delListing, updateNegotiation, getFactories } from '@/lib/storage';
import { CropListing, Negotiation } from '@/lib/types';
import { showToast } from '@/components/Toast';
import { Plus, Edit2, Trash2, MessageSquare, CheckCircle, XCircle, Wheat, X, Camera } from 'lucide-react';
import SkeletonCard from '@/components/SkeletonCard';

const cropOptions = ['Wheat', 'Rice', 'Soybean', 'Maize', 'Cotton', 'Sugarcane', 'Onion', 'Tomato', 'Potato', 'Pulses', 'Mustard', 'Cumin', 'Groundnut', 'Basmati Rice', 'Bajra', 'Other'];
const gradeOptions: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
const cropEmoji: Record<string, string> = {
  Soybean: '🫘', Wheat: '🌾', Cotton: '🌿', Rice: '🍚', 'Basmati Rice': '🍚',
  Onion: '🧅', Mustard: '🌻', Cumin: '🌿', Groundnut: '🥜', Maize: '🌽',
  Sugarcane: '🎋', Pulses: '🫘', Bajra: '🌾', Tomato: '🍅', Potato: '🥔',
};

// ── Form validation helpers ───────────────────────────────────────────────────
const validators = {
  price: (v: number) => v > 0 && v <= 999999 ? '' : 'Price must be between ₹1 and ₹999999',
  quantity: (v: number) => v > 0 ? '' : 'Quantity must be greater than 0',
};

export default function FarmerDashboard() {
  const { session } = useAuth();
  const location = useLocation();
  // '/farmer/listings' shows the form open by default; '/farmer/dashboard' shows overview
  const isListingsRoute = location.pathname.includes('/listings');

  const [listings, setListings] = useState<CropListing[]>([]);
  const [negotiations, setNegotiations] = useState<Negotiation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [negPanel, setNegPanel] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [counterMsg, setCounterMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const farmer = getFarmers().find(f => f.id === session?.id);

  const reload = () => {
    setListings(getListings().filter(l => l.farmerId === session?.id));
    setNegotiations(getNegotiations().filter(n => n.farmerId === session?.id));
  };

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => { reload(); setLoading(false); }, 400);
    return () => clearTimeout(t);
  }, [session?.id, location.pathname]);

  const [form, setForm] = useState({
    cropName: 'Wheat', cropVariety: '', quantity: 0, unit: 'quintal' as 'quintal' | 'kg',
    pricePerUnit: 0, harvestDate: '', qualityGrade: 'A' as 'A' | 'B' | 'C',
    location: farmer?.village || '', district: farmer?.district || '', state: farmer?.state || '',
    description: '', status: 'active' as 'active' | 'paused', photoBase64: undefined as string | undefined,
  });

  const resetForm = () => {
    setForm({
      cropName: 'Wheat', cropVariety: '', quantity: 0, unit: 'quintal',
      pricePerUnit: 0, harvestDate: '', qualityGrade: 'A',
      location: farmer?.village || '', district: farmer?.district || '', state: farmer?.state || '',
      description: '', status: 'active', photoBase64: undefined,
    });
    setErrors({});
    setEditId(null);
    setShowForm(false);
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setForm(p => ({ ...p, photoBase64: ev.target?.result as string }));
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.cropVariety) errs.cropVariety = 'Variety is required';
    const qErr = validators.quantity(form.quantity);
    if (qErr) errs.quantity = qErr;
    const pErr = validators.price(form.pricePerUnit);
    if (pErr) errs.pricePerUnit = pErr;
    if (!form.harvestDate) errs.harvestDate = 'Harvest date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) { showToast.error('Please fix the errors below'); return; }
    if (editId) {
      updateListing(editId, form);
      showToast.success('Listing updated');
    } else {
      addListing({ ...form, farmerId: session!.id, photo: undefined });
      showToast.success('Listing created');
    }
    resetForm();
    reload();
  };

  const startEdit = (l: CropListing) => {
    setForm({
      cropName: l.cropName, cropVariety: l.cropVariety, quantity: l.quantity, unit: l.unit,
      pricePerUnit: l.pricePerUnit, harvestDate: l.harvestDate, qualityGrade: l.qualityGrade,
      location: l.location, district: l.district, state: l.state,
      description: l.description, status: l.status as 'active' | 'paused',
      photoBase64: (l as any).photoBase64,
    });
    setErrors({});
    setEditId(l.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => { delListing(id); showToast.success('Listing deleted'); reload(); };

  const offersFor = (listingId: string) => negotiations.filter(n => n.listingId === listingId);

  // Pending offers count for badge
  const pendingOffers = negotiations.filter(n => n.status === 'pending' || n.status === 'counter-offered').length;

  const handleNegAction = (negId: string, action: 'accepted' | 'declined' | 'done') => {
    if (action === 'done') {
      updateNegotiation(negId, { status: 'done' });
      const neg = negotiations.find(n => n.id === negId);
      if (neg) updateListing(neg.listingId, { status: 'sold' });
      showToast.success('🎉 Deal Confirmed!');
    } else {
      updateNegotiation(negId, { status: action });
      if (action === 'accepted') {
        const neg = negotiations.find(n => n.id === negId);
        if (neg) updateListing(neg.listingId, { status: 'negotiated' });
      }
      showToast.success(action === 'accepted' ? 'Offer accepted!' : 'Offer declined');
    }
    reload();
    setNegPanel(null);
  };

  const handleCounter = (negId: string) => {
    if (!counterPrice || !counterMsg) { showToast.error('Enter price and message'); return; }
    const neg = negotiations.find(n => n.id === negId);
    if (!neg) return;
    const msgs = [...neg.messages, {
      sender: 'farmer' as const, price: Number(counterPrice),
      quantity: neg.messages[neg.messages.length - 1].quantity,
      message: counterMsg, timestamp: new Date().toISOString(),
    }];
    updateNegotiation(negId, { messages: msgs, status: 'counter-offered' });
    showToast.success('Counter-offer sent');
    setCounterPrice(''); setCounterMsg('');
    reload();
  };

  const statusBadge = (s: string) => {
    const colors: Record<string, string> = {
      active: 'bg-success/20 text-success', paused: 'bg-warning/20 text-warning',
      sold: 'bg-muted text-muted-foreground', negotiated: 'bg-primary/20 text-primary',
    };
    return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors[s] || 'bg-muted text-muted-foreground'}`}>{s}</span>;
  };

  return (
    <div className="container py-8">
      {/* Welcome */}
      <div className="mb-8 p-6 rounded-lg bg-primary text-primary-foreground grain-overlay relative overflow-hidden">
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold mb-1">Welcome, {farmer?.fullName || session?.name}!</h1>
            <p className="opacity-80 text-sm">{farmer?.village}, {farmer?.district} • Verified Farmer ✓</p>
          </div>
          {pendingOffers > 0 && (
            <div className="relative">
              <MessageSquare className="h-7 w-7 text-primary-foreground/80" />
              <span className="notif-badge">{pendingOffers}</span>
            </div>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Active Listings', value: listings.filter(l => l.status === 'active').length },
          { label: 'Total Listings', value: listings.length },
          { label: 'Offers Received', value: negotiations.length },
          { label: 'Deals Done', value: negotiations.filter(n => n.status === 'done').length },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-primary">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Add / Edit Form */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-semibold">My Listings</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-micro flex items-center gap-1 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> Add Listing
        </button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold">{editId ? 'Edit Listing' : 'New Crop Listing'}</h3>
            <button onClick={resetForm}><X className="h-5 w-5 text-muted-foreground" /></button>
          </div>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Crop Name *</label>
              <select value={form.cropName} onChange={e => setForm(p => ({ ...p, cropName: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {cropOptions.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Variety *</label>
              <input value={form.cropVariety} onChange={e => { setForm(p => ({ ...p, cropVariety: e.target.value })); setErrors(p => ({ ...p, cropVariety: '' })); }} className={`w-full rounded-md border px-3 py-2 text-sm ${errors.cropVariety ? 'border-destructive' : 'border-input'} bg-background`} />
              {errors.cropVariety && <p className="text-xs text-destructive mt-1">{errors.cropVariety}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quantity *</label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <input type="number" value={form.quantity || ''} onChange={e => { setForm(p => ({ ...p, quantity: Number(e.target.value) })); setErrors(p => ({ ...p, quantity: '' })); }} className={`w-full rounded-md border px-3 py-2 text-sm ${errors.quantity ? 'border-destructive' : 'border-input'} bg-background`} />
                  {errors.quantity && <p className="text-xs text-destructive mt-1">{errors.quantity}</p>}
                </div>
                <select value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value as 'quintal' | 'kg' }))} className="rounded-md border border-input bg-background px-2 py-2 text-sm w-24">
                  <option value="quintal">Qtl</option><option value="kg">Kg</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Price per unit (₹) *</label>
              <input type="number" value={form.pricePerUnit || ''} onChange={e => { setForm(p => ({ ...p, pricePerUnit: Number(e.target.value) })); setErrors(p => ({ ...p, pricePerUnit: '' })); }} className={`w-full rounded-md border px-3 py-2 text-sm ${errors.pricePerUnit ? 'border-destructive' : 'border-input'} bg-background`} />
              {errors.pricePerUnit && <p className="text-xs text-destructive mt-1">{errors.pricePerUnit}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Harvest Date *</label>
              <input type="date" value={form.harvestDate} onChange={e => { setForm(p => ({ ...p, harvestDate: e.target.value })); setErrors(p => ({ ...p, harvestDate: '' })); }} className={`w-full rounded-md border px-3 py-2 text-sm ${errors.harvestDate ? 'border-destructive' : 'border-input'} bg-background`} />
              {errors.harvestDate && <p className="text-xs text-destructive mt-1">{errors.harvestDate}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quality Grade *</label>
              <select value={form.qualityGrade} onChange={e => setForm(p => ({ ...p, qualityGrade: e.target.value as 'A' | 'B' | 'C' }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {gradeOptions.map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Location</label>
              <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as 'active' | 'paused' }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="active">Active</option><option value="paused">Paused</option>
              </select>
            </div>
            {/* Photo upload */}
            <div>
              <label className="block text-sm font-medium mb-1">Crop Photo (optional)</label>
              <div className="flex items-center gap-3">
                {form.photoBase64
                  ? <img src={form.photoBase64} alt="preview" className="w-14 h-14 rounded-md object-cover border border-border" />
                  : <div className="w-14 h-14 rounded-md border border-dashed border-border flex items-center justify-center text-2xl bg-muted/30">{cropEmoji[form.cropName] || '🌾'}</div>
                }
                <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1 text-xs text-primary border border-primary/30 px-3 py-1.5 rounded-md hover:bg-primary/5">
                  <Camera className="h-3.5 w-3.5" /> Upload Photo
                </button>
                {form.photoBase64 && <button type="button" onClick={() => setForm(p => ({ ...p, photoBase64: undefined }))} className="text-xs text-destructive">Remove</button>}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <button type="submit" className="btn-micro bg-primary text-primary-foreground px-6 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
                {editId ? 'Update Listing' : 'Create Listing'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Listings Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Wheat className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No listings yet. Add your first crop listing!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map(l => {
            const offers = offersFor(l.id);
            const photo = (l as any).photoBase64;
            return (
              <div key={l.id} className="card-hover bg-card border border-border rounded-lg overflow-hidden">
                {/* Crop thumbnail */}
                <div className="bg-primary/5 p-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {photo
                      ? <img src={photo} alt={l.cropName} className="w-14 h-14 rounded-md object-cover border border-border flex-shrink-0" />
                      : <div className="w-14 h-14 rounded-md bg-muted/40 flex items-center justify-center text-3xl flex-shrink-0">{cropEmoji[l.cropName] || '🌾'}</div>
                    }
                    <div>
                      <h3 className="font-display font-semibold text-lg">{l.cropName}</h3>
                      <p className="text-xs text-muted-foreground">{l.cropVariety}</p>
                    </div>
                  </div>
                  {statusBadge(l.status)}
                </div>
                <div className="p-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Quantity</span><span className="font-medium">{l.quantity} {l.unit}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-medium">₹{l.pricePerUnit}/{l.unit}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Grade</span><span className="font-medium">{l.qualityGrade}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Harvest</span><span>{l.harvestDate}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span>{l.location}</span></div>
                </div>
                <div className="border-t border-border p-3 flex items-center justify-between">
                  <button onClick={() => setNegPanel(negPanel === l.id ? null : l.id)} className="flex items-center gap-1 text-xs text-primary font-medium relative">
                    <MessageSquare className="h-3.5 w-3.5" />
                    Offers ({offers.length})
                    {offers.filter(n => n.status === 'pending').length > 0 && (
                      <span className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-destructive text-white text-[10px] font-bold">
                        {offers.filter(n => n.status === 'pending').length}
                      </span>
                    )}
                  </button>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(l)} className="text-muted-foreground hover:text-foreground transition-colors"><Edit2 className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(l.id)} className="text-destructive hover:text-destructive/80 transition-colors"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>

                {/* Negotiation Panel */}
                {negPanel === l.id && offers.length > 0 && (
                  <div className="border-t border-border bg-accent/30 p-4 space-y-4 max-h-80 overflow-y-auto">
                    {offers.map(neg => {
                      const factory = getFactories().find(f => f.id === neg.factoryId);
                      return (
                        <div key={neg.id} className="neg-card bg-card rounded-md border border-border p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">{factory?.companyName || 'Factory'}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${neg.status === 'done' ? 'bg-success/20 text-success' : neg.status === 'accepted' ? 'bg-primary/20 text-primary' : neg.status === 'declined' ? 'bg-destructive/20 text-destructive' : 'bg-warning/20 text-warning'}`}>
                              {neg.status === 'done' ? '✅ Deal Done' : neg.status}
                            </span>
                          </div>
                          {/* Deal confirmed banner */}
                          {neg.status === 'done' && (
                            <div className="mb-2 p-2 rounded-md bg-success/10 border border-success/20 text-xs text-success font-medium text-center">
                              ✅ Deal Confirmed — Listing marked as Sold
                            </div>
                          )}
                          <div className="space-y-1.5">
                            {neg.messages.map((m, i) => (
                              <div key={i} className={`text-xs p-2 rounded ${m.sender === 'farmer' ? 'bg-primary/10 ml-4' : 'bg-muted mr-4'}`}>
                                <div className="flex justify-between mb-0.5">
                                  <span className="font-medium">{m.sender === 'farmer' ? 'You' : factory?.companyName}</span>
                                  <span className="text-muted-foreground">{new Date(m.timestamp).toLocaleDateString()}</span>
                                </div>
                                <p>₹{m.price}/{l.unit} × {m.quantity} {l.unit}</p>
                                <p className="text-muted-foreground mt-0.5">{m.message}</p>
                              </div>
                            ))}
                          </div>
                          {neg.status !== 'accepted' && neg.status !== 'declined' && neg.status !== 'done' && (
                            <div className="mt-3 space-y-2">
                              <div className="flex gap-2">
                                <button onClick={() => handleNegAction(neg.id, 'accepted')} className="btn-micro flex items-center gap-1 text-xs bg-success text-success-foreground px-3 py-1.5 rounded-md"><CheckCircle className="h-3 w-3" />Accept</button>
                                <button onClick={() => handleNegAction(neg.id, 'declined')} className="btn-micro flex items-center gap-1 text-xs bg-destructive text-destructive-foreground px-3 py-1.5 rounded-md"><XCircle className="h-3 w-3" />Decline</button>
                              </div>
                              <div className="flex gap-2">
                                <input type="number" placeholder="₹ Price" value={counterPrice} onChange={e => setCounterPrice(e.target.value)} className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-xs" />
                                <input placeholder="Message" value={counterMsg} onChange={e => setCounterMsg(e.target.value)} className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-xs" />
                                <button onClick={() => handleCounter(neg.id)} className="btn-micro text-xs bg-secondary text-secondary-foreground px-3 py-1 rounded-md font-medium">Counter</button>
                              </div>
                            </div>
                          )}
                          {neg.status === 'accepted' && (
                            <div className="mt-3">
                              <button onClick={() => handleNegAction(neg.id, 'done')} className="btn-micro w-full text-xs bg-success text-success-foreground py-2 rounded-md font-medium">
                                ✅ Confirm Deal Done
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
                {negPanel === l.id && offers.length === 0 && (
                  <div className="border-t border-border p-4 text-center text-xs text-muted-foreground">No offers yet</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
