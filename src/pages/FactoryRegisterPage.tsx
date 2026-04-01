import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { addFactory } from '@/lib/storage';
import { showToast } from '@/components/Toast';
import { Sprout, Eye, EyeOff } from 'lucide-react';

const states = ['Maharashtra', 'Madhya Pradesh', 'Rajasthan', 'Uttar Pradesh', 'Karnataka', 'Gujarat', 'Punjab', 'Haryana', 'Tamil Nadu', 'Andhra Pradesh'];
const processingTypes = ['Flour Mill', 'Rice Mill', 'Oil Extraction', 'Sugar Processing', 'Vegetable Processing', 'Pulse Dal Mill', 'Cold Storage', 'Other'];

export default function FactoryRegisterPage() {
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({
    companyName: '', contactPerson: '', mobile: '', email: '', address: '',
    district: '', state: 'Maharashtra', gstin: '', processingType: 'Flour Mill',
    annualCapacity: 0, password: '',
  });

  const set = (k: string, v: string | number) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName || !form.contactPerson || !form.mobile || !form.email || !form.address || !form.district || !form.gstin || !form.password) {
      showToast.error('Please fill all required fields');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile)) { showToast.error('Mobile must be 10 digits starting with 6-9'); return; }
    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(form.gstin)) {
      showToast.error('Invalid GSTIN format (e.g. 27AABCU9603R1ZM)'); return;
    }
    if (form.password.length < 6) { showToast.error('Password must be at least 6 characters'); return; }

    addFactory({ ...form, annualCapacity: Number(form.annualCapacity) });
    showToast.success('Registration successful! Please login.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sprout className="h-8 w-8 text-primary" />
            <h1 className="font-display text-2xl font-bold text-primary">Factory Registration</h1>
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Company Name *</label>
                <input value={form.companyName} onChange={e => set('companyName', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Contact Person *</label>
                <input value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mobile Number *</label>
                <input type="tel" maxLength={10} value={form.mobile} onChange={e => set('mobile', e.target.value.replace(/\D/g, ''))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email *</label>
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">Factory Address *</label>
                <input value={form.address} onChange={e => set('address', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">District *</label>
                <input value={form.district} onChange={e => set('district', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">State *</label>
                <select value={form.state} onChange={e => set('state', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {states.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">GSTIN *</label>
                <input value={form.gstin} onChange={e => set('gstin', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Processing Type *</label>
                <select value={form.processingType} onChange={e => set('processingType', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  {processingTypes.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Annual Capacity (Tonnes)</label>
                <input type="number" value={form.annualCapacity || ''} onChange={e => set('annualCapacity', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password *</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button type="submit" className="w-full bg-primary text-primary-foreground py-2.5 rounded-md font-medium hover:opacity-90 transition-opacity">
              Register as Factory
            </button>
            <p className="text-center text-sm text-muted-foreground">
              Already registered? <Link to="/login" className="text-primary font-medium hover:underline">Login</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
