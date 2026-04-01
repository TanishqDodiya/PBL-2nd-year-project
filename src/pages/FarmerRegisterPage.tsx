import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { addFarmer } from '@/lib/storage';
import { showToast } from '@/components/Toast';
import { Sprout, Eye, EyeOff } from 'lucide-react';

const states = ['Maharashtra', 'Madhya Pradesh', 'Rajasthan', 'Uttar Pradesh', 'Karnataka', 'Gujarat', 'Punjab', 'Haryana', 'Tamil Nadu', 'Andhra Pradesh'];

export default function FarmerRegisterPage() {
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({
    fullName: '', mobile: '', village: '', district: '', state: 'Maharashtra',
    aadhaarLast4: '', password: '', bankAccount: '', upiId: '',
  });

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.mobile || !form.village || !form.district || !form.aadhaarLast4 || !form.password || !form.bankAccount) {
      showToast.error('Please fill all required fields');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile)) { showToast.error('Mobile must be 10 digits starting with 6-9'); return; }
    if (form.aadhaarLast4.length !== 4) { showToast.error('Enter last 4 digits of Aadhaar'); return; }
    if (!/^\d{11,16}$/.test(form.bankAccount)) { showToast.error('Bank account must be 11-16 digits'); return; }
    if (form.password.length < 6) { showToast.error('Password must be at least 6 characters'); return; }

    addFarmer(form);
    showToast.success('Registration successful! Please login.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sprout className="h-8 w-8 text-primary" />
            <h1 className="font-display text-2xl font-bold text-primary">Farmer Registration</h1>
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name *</label>
                <input value={form.fullName} onChange={e => set('fullName', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mobile Number *</label>
                <input type="tel" maxLength={10} value={form.mobile} onChange={e => set('mobile', e.target.value.replace(/\D/g, ''))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Village / Town *</label>
                <input value={form.village} onChange={e => set('village', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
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
                <label className="block text-sm font-medium mb-1">Aadhaar (last 4 digits) *</label>
                <input maxLength={4} value={form.aadhaarLast4} onChange={e => set('aadhaarLast4', e.target.value.replace(/\D/g, ''))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Bank Account Number *</label>
                <input value={form.bankAccount} onChange={e => set('bankAccount', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">UPI ID (optional)</label>
                <input value={form.upiId} onChange={e => set('upiId', e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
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
              Register as Farmer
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
