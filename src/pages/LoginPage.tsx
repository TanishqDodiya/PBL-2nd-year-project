import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/lib/types';
import { Sprout, Eye, EyeOff, User, Factory, Shield } from 'lucide-react';
import { showToast } from '@/components/Toast';

const tabs: { role: UserRole; label: string; icon: typeof User }[] = [
  { role: 'farmer', label: 'Farmer', icon: User },
  { role: 'factory', label: 'Factory', icon: Factory },
  { role: 'admin', label: 'Admin', icon: Shield },
];

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<UserRole>('farmer');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile || !password) { showToast.error('Please fill all fields'); return; }
    const err = login(activeTab, mobile, password);
    if (err) { showToast.error(err); return; }
    showToast.success('Login successful!');
    if (activeTab === 'farmer') navigate('/farmer/dashboard');
    else if (activeTab === 'factory') navigate('/factory/dashboard');
    else navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background grain-overlay relative p-4">
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sprout className="h-10 w-10 text-primary" />
            <h1 className="font-display text-3xl font-bold text-primary">KrishiSaarthi</h1>
          </div>
          <p className="text-muted-foreground">Connecting Fields to Factories</p>
        </div>

        <div className="bg-card rounded-lg border border-border shadow-lg overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border">
            {tabs.map(tab => (
              <button
                key={tab.role}
                onClick={() => { setActiveTab(tab.role); setMobile(''); setPassword(''); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.role
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                {activeTab === 'admin' ? 'Email' : 'Mobile Number'}
              </label>
              <input
                type={activeTab === 'admin' ? 'email' : 'tel'}
                value={mobile}
                onChange={e => setMobile(e.target.value)}
                placeholder={activeTab === 'admin' ? 'admin@krishisaarthi.in' : 'Enter mobile number'}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button type="submit" className="w-full bg-primary text-primary-foreground py-2.5 rounded-md font-medium hover:opacity-90 transition-opacity">
              Login
            </button>

            {activeTab !== 'admin' && (
              <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link to={activeTab === 'farmer' ? '/register/farmer' : '/register/factory'} className="text-primary font-medium hover:underline">
                  Register here
                </Link>
              </p>
            )}

            {/* Demo credentials */}
            <div className="mt-4 p-3 rounded-md bg-accent text-xs text-accent-foreground">
              <p className="font-semibold mb-1">Demo Credentials:</p>
              {activeTab === 'farmer' && <p>Mobile: 9876543210 | Password: farmer123</p>}
              {activeTab === 'factory' && <p>Mobile: 9123456780 | Password: factory123</p>}
              {activeTab === 'admin' && <p>Email: admin@krishisaarthi.in | Password: Admin@1234</p>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
