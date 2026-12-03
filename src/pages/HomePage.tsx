import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { BRAND_LOGOS, fetchApiJson, queryFallbackProducts } from '../data/demoData';
import type { Product } from '../types';

export function HomePage() {
  const { settings, categories, banners, testimonials, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<'featured' | 'best_seller' | 'new_arrival' | 'sale'>('featured');
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [catalogShowcase, setCatalogShowcase] = useState<Product[]>([]);
  const [loadingShowcase, setLoadingShowcase] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Parts Availability Inquiry',
    message: '',
  });
  const [sendingContact, setSendingContact] = useState(false);

  const whatsappClean = settings.whatsapp.replace(/\D/g, '');
  const whatsappUrl = whatsappClean.startsWith('0')
    ? `https://wa.me/92${whatsappClean.slice(1)}`
    : `https://wa.me/${whatsappClean}`;

  // Fetch filtered products for "Recently added & Featured" section
  useEffect(() => {
    let active = true;
    setLoadingProducts(true);
    const param =
      activeTab === 'featured'
        ? 'featured=1'
        : activeTab === 'best_seller'
        ? 'bestSeller=1'
        : activeTab === 'new_arrival'
        ? 'newArrival=1'
        : 'onSale=1';

    const qs = new URLSearchParams(`${param}&limit=8`);

    fetchApiJson<{ products?: Product[]; __httpError?: boolean }>(`/api/products?${qs.toString()}`)
      .then((data) => {
        if (!active) return;
        if (data && !data.__httpError && Array.isArray(data.products)) {
          setProducts(data.products);
        } else {
          setProducts(queryFallbackProducts(qs).products);
        }
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab]);

  // Fetch diverse catalog items for "Parts across categories" grid
  useEffect(() => {
    let active = true;
    setLoadingShowcase(true);
    const qs = new URLSearchParams('sort=newest&limit=8');
    fetchApiJson<{ products?: Product[]; __httpError?: boolean }>(`/api/products?${qs.toString()}`)
      .then((data) => {
        if (!active) return;
        if (data && !data.__httpError && Array.isArray(data.products)) {
          setCatalogShowcase(data.products);
        } else {
          setCatalogShowcase(queryFallbackProducts(qs).products);
        }
      })
      .finally(() => {
        if (active) setLoadingShowcase(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const data = await fetchApiJson<{ message?: string; error?: string; __httpError?: boolean }>(
        '/api/newsletter',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: newsletterEmail.trim() }),
        }
      );
      if (data === null) {
        showToast('Subscribed! You will receive restock & arrival updates.');
        setNewsletterEmail('');
      } else if (!data.__httpError) {
        showToast(data.message || 'Subscribed!');
        setNewsletterEmail('');
      } else {
        showToast(data.error || 'Subscription failed.', 'error');
      }
    } finally {
      setSubscribing(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingContact(true);
    try {
      const data = await fetchApiJson<{ message?: string; error?: string; __httpError?: boolean }>(
        '/api/inquiries',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(contactForm),
        }
      );
      if (data === null) {
        showToast('Inquiry received! Our Sukkur parts desk will contact you shortly.');
        setContactForm({
          name: '',
          phone: '',
          email: '',
          subject: 'Parts Availability Inquiry',
          message: '',
        });
      } else if (!data.__httpError) {
        showToast(data.message || 'Inquiry sent!');
        setContactForm({
          name: '',
          phone: '',
          email: '',
          subject: 'Parts Availability Inquiry',
          message: '',
        });
      } else {
        showToast(data.error || 'Could not send message.', 'error');
      }
    } finally {
      setSendingContact(false);
    }
  };

  const brandRowOne = BRAND_LOGOS.slice(0, 22);
  const brandRowTwo = BRAND_LOGOS.slice(22);

  return (
    <div className="bg-white dark:bg-[#0a0a0b] text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* 1. EDITORIAL HERO INTRO + PEEK BANNER CAROUSEL (NO DOTS) */}
      <section className="relative pt-8 sm:pt-12 pb-6 sm:pb-10 overflow-hidden bg-white dark:bg-[#0a0a0b]">
        {/* Subtle ambient red radial highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[560px] sm:w-[760px] h-[280px] rounded-full bg-[#d92323]/10 dark:bg-[#d92323]/20 blur-3xl"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-3 sm:space-y-4 mb-7 sm:mb-10">
          <div className="inline-flex items-center justify-center gap-2 text-[10px] sm:text-xs font-display font-bold tracking-[0.16em] uppercase text-zinc-600 dark:text-zinc-400">
            <span className="w-5 h-0.5 bg-[#d92323]" />
            <span>Genuine Auto Parts · Cash on Delivery Across Pakistan</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-black tracking-tight leading-[1.03] text-zinc-950 dark:text-white text-balance">
            The right part,{' '}
            <span className="text-[#d92323] block sm:inline">first time.</span>
          </h1>

          <p className="text-xs sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Shop verified OEM body panels, engine components, suspension assemblies, service kits, and filters — dispatched directly from Sukkur via Cash on Delivery.
          </p>
        </div>

        {/* Sleek Peek Hero Banner Carousel */}
        <div className="relative max-w-[1440px] mx-auto px-3 sm:px-6">
          <Swiper
            modules={[Autoplay, Navigation]}
            centeredSlides={true}
            slidesPerView={1.06}
            spaceBetween={12}
            breakpoints={{
              640: { slidesPerView: 1.15, spaceBetween: 16 },
              1024: { slidesPerView: 1.24, spaceBetween: 20 },
            }}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            navigation={{
              prevEl: '.hero-prev',
              nextEl: '.hero-next',
            }}
            loop={banners.length > 1}
            className="w-full"
          >
            {banners.map((slide, idx) => (
              <SwiperSlide key={slide.id || idx}>
                <div className="relative h-[220px] sm:h-[340px] lg:h-[400px] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-lg bg-zinc-900">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
                  <div className="absolute inset-0 flex items-center p-5 sm:p-10 lg:p-14">
                    <div className="max-w-lg space-y-2 sm:space-y-3 text-white">
                      <span className="inline-block font-display text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#ff4d4d]">
                        Sukkur Motor's Point
                      </span>
                      <h2 className="font-display text-xl sm:text-3xl lg:text-4xl font-extrabold leading-[1.08] tracking-tight text-balance uppercase">
                        {slide.title}
                      </h2>
                      <p className="hidden sm:block text-xs sm:text-sm text-zinc-200 line-clamp-2 max-w-md">
                        {slide.subtitle}
                      </p>
                      <div className="pt-1">
                        <Link
                          to={slide.cta_link || '/shop'}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white hover:text-[#ff4d4d] transition-colors"
                        >
                          <span>{slide.cta_text || 'Browse catalog'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Clean Inside Left/Right Arrows — Zero Dots */}
          <button
            type="button"
            aria-label="Previous slide"
            className="hero-prev absolute left-5 sm:left-10 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-zinc-900/90 hover:bg-[#d92323] text-zinc-900 dark:text-white hover:text-white border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            className="hero-next absolute right-5 sm:right-10 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-zinc-900/90 hover:bg-[#d92323] text-zinc-900 dark:text-white hover:text-white border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </section>

      {/* 2. FIND PARTS BY CATEGORY — 6 Categories on Mobile Grid / 5-Visible Slider on Laptop */}
      <section className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
              <span className="w-4 h-0.5 bg-[#d92323]" />
              <span>Shop by Category</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white tracking-tight leading-tight">
              Find parts by what they do
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              Body panels, engine parts, suspension, service kits, filters &amp; electrical parts.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous category"
                className="cat-prev w-8 h-8 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131316] hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next category"
                className="cat-next w-8 h-8 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131316] hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#d92323] hover:underline whitespace-nowrap ml-1"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Mobile: 6 Categories in clean 2-col x 3-row grid */}
        <div className="grid grid-cols-2 gap-3 sm:hidden">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden hover:border-[#d92323] hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-[#1a1a1f]">
                <img
                  src={
                    cat.image ||
                    'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png'
                  }
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-zinc-950 dark:text-white group-hover:text-[#d92323] transition-colors truncate">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                    {cat.product_count ?? 0} Parts
                  </p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#d92323] shrink-0 transition-colors" />
              </div>
            </Link>
          ))}
        </div>

        {/* Tablet & Laptop: 5 visible on laptop, slide/scroll to see all 6 categories */}
        <div className="hidden sm:block">
          <Swiper
            modules={[Navigation]}
            navigation={{ prevEl: '.cat-prev', nextEl: '.cat-next' }}
            spaceBetween={16}
            slidesPerView={3}
            breakpoints={{
              768: { slidesPerView: 4, spaceBetween: 16 },
              1024: { slidesPerView: 5, spaceBetween: 18 },
            }}
          >
            {categories.map((cat) => (
              <SwiperSlide key={cat.id} className="h-auto">
                <Link
                  to={`/category/${cat.slug}`}
                  className="group flex flex-col h-full bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden hover:border-[#d92323] hover:shadow-md transition-all"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-[#1a1a1f]">
                    <img
                      src={
                        cat.image ||
                        'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png'
                      }
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-extrabold uppercase tracking-wide text-zinc-950 dark:text-white group-hover:text-[#d92323] transition-colors truncate">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                        {cat.product_count ?? 0} Parts
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#d92323] shrink-0 transition-colors" />
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* 3. SHOP BY BRAND — ALL 44 VEHICLE BRANDS DUAL-ROW MARQUEE */}
      <section className="py-10 sm:py-16 bg-zinc-50 dark:bg-[#0e0e11] border-y border-zinc-200 dark:border-zinc-800/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-7 sm:mb-9">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
                <span className="w-4 h-0.5 bg-[#d92323]" />
                <span>Supported Car Makes</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white tracking-tight leading-tight">
                Shop by vehicle brand
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                44+ Japanese, Korean, Chinese, European &amp; EV car brands supported with genuine spare parts.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#d92323] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Browse all parts</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Dual-Row Marquee with edge fades */}
        <div className="relative space-y-3.5 sm:space-y-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-zinc-50 dark:from-[#0e0e11] to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-zinc-50 dark:from-[#0e0e11] to-transparent z-10"
          />

          {/* Row 1 — Forward */}
          <div className="overflow-hidden">
            <div className="animate-smp-marquee">
              {[...brandRowOne, ...brandRowOne].map((brand, idx) => (
                <Link
                  key={`r1-${brand.name}-${idx}`}
                  to={`/shop?search=${encodeURIComponent(brand.name)}`}
                  className="group mx-2 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-white/10 hover:border-[#d92323] shadow-2xs transition-all shrink-0"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white p-1 border border-zinc-100 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      loading="lazy"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="font-display text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-[#d92323] whitespace-nowrap transition-colors">
                    {brand.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Row 2 — Reverse */}
          <div className="overflow-hidden">
            <div className="animate-smp-marquee-reverse">
              {[...brandRowTwo, ...brandRowTwo].map((brand, idx) => (
                <Link
                  key={`r2-${brand.name}-${idx}`}
                  to={`/shop?search=${encodeURIComponent(brand.name)}`}
                  className="group mx-2 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-white/10 hover:border-[#d92323] shadow-2xs transition-all shrink-0"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white p-1 border border-zinc-100 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      loading="lazy"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="font-display text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-[#d92323] whitespace-nowrap transition-colors">
                    {brand.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. RECENTLY ADDED & FEATURED SPARE PARTS GRID */}
      <section className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
              <span className="w-4 h-0.5 bg-[#d92323]" />
              <span>Fresh Stock</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white tracking-tight leading-tight">
              Recently added parts
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              The latest genuine spare parts stocked in our Sukkur warehouse.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-x-auto max-w-full">
              {[
                { id: 'featured', label: 'Featured' },
                { id: 'best_seller', label: 'Best Sellers' },
                { id: 'new_arrival', label: 'New Arrivals' },
                { id: 'sale', label: 'On Sale' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#d92323] text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#d92323] hover:underline whitespace-nowrap"
            >
              <span>See more</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-zinc-100 dark:bg-zinc-900 rounded-xl h-72 animate-pulse border border-zinc-200 dark:border-zinc-800"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. PARTS ACROSS CATEGORIES — COMPLETE CATALOG SHOWCASE */}
      <section className="py-10 sm:py-16 bg-zinc-50 dark:bg-[#0e0e11] border-y border-zinc-200 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
                <span className="w-4 h-0.5 bg-[#d92323]" />
                <span>From Every Aisle</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white tracking-tight leading-tight">
                Parts across categories
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                Explore verified OEM parts ready for nationwide Cash on Delivery dispatch.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#d92323] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Browse all parts</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingShowcase ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-zinc-900 rounded-xl h-72 animate-pulse border border-zinc-200 dark:border-zinc-800"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {catalogShowcase.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-bold transition-colors shadow-sm"
            >
              <span>Explore All Auto Parts</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS — 3-STEP PRODUCT ORDERING GUIDE */}
      <section className="py-12 sm:py-16 bg-white dark:bg-[#0a0a0b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12 space-y-2">
            <div className="inline-flex items-center justify-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323]">
              <span className="w-4 h-0.5 bg-[#d92323]" />
              <span>Simple &amp; Fast</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white tracking-tight">
              How it works
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Order online or confirm fitment directly with our Sukkur parts desk — pay cash when your parcel arrives.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                step: '01',
                icon: Search,
                title: 'Find your part',
                desc: 'Browse by vehicle brand, category, or SKU to pick the exact OEM spare part your car needs.',
              },
              {
                step: '02',
                icon: PackageCheck,
                title: 'Order Cash on Delivery',
                desc: 'Place your order online or message us on WhatsApp with your vehicle model for instant fitment check.',
              },
              {
                step: '03',
                icon: Truck,
                title: 'Delivered to your door',
                desc: 'Same-day dispatch from Sukkur before 4:00 PM PKT with secure Cash on Delivery across Pakistan.',
              },
            ].map((item) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                className="relative p-6 sm:p-7 rounded-2xl bg-zinc-50 dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#d92323]/10 text-[#d92323] flex items-center justify-center">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-3xl font-black text-zinc-200 dark:text-zinc-800 tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-zinc-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. VISIT OUR SHOP IN SUKKUR + MAP + PARTS INQUIRY */}
      <section className="py-12 sm:py-16 bg-zinc-50 dark:bg-[#0e0e11] border-y border-zinc-200 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
              <span className="w-4 h-0.5 bg-[#d92323]" />
              <span>Come Say Hello</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white tracking-tight">
              Visit our store in Sukkur
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              Street No 2 Near Magsi CNG Station Denter Painter Market Bus Stand Shikarpur Road Sukkur — plus nationwide Cash on Delivery shipping.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Left: Parts Inventory Bento + Quick Parts Inquiry */}
            <div className="lg:col-span-6 flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131316] aspect-[16/9]">
                  <img
                    src={settings.aboutImage}
                    alt="Sukkur Motor's Point Spare Parts Inventory"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131316] aspect-[4/3]">
                  <img
                    src="/src/assets/images/cat_engine_parts_1796146237639.jpg"
                    alt="Genuine Engine Components"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131316] aspect-[4/3]">
                  <img
                    src="/src/assets/images/cat_suspension_parts_1796146238328.jpg"
                    alt="OEM Suspension Assemblies"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6">
                <h3 className="font-display text-lg font-extrabold text-zinc-950 dark:text-white mb-3">
                  Request Part Availability
                </h3>
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Your Name *"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                    />
                    <input
                      type="tel"
                      required
                      value={contactForm.phone}
                      onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="Phone / WhatsApp *"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                    />
                  </div>
                  <input
                    type="text"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm((f) => ({ ...f, subject: e.target.value }))}
                    placeholder="Car Make, Model & Year (e.g. Changan Alsvin 2023)"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                  />
                  <textarea
                    rows={3}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Write the spare part name or OEM part number you need..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                  />
                  <button
                    type="submit"
                    disabled={sendingContact}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sendingContact ? 'Sending...' : 'Send Parts Inquiry'}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Store Card + Google Map */}
            <div className="lg:col-span-6 bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#d92323] shrink-0 mt-1" />
                  <div>
                    <p className="font-bold text-zinc-950 dark:text-white">Store Address</p>
                    <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#d92323] shrink-0 mt-1" />
                  <div>
                    <p className="font-bold text-zinc-950 dark:text-white">Opening Hours</p>
                    <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">{settings.businessHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#d92323] shrink-0 mt-1" />
                  <div>
                    <p className="font-bold text-zinc-950 dark:text-white">Parts Desk Phone &amp; WhatsApp</p>
                    <p className="text-zinc-600 dark:text-zinc-400 mt-0.5 tabular-nums">
                      {settings.phone} · {settings.secondaryPhone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-[#d92323] shrink-0 mt-1" />
                  <div>
                    <p className="font-bold text-zinc-950 dark:text-white">Nationwide Cash on Delivery</p>
                    <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">
                      Free COD shipping above PKR {settings.freeShippingThreshold.toLocaleString()} — same-day dispatch from Sukkur.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 h-56 sm:h-64 bg-zinc-100 dark:bg-zinc-900">
                <iframe
                  title="Sukkur Motor's Point Location Map"
                  width="100%"
                  height="100%"
                  loading="lazy"
                  src="https://maps.google.com/maps?q=Street%20No%202%20Near%20Magsi%20CNG%20Station%20Denter%20Painter%20Market%20Bus%20Stand%20Shikarpur%20Road%20Sukkur&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  className="border-0"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
                <a
                  href="https://maps.google.com/?q=Street+No+2+Near+Magsi+CNG+Station+Denter+Painter+Market+Bus+Stand+Shikarpur+Road+Sukkur"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <span>Get directions</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER FEEDBACK SLIDER — ARROWS ONLY, NO DOTS */}
      {testimonials.length > 0 && (
        <section className="py-10 sm:py-16 bg-white dark:bg-[#0a0a0b]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
                  <span className="w-4 h-0.5 bg-[#d92323]" />
                  <span>Reviews</span>
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white tracking-tight leading-tight">
                  Customer Feedback
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Previous reviews"
                  className="test-prev w-9 h-9 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131316] hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next reviews"
                  className="test-next w-9 h-9 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131316] hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <Swiper
              modules={[Navigation, Autoplay]}
              navigation={{ prevEl: '.test-prev', nextEl: '.test-next' }}
              spaceBetween={16}
              slidesPerView={1}
              breakpoints={{
                640: { slidesPerView: 2, spaceBetween: 20 },
                1024: { slidesPerView: 3, spaceBetween: 20 },
              }}
              autoplay={{ delay: 5000, disableOnInteraction: true }}
            >
              {testimonials.map((t) => (
                <SwiperSlide key={t.id} className="h-auto">
                  <div className="h-full bg-zinc-50 dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
                    <div className="flex items-center gap-1 text-[#d92323]">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      “{t.quote}”
                    </p>
                    <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800">
                      <p className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                        {t.name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {t.role} {t.city ? `· ${t.city}` : ''}
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </section>
      )}

      {/* 9. CAN'T FIND THE PART YOU NEED? + RESTOCK ALERTS (RED & WHITE THEME) */}
      <section className="py-12 sm:py-16 bg-[#d92323] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <div className="inline-flex items-center justify-center gap-2 text-[11px] font-display font-bold tracking-[0.16em] uppercase text-red-100">
            <span className="w-4 h-0.5 bg-white" />
            <span>We Source Anything</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight text-balance">
            Can&apos;t find the part you need?
          </h2>

          <p className="text-sm sm:text-base text-red-50 max-w-xl mx-auto">
            Subscribe for restock alerts or message us on WhatsApp with your vehicle make, model, and part name — we dispatch nationwide via Cash on Delivery.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="flex flex-col sm:flex-row max-w-lg mx-auto gap-2 bg-white p-1.5 rounded-xl shadow-md"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email for restock alerts..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-5 py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
            >
              {subscribing ? 'Saving...' : 'Get Restock Alerts'}
            </button>
          </form>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#d92323] hover:bg-red-50 text-xs sm:text-sm font-bold transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Message on WhatsApp</span>
            </a>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/40 hover:bg-white/10 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
