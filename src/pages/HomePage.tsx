import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSession } from '@/lib/storage';
import { getFarmers, getFactories, getListings, getNegotiations } from '@/lib/storage';
import { Sprout, ChevronDown, ArrowRight } from 'lucide-react';

// ── useCountUp hook ──────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1500, active = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active || target === 0) { setCount(target); return; }
    let start = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
      else setCount(target);
    };
    requestAnimationFrame(tick);
  }, [target, duration, active]);
  return count;
}

// ── StatCard ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, suffix = '', active }: { label: string; value: number; suffix?: string; active: boolean }) {
  const count = useCountUp(value, 1500, active);
  return (
    <div className="text-center px-6 py-4">
      <div className="text-4xl font-bold text-white mb-1" style={{ fontFamily: 'var(--font-display)' }}>
        {count.toLocaleString('en-IN')}{suffix}
      </div>
      <div className="text-sm text-amber-200 font-medium">{label}</div>
    </div>
  );
}

// ── Wheat SVG illustration ────────────────────────────────────────────────────
function WheatIllustration() {
  return (
    <svg viewBox="0 0 80 100" className="w-16 h-20 mx-auto" fill="none">
      <line x1="40" y1="95" x2="40" y2="10" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round"/>
      {[20,30,40,50,60,70].map((y, i) => (
        <g key={i}>
          <ellipse cx={i%2===0?32:48} cy={y} rx="8" ry="5" fill="#F59E0B" opacity="0.9" transform={`rotate(${i%2===0?-20:20} ${i%2===0?32:48} ${y})`}/>
        </g>
      ))}
      <ellipse cx="40" cy="10" rx="5" ry="8" fill="#D97706"/>
    </svg>
  );
}

function HandshakeIllustration() {
  return (
    <svg viewBox="0 0 100 80" className="w-20 h-16 mx-auto" fill="none">
      <path d="M10 50 Q25 35 40 40 L55 38 Q65 36 70 42 L90 50" stroke="#2D6A2D" strokeWidth="3" strokeLinecap="round" fill="none"/>
      <path d="M40 40 L45 28 Q48 22 54 25 L58 38" stroke="#2D6A2D" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      <path d="M55 38 L60 26 Q63 20 69 23 L70 42" stroke="#2D6A2D" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      <circle cx="40" cy="40" r="4" fill="#D97706"/>
      <circle cx="70" cy="42" r="4" fill="#D97706"/>
    </svg>
  );
}

function RupeeIllustration() {
  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16 mx-auto" fill="none">
      <circle cx="40" cy="40" r="36" fill="#FEF3C7" stroke="#D97706" strokeWidth="3"/>
      <text x="40" y="52" textAnchor="middle" fontSize="32" fill="#D97706" fontWeight="bold">₹</text>
      <path d="M55 65 L65 55" stroke="#2D6A2D" strokeWidth="3" strokeLinecap="round"/>
      <circle cx="67" cy="53" r="5" fill="#2D6A2D"/>
      <path d="M63 49 L71 57 M67 45 L67 53" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

// ── Main HomePage ─────────────────────────────────────────────────────────────
export default function HomePage() {
  const navigate = useNavigate();
  const statsRef = useRef<HTMLDivElement>(null);
  const howRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const [howVisible, setHowVisible] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    const s = getSession();
    if (s) {
      if (s.role === 'farmer') navigate('/farmer/dashboard', { replace: true });
      else if (s.role === 'factory') navigate('/factory/dashboard', { replace: true });
      else if (s.role === 'admin') navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  // IntersectionObserver for stats and how-it-works
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.target === statsRef.current && e.isIntersecting) setStatsVisible(true);
        if (e.target === howRef.current && e.isIntersecting) setHowVisible(true);
      }),
      { threshold: 0.3 }
    );
    if (statsRef.current) obs.observe(statsRef.current);
    if (howRef.current) obs.observe(howRef.current);
    return () => obs.disconnect();
  }, []);

  // Live data from localStorage
  const farmers = getFarmers();
  const factories = getFactories();
  const listings = getListings();
  const negotiations = getNegotiations();
  const activeListings = listings.filter(l => l.status === 'active');
  const dealsDone = negotiations.filter(n => n.status === 'done').length;

  // Featured listings — 3 most recent active
  const featured = [...activeListings]
    .sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime())
    .slice(0, 3);

  // Marquee ticker text
  const cropEmoji: Record<string, string> = {
    Soybean: '🫘', Wheat: '🌾', Cotton: '🌿', Rice: '🍚', 'Basmati Rice': '🍚',
    Onion: '🧅', Mustard: '🌻', Cumin: '🌿', Groundnut: '🥜', Maize: '🌽',
    Sugarcane: '🎋', Pulses: '🫘', Bajra: '🌾',
  };
  const tickerItems = activeListings.map(l =>
    `${cropEmoji[l.cropName] || '🌾'} ${l.cropName} — ₹${l.pricePerUnit.toLocaleString('en-IN')}/${l.unit}`
  ).join('  ·  ');

  const testimonials = [
    {
      name: 'Ramesh Yadav', location: 'Wardha, Maharashtra', role: 'Kisan',
      quote: 'Pehle mujhe apni soybean ke liye 3-4 aadhatiye ke chakkar lagane padte the. Ab ghar baithe factory se seedha baat hoti hai. Bahut fayda hua!',
    },
    {
      name: 'Gurpreet Singh', location: 'Ludhiana, Punjab', role: 'Kisan',
      quote: 'Meri gehun ki listing pe 2 din mein 3 offers aa gaye. KrishiSaarthi ne sach mein khet aur factory ko jod diya. Dil se shukriya.',
    },
    {
      name: 'Vikram Sharma', location: 'Nagpur Agro Mills', role: 'Factory',
      quote: 'We used to spend weeks finding quality soybean suppliers. Now we get verified listings with photos and grades. Our procurement cost dropped 15%.',
    },
  ];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* ── NAVBAR ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
        style={{ background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(8px)' }}>
        <div className="flex items-center gap-2">
          <Sprout className="h-7 w-7 text-amber-400" />
          <span className="font-display text-xl font-bold text-white">KrishiSaarthi</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-white/80 hover:text-white transition-colors">Login</Link>
          <Link to="/register/farmer"
            className="text-sm bg-amber-500 hover:bg-amber-400 text-white px-4 py-1.5 rounded-full font-medium transition-colors">
            Register
          </Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1B4332 0%, #2D6A2D 40%, #D97706 100%)' }}>

        {/* Grain overlay */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          opacity: 0.04,
        }} />

        {/* Animated wheat stalks background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="absolute bottom-0 opacity-10"
              style={{
                left: `${8 + i * 12}%`,
                animation: `wheatSway ${2.5 + (i % 3) * 0.5}s ease-in-out infinite alternate`,
                animationDelay: `${i * 0.3}s`,
                transformOrigin: 'bottom center',
              }}>
              <svg viewBox="0 0 40 120" width="40" height="120" fill="none">
                <line x1="20" y1="115" x2="20" y2="10" stroke="#FEF3C7" strokeWidth="2"/>
                {[20,35,50,65,80,95].map((y, j) => (
                  <ellipse key={j} cx={j%2===0?13:27} cy={y} rx="7" ry="4"
                    fill="#FEF3C7" transform={`rotate(${j%2===0?-25:25} ${j%2===0?13:27} ${y})`}/>
                ))}
              </svg>
            </div>
          ))}
        </div>

        <div className="relative z-10 max-w-3xl mx-auto" style={{ animation: 'fadeInUp 0.8s ease-out' }}>
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <span className="text-amber-300 text-sm font-medium">🌾 India's Agri B2B Marketplace</span>
          </div>

          <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-3 leading-tight">
            खेत से फैक्ट्री तक
          </h1>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-amber-300 mb-4">
            सीधा कनेक्शन
          </h2>
          <p className="text-white/80 text-lg md:text-xl mb-10 max-w-xl mx-auto">
            Farmers connect directly with agro-processing factories — no middlemen, better prices, faster deals.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register/farmer"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-semibold text-white transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background: '#2D6A2D', boxShadow: '0 4px 20px rgba(45,106,45,0.5)' }}>
              <Sprout className="h-5 w-5" />
              Kisan ke liye Register Karo
            </Link>
            <Link to="/register/factory"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-semibold text-white transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background: '#D97706', boxShadow: '0 4px 20px rgba(217,119,6,0.5)' }}>
              <ArrowRight className="h-5 w-5" />
              Factory Register Karo
            </Link>
          </div>
        </div>

        {/* Scroll arrow */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2" style={{ animation: 'bounce 2s infinite' }}>
          <ChevronDown className="h-8 w-8 text-white/60" />
        </div>
      </section>

      {/* ── LIVE STATS BAR ── */}
      <section ref={statsRef}
        className="py-10 px-4"
        style={{ background: 'linear-gradient(90deg, #1B4332 0%, #2D6A2D 100%)' }}>
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-white/20">
          <StatCard label="Total Kisans" value={farmers.length} active={statsVisible} />
          <StatCard label="Total Factories" value={factories.length} active={statsVisible} />
          <StatCard label="Active Listings" value={activeListings.length} active={statsVisible} />
          <StatCard label="Deals Completed" value={dealsDone} active={statsVisible} />
        </div>
      </section>

      {/* ── MARQUEE TICKER ── */}
      {activeListings.length > 0 && (
        <div className="overflow-hidden py-3 border-y border-amber-200"
          style={{ background: '#FEF3C7' }}>
          <div className="flex whitespace-nowrap" style={{ animation: 'marquee 30s linear infinite' }}>
            <span className="text-sm font-medium text-amber-900 px-8">{tickerItems}</span>
            <span className="text-sm font-medium text-amber-900 px-8" aria-hidden>{tickerItems}</span>
          </div>
        </div>
      )}

      {/* ── HOW IT WORKS ── */}
      <section ref={howRef} className="py-20 px-4" style={{ background: '#FAFAF7' }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-3" style={{ color: '#1C1917' }}>
              Kaise Kaam Karta Hai?
            </h2>
            <p className="text-gray-500">Teen simple steps mein apni fasal bechein</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01', title: 'Fasal List Karo', desc: 'Kisan apni fasal ki photo, grade aur price ke saath listing add karta hai.',
                Illustration: WheatIllustration, delay: 0,
              },
              {
                step: '02', title: 'Factory Offer Deti Hai', desc: 'Registered factories listings browse karke seedha offer bhejti hain.',
                Illustration: HandshakeIllustration, delay: 150,
              },
              {
                step: '03', title: 'Deal Hoti Hai', desc: 'Dono agree karein — seedha payment, koi beechiya nahi.',
                Illustration: RupeeIllustration, delay: 300,
              },
            ].map(({ step, title, desc, Illustration, delay }) => (
              <div key={step}
                className="text-center p-6 rounded-2xl border border-amber-100 bg-white"
                style={{
                  transition: 'opacity 0.6s ease, transform 0.6s ease',
                  opacity: howVisible ? 1 : 0,
                  transform: howVisible ? 'translateY(0)' : 'translateY(24px)',
                  transitionDelay: `${delay}ms`,
                  boxShadow: '0 2px 16px rgba(0,0,0,0.06)',
                }}>
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full text-sm font-bold text-white mb-4"
                  style={{ background: '#D97706' }}>
                  {step}
                </div>
                <Illustration />
                <h3 className="font-display text-lg font-semibold mt-4 mb-2" style={{ color: '#1C1917' }}>{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED LISTINGS ── */}
      {featured.length > 0 && (
        <section className="py-20 px-4" style={{ background: '#F0FDF4' }}>
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="font-display text-3xl font-bold" style={{ color: '#1C1917' }}>Taaza Listings</h2>
                <p className="text-gray-500 text-sm mt-1">Abhi available fasal</p>
              </div>
              <Link to="/login"
                className="flex items-center gap-1 text-sm font-medium hover:underline"
                style={{ color: '#2D6A2D' }}>
                Aur listings dekhein <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featured.map(l => {
                const farmer = farmers.find(f => f.id === l.farmerId);
                const emoji = cropEmoji[l.cropName] || '🌾';
                return (
                  <div key={l.id}
                    className="bg-white rounded-2xl border border-green-100 overflow-hidden cursor-pointer"
                    style={{
                      transition: 'transform 200ms ease, box-shadow 200ms ease',
                      boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)';
                      (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 28px rgba(0,0,0,0.12)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                      (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)';
                    }}>
                    <div className="h-24 flex items-center justify-center text-5xl"
                      style={{ background: 'linear-gradient(135deg, #F0FDF4, #FEF3C7)' }}>
                      {l.photoBase64
                        ? <img src={l.photoBase64} alt={l.cropName} className="h-full w-full object-cover" />
                        : emoji}
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-display font-semibold text-lg" style={{ color: '#1C1917' }}>{l.cropName}</h3>
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ background: '#D1FAE5', color: '#065F46' }}>Grade {l.qualityGrade}</span>
                      </div>
                      <p className="text-xs text-gray-400 mb-3">
                        {farmer?.fullName?.split(' ')[0] || 'Kisan'} · {l.district}, {l.state}
                      </p>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">{l.quantity} {l.unit}</span>
                        <span className="font-bold" style={{ color: '#D97706' }}>₹{l.pricePerUnit.toLocaleString('en-IN')}/{l.unit}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── TESTIMONIALS ── */}
      <section className="py-20 px-4" style={{ background: '#FFFBEB' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-2" style={{ color: '#1C1917' }}>
              Unki Zubaani
            </h2>
            <p className="text-gray-500 text-sm">Jo log KrishiSaarthi use kar rahe hain</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="rounded-2xl p-6" style={{ background: '#FEF3C7', border: '1px solid #FDE68A' }}>
                <p className="text-sm text-gray-700 leading-relaxed mb-4 italic">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{ background: t.role === 'Kisan' ? '#2D6A2D' : '#D97706' }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-sm" style={{ color: '#1C1917' }}>{t.name}</div>
                    <div className="text-xs text-gray-500">{t.location} · {t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-12 px-4" style={{ background: '#1B4332' }}>
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sprout className="h-6 w-6 text-amber-400" />
                <span className="font-display text-xl font-bold text-white">KrishiSaarthi</span>
              </div>
              <p className="text-sm text-green-300">खेत से फैक्ट्री तक — सीधा कनेक्शन</p>
              <p className="text-xs text-green-400 mt-2">Made with ❤️ for Indian Farmers</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Quick Links</h4>
              <div className="space-y-2">
                <Link to="/login" className="block text-sm text-green-300 hover:text-white transition-colors">Login</Link>
                <Link to="/register/farmer" className="block text-sm text-green-300 hover:text-white transition-colors">Register as Farmer</Link>
                <Link to="/register/factory" className="block text-sm text-green-300 hover:text-white transition-colors">Register as Factory</Link>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Platform</h4>
              <div className="space-y-1 text-sm text-green-300">
                <p>10 States · 16+ Crops</p>
                <p>Secure Negotiations</p>
                <p>Direct Farmer-Factory Connect</p>
              </div>
            </div>
          </div>
          <div className="border-t border-green-800 pt-6 text-center">
            <p className="text-xs text-green-500">© 2024 KrishiSaarthi. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
