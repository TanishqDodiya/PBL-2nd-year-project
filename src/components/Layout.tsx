import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Sprout, LogOut, LayoutDashboard, List, ShoppingCart, ClipboardList, Users, Factory, BarChart3, MessageSquare, Menu, X } from 'lucide-react';
import { useState } from 'react';

function Header() {
  const { session, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = getNavLinks(session?.role);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Sprout className="h-7 w-7 text-primary" />
          <span className="font-display text-xl font-bold text-primary">KrishiSaarthi</span>
        </Link>

        {session && (
          <>
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <span className="hidden sm:block text-sm font-medium text-muted-foreground">
                {session.name}
              </span>
              <button onClick={logout} className="flex items-center gap-1 text-sm text-destructive hover:text-destructive/80 transition-colors">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
              <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Mobile nav */}
      {session && mobileOpen && (
        <div className="md:hidden border-t border-border bg-card p-4 space-y-1">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent'
              }`}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

function getNavLinks(role?: string) {
  if (role === 'farmer') return [
    { to: '/farmer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/farmer/listings', label: 'My Listings', icon: List },
  ];
  if (role === 'factory') return [
    { to: '/factory/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/factory/browse', label: 'Browse Crops', icon: ShoppingCart },
    { to: '/factory/requirements', label: 'Requirements', icon: ClipboardList },
  ];
  if (role === 'admin') return [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/farmers', label: 'Farmers', icon: Users },
    { to: '/admin/factories', label: 'Factories', icon: Factory },
    { to: '/admin/listings', label: 'Listings', icon: List },
    { to: '/admin/negotiations', label: 'Deals', icon: MessageSquare },
    { to: '/admin/requirements', label: 'Requirements', icon: ClipboardList },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  ];
  return [];
}

function Footer() {
  return (
    <footer className="border-t border-border bg-primary text-primary-foreground py-6">
      <div className="container text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sprout className="h-5 w-5" />
          <span className="font-display text-lg font-semibold">KrishiSaarthi</span>
        </div>
        <p className="text-sm opacity-80">Connecting Fields to Factories</p>
      </div>
    </footer>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 page-enter">
        {children}
      </main>
      <Footer />
    </div>
  );
}
