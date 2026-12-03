import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Mail,
  MapPin,
  Menu,
  Minus,
  Moon,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sun,
  Trash2,
  X,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchApiJson, queryFallbackProducts } from '../data/demoData';
import type { Product } from '../types';

export function BrandSocialIcons({ className = '' }: { className?: string }) {
  const { settings } = useStore();
  const whatsappClean = settings.whatsapp.replace(/\D/g, '');
  const waHref = whatsappClean.startsWith('0')
    ? `https://wa.me/92${whatsappClean.slice(1)}`
    : `https://wa.me/${whatsappClean}`;

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {settings.facebookUrl ? (
        <a
          href={settings.facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#1877F2] text-white hover:opacity-90 transition-opacity shadow-xs"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
          </svg>
        </a>
      ) : null}

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#25D366] text-white hover:opacity-90 transition-opacity shadow-xs"
      >
        <WhatsAppLogo className="w-4 h-4" />
      </a>

      {settings.instagramUrl ? (
        <a
          href={settings.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white hover:opacity-90 transition-opacity shadow-xs"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zm8.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
          </svg>
        </a>
      ) : null}

      {settings.youtubeUrl ? (
        <a
          href={settings.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="YouTube"
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#FF0000] text-white hover:opacity-90 transition-opacity shadow-xs"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        </a>
      ) : null}
    </div>
  );
}

export function WhatsAppLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.2 28.8l6.58-1.69a12.74 12.74 0 0 0 6.22 1.61h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.63-3.75-9.05A12.72 12.72 0 0 0 16.004 3.2zm7.48 18.21c-.31.88-1.82 1.68-2.52 1.78-.64.1-1.45.14-2.34-.15-.54-.17-1.24-.4-2.13-.79-3.75-1.62-6.19-5.41-6.38-5.66-.19-.25-1.52-2.02-1.52-3.85s.96-2.73 1.3-3.1c.34-.37.75-.46 1-.46.25 0 .5 0 .72.01.23.01.54-.09.84.64.31.75 1.06 2.58 1.15 2.77.09.19.16.41.03.66-.13.25-.19.41-.38.63-.19.22-.4.49-.57.66-.19.19-.39.39-.17.77.22.38.98 1.62 2.11 2.62 1.45 1.29 2.67 1.69 3.05 1.88.38.19.6.16.82-.1.22-.25.95-1.11 1.2-1.49.25-.38.51-.31.85-.19.34.13 2.19 1.03 2.56 1.22.38.19.63.28.72.44.09.16.09.92-.22 1.8z" />
    </svg>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    settings,
    categories,
    cart,
    cartCount,
    cartSubtotal,
    shippingFee,
    cartTotal,
    updateCartQty,
    removeFromCart,
    cartDrawerOpen,
    setCartDrawerOpen,
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    searchOpen,
    setSearchOpen,
    toast,
    formatPrice,
    showToast,
    theme,
    toggleTheme,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [footerEmail, setFooterEmail] = useState('');
  const [subscribingFooter, setSubscribingFooter] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const glowRef = useRef<HTMLDivElement>(null);
  const lightningCanvasRef = useRef<HTMLCanvasElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close drawers on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setCartDrawerOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname, setCartDrawerOpen, setSearchOpen]);

  // Subtle scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Desktop cursor lightning trail + ambient glow (respects touch & reduced motion)
  useEffect(() => {
    if (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = lightningCanvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    const onResize = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', onResize, { passive: true });

    const trail: Array<{ x: number; y: number; jx: number; jy: number; life: number }> = [];
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      if (glowRef.current) {
        glowRef.current.style.background = `radial-gradient(280px circle at ${e.clientX}px ${e.clientY}px, rgba(217, 35, 35, 0.13), transparent 70%)`;
      }
      trail.push({
        x: e.clientX,
        y: e.clientY,
        jx: (Math.random() - 0.5) * 6,
        jy: (Math.random() - 0.5) * 6,
        life: 1,
      });
      if (trail.length > 22) trail.shift();
    };

    const drawLightning = () => {
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= 0.055;
          if (trail[i].life <= 0) {
            trail.splice(i, 1);
          }
        }

        if (trail.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const alpha = Math.max(0, Math.min(1, p1.life));

            // Outer electric red aura
            ctx.beginPath();
            ctx.moveTo(p0.x + p0.jx * (1 - p0.life), p0.y + p0.jy * (1 - p0.life));
            ctx.lineTo(p1.x + p1.jx * (1 - p1.life), p1.y + p1.jy * (1 - p1.life));
            ctx.strokeStyle = `rgba(217, 35, 35, ${alpha * 0.65})`;
            ctx.lineWidth = 3.5 * alpha + 0.5;
            ctx.shadowBlur = 12;
            ctx.shadowColor = '#ef4444';
            ctx.stroke();

            // Bright electric core bolt
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(255, 220, 220, ${alpha * 0.85})`;
            ctx.lineWidth = 1.2 * alpha;
            ctx.shadowBlur = 0;
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(drawLightning);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(drawLightning);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Live search inside overlay
  useEffect(() => {
    if (!searchOpen) return;
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const qs = new URLSearchParams({ search: q, limit: '6' });
        const data = await fetchApiJson<{ products?: Product[]; __httpError?: boolean }>(
          `/api/products?${qs.toString()}`
        );
        if (data && !data.__httpError && Array.isArray(data.products)) {
          setSearchResults(data.products);
        } else {
          setSearchResults(queryFallbackProducts(qs).products);
        }
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const handleFooterNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!footerEmail.trim()) return;
    setSubscribingFooter(true);
    try {
      const data = await fetchApiJson<{ message?: string; error?: string; __httpError?: boolean }>(
        '/api/newsletter',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: footerEmail.trim() }),
        }
      );
      if (data === null) {
        showToast('Subscribed! Restock alerts enabled.');
        setFooterEmail('');
      } else if (!data.__httpError) {
        showToast(data.message || 'Subscribed!');
        setFooterEmail('');
      } else {
        showToast(data.error || 'Subscription failed.', 'error');
      }
    } catch {
      showToast('Network error subscribing.', 'error');
    } finally {
      setSubscribingFooter(false);
    }
  };

  const whatsappClean = settings.whatsapp.replace(/\D/g, '');
  const waHref = whatsappClean.startsWith('0')
    ? `https://wa.me/92${whatsappClean.slice(1)}`
    : `https://wa.me/${whatsappClean}`;

  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] text-zinc-900">
        {children}
        <ToastNotification toast={toast} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0a0a0b] text-zinc-900 dark:text-zinc-100 relative transition-colors duration-200">
      {/* Ambient Cursor Glow & Electric Lightning Trail */}
      <div ref={glowRef} className="pointer-events-none fixed inset-0 z-30 hidden lg:block transition-opacity duration-300" aria-hidden="true" />
      <canvas ref={lightningCanvasRef} className="pointer-events-none fixed inset-0 z-30 hidden lg:block" aria-hidden="true" />

      {/* Scroll Progress Indicator */}
      <div
        className="fixed top-0 left-0 h-[2px] bg-[#d92323] z-50 transition-all duration-100"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      {/* Moving Announcement Bar — Divided into Clean Segments */}
      <div className="bg-[#d92323] text-white text-xs py-2 overflow-hidden border-b border-[#b91c1c] no-print">
        <div className="animate-smp-marquee whitespace-nowrap flex items-center font-medium tracking-wide">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center" aria-hidden={dup === 1}>
              {settings.announcementText
                .split(/[•|·]/)
                .map((s) => s.trim())
                .filter(Boolean)
                .map((segment, idx) => (
                  <React.Fragment key={`${dup}-${idx}`}>
                    <span className="px-5">{segment}</span>
                    <span className="text-red-200/70 select-none" aria-hidden="true">|</span>
                  </React.Fragment>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* Header — Non-Fixed (Natural Scroll), Clean 3-Zone Layout, Prominent Logo ONLY */}
      <header className="relative z-40 bg-white dark:bg-[#0d0d0f] border-b border-zinc-200 dark:border-zinc-800/80 no-print transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Prominent Logo (No business name text beside it) */}
          <Link to="/" className="shrink-0 flex items-center focus-visible:outline-2 focus-visible:outline-[#d92323] rounded">
            <img
              src={settings.logo}
              alt={settings.siteName}
              className="h-12 sm:h-15 w-auto object-contain rounded-md"
              referrerPolicy="no-referrer"
            />
          </Link>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            {[
              { to: '/', label: 'Home' },
              { to: '/shop', label: 'Shop' },
              { to: '/categories', label: 'Categories' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact' },
              { to: '/track-order', label: 'Track Order' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#d92323] text-[#d92323]'
                      : 'border-transparent hover:text-[#d92323] dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Search + Theme Toggle + Cart + WhatsApp + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search parts"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-[#d92323] transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-[#d92323] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open shopping cart"
              className="relative w-9 h-9 sm:w-auto sm:px-3 sm:h-10 rounded-lg flex items-center justify-center gap-2 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-[#d92323] sm:border sm:border-zinc-200 dark:sm:border-zinc-700 transition-colors text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-5 h-5 sm:w-4 sm:h-4 shrink-0" />
              <span className="hidden sm:inline">Cart</span>
              <span className="absolute -top-0.5 -right-0.5 sm:static min-w-4 h-4 sm:min-w-5 sm:h-5 px-1 rounded-full bg-[#d92323] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs font-bold transition-colors whitespace-nowrap"
            >
              <WhatsAppLogo className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Fixed LEFT WhatsApp Floating Button — Icon ONLY, no text or number */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className={`fixed left-4 z-40 w-12 h-12 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform ring-4 ring-[#25D366]/20 no-print ${
          location.pathname.startsWith('/product/') ? 'bottom-20 lg:bottom-5' : 'bottom-5'
        }`}
      >
        <WhatsAppLogo className="w-6 h-6" />
      </a>

      {/* Clean White Footer (Dark-Theme Adaptive) — Large Prominent Logo ONLY */}
      <footer className="bg-white dark:bg-[#0d0d0f] border-t-2 border-[#d92323] text-zinc-700 dark:text-zinc-300 no-print transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-zinc-200 dark:border-zinc-800">
            {/* Brand Logo & Intro */}
            <div className="lg:col-span-4 space-y-5">
              <Link to="/" className="inline-block">
                <img
                  src={settings.logo}
                  alt={settings.siteName}
                  className="h-16 sm:h-20 w-auto object-contain rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </Link>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xs">
                Genuine body parts, engine components, suspension kits, service parts, and OEM filters delivered Cash on Delivery across Pakistan.
              </p>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#d92323]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Cash on Delivery Nationwide · 7-Day Exchange</span>
              </div>
              <BrandSocialIcons />
            </div>

            {/* Categories Column */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display text-lg font-bold tracking-wide text-zinc-950 dark:text-white uppercase">
                Spare Parts
              </h3>
              <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link to={`/category/${cat.slug}`} className="hover:text-[#d92323] transition-colors">
                      {cat.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/products" className="hover:text-[#d92323] font-semibold text-zinc-900 dark:text-zinc-200 transition-colors">
                    All Spare Parts
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Links & Policies */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-display text-lg font-bold tracking-wide text-zinc-950 dark:text-white uppercase">
                Customer Care
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                <Link to="/about" className="hover:text-[#d92323] transition-colors">About Us</Link>
                <Link to="/privacy-policy" className="hover:text-[#d92323] transition-colors">Privacy Policy</Link>
                <Link to="/contact" className="hover:text-[#d92323] transition-colors">Contact Us</Link>
                <Link to="/terms" className="hover:text-[#d92323] transition-colors">Terms &amp; Info</Link>
                <Link to="/track-order" className="hover:text-[#d92323] transition-colors">Track Order</Link>
                <Link to="/shipping-policy" className="hover:text-[#d92323] transition-colors">Shipping Policy</Link>
                <Link to="/faq" className="hover:text-[#d92323] transition-colors">FAQ</Link>
                <Link to="/return-policy" className="hover:text-[#d92323] transition-colors">Return Policy</Link>
              </div>
            </div>

            {/* Contact & Newsletter */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="font-display text-lg font-bold tracking-wide text-zinc-950 dark:text-white uppercase">
                Sukkur Store
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#d92323] shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#d92323] shrink-0" />
                  <a href={`tel:${settings.phone}`} className="hover:text-[#d92323] tabular-nums font-medium text-zinc-900 dark:text-zinc-100">
                    {settings.phone} / {settings.secondaryPhone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#d92323] shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-[#d92323] truncate">
                    {settings.email}
                  </a>
                </li>
              </ul>

              <form onSubmit={handleFooterNewsletter} className="pt-1 flex gap-2">
                <input
                  type="email"
                  required
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                  placeholder="Email for restock alerts"
                  className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#f8f9fa] dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 dark:text-white rounded-lg focus:outline-none focus:border-[#d92323]"
                />
                <button
                  type="submit"
                  disabled={subscribingFooter}
                  className="px-3.5 py-2 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  {subscribingFooter ? '...' : 'Join'}
                </button>
              </form>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link to="/track-order" className="hover:text-[#d92323] font-medium">Order Tracking</Link>
              <span aria-hidden="true">·</span>
              <Link to="/admin/login" className="hover:text-[#d92323] font-medium">
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-[#111114] shadow-2xl p-5 flex flex-col z-50"
            >
              <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <img src={settings.logo} alt={settings.siteName} className="h-12 w-auto object-contain rounded" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-1 py-4 text-sm font-semibold">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/shop', label: 'Shop All Parts' },
                  { to: '/categories', label: 'Categories' },
                  { to: '/about', label: 'About Us' },
                  { to: '/contact', label: 'Contact Us' },
                  { to: '/track-order', label: 'Track Order' },
                  { to: '/faq', label: 'FAQ' },
                ].map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `px-3 py-2.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-red-50 dark:bg-red-950/40 text-[#d92323]'
                          : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-auto pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-center justify-between text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer"
                >
                  <span>{theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}</span>
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                </button>
                <BrandSocialIcons />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {settings.phone} · {settings.secondaryPhone}
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="relative w-full max-w-2xl bg-white dark:bg-[#141417] rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden z-10"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
                    setSearchOpen(false);
                  }
                }}
                className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800"
              >
                <Search className="w-5 h-5 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search part name, SKU, or vehicle brand (Changan, MG, FAW, KIA)..."
                  className="flex-1 text-sm sm:text-base bg-transparent dark:text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>

              <div className="max-h-96 overflow-y-auto p-3">
                {searching && <p className="text-xs text-zinc-500 p-3">Searching inventory...</p>}
                {!searching && searchQuery.trim() && searchResults.length === 0 && (
                  <p className="text-sm text-zinc-500 p-4 text-center">No parts found for "{searchQuery}".</p>
                )}
                {searchResults.map((item) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors"
                  >
                    <img
                      src={
                        item.images[0] ||
                        'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png'
                      }
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-zinc-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{item.name}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {item.brand} · {item.sku}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-zinc-950 dark:text-white tabular-nums">
                      {formatPrice(item.sale_price ?? item.price)}
                    </span>
                  </Link>
                ))}
                {searchQuery.trim() && searchResults.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
                      setSearchOpen(false);
                    }}
                    className="w-full mt-2 py-2.5 text-xs font-semibold text-[#d92323] hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                  >
                    View all results for "{searchQuery}" →
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Slide-over Cart Drawer */}
      <AnimatePresence>
        {cartDrawerOpen && (
          <div className="fixed inset-0 z-50">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartDrawerOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-white dark:bg-[#111114] shadow-2xl flex flex-col z-50"
            >
              <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#d92323]" />
                  <h2 className="text-base font-bold text-zinc-950 dark:text-white">Your Parts Cart ({cartCount})</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  aria-label="Close cart"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-14 space-y-3">
                    <ShoppingBag className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto" />
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Your cart is empty</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCartDrawerOpen(false);
                        navigate('/shop');
                      }}
                      className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-[#d92323] text-white text-xs font-semibold hover:bg-[#d92323] transition-colors cursor-pointer"
                    >
                      Browse Spare Parts
                    </button>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}-${item.color}`}
                      className="flex gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-lg object-cover bg-zinc-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="text-sm font-semibold text-zinc-900 dark:text-white hover:text-[#d92323] line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {item.size} · {item.color}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-lg">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.productId, item.size, item.color, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.productId, item.size, item.color, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-zinc-950 dark:text-white tabular-nums">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.size, item.color)}
                              aria-label="Remove item"
                              className="text-zinc-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181c] space-y-3">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                      <span>Subtotal</span>
                      <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">{formatPrice(cartSubtotal)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                      <span>Shipping (COD)</span>
                      <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">
                        {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-zinc-950 dark:text-white pt-2 border-t border-zinc-200 dark:border-zinc-700">
                      <span>Total</span>
                      <span className="tabular-nums">{formatPrice(cartTotal)}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/cart"
                      onClick={() => setCartDrawerOpen(false)}
                      className="py-2.5 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-center text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      View Full Cart
                    </Link>
                    <Link
                      to="/checkout"
                      onClick={() => setCartDrawerOpen(false)}
                      className="py-2.5 px-3 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-center text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>COD Checkout</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewProduct(null)}
              className="fixed inset-0 bg-black/55"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative bg-white dark:bg-[#141417] rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden z-10 grid sm:grid-cols-2 border border-zinc-200 dark:border-zinc-800"
            >
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                aria-label="Close quick view"
                className="absolute top-3 right-3 z-20 w-8 h-8 rounded-lg bg-white/95 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-[4/3] sm:aspect-auto bg-zinc-100 dark:bg-zinc-900">
                <img
                  src={
                    quickViewProduct.images[0] ||
                    'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png'
                  }
                  alt={quickViewProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    {quickViewProduct.brand} · {quickViewProduct.sku}
                  </p>
                  <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white mt-1">{quickViewProduct.name}</h3>
                  <p className="text-lg font-bold text-[#d92323] mt-2 tabular-nums">
                    {formatPrice(quickViewProduct.sale_price ?? quickViewProduct.price)}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                    {quickViewProduct.short_description}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={quickViewProduct.stock_qty <= 0}
                    onClick={() => {
                      addToCart(quickViewProduct, 1);
                      setQuickViewProduct(null);
                    }}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Add to Cart
                  </button>
                  <Link
                    to={`/product/${quickViewProduct.slug}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="w-full py-2.5 px-4 rounded-lg border border-zinc-200 dark:border-zinc-700 text-center text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                  >
                    View Full Details
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ToastNotification toast={toast} />
    </div>
  );
}

function ToastNotification({ toast }: { toast: { message: string; type: 'success' | 'error' } | null }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className={`fixed bottom-5 right-4 z-50 px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2.5 text-xs sm:text-sm font-medium max-w-sm ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-zinc-900 border-zinc-800 text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
