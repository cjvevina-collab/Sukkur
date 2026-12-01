import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { fetchApiJson, queryFallbackProducts } from '../data/demoData';
import type { Product } from '../types';

export function HomePage() {
  const { settings, categories, banners, testimonials, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<'featured' | 'best_seller' | 'new_arrival' | 'sale'>('featured');
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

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

    const qs = new URLSearchParams(`${param}&limit=10`);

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

  return (
    <div className="bg-white">
      {/* 1. HERO SLIDER — Bottom-Right Arrows, No Dots */}
      <section className="relative bg-zinc-900 overflow-hidden">
        <Swiper
          modules={[Autoplay, Navigation, EffectFade]}
          effect="fade"
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          navigation={{
            prevEl: '.hero-prev',
            nextEl: '.hero-next',
          }}
          loop={banners.length > 1}
          className="h-[360px] sm:h-[460px] lg:h-[520px] w-full"
        >
          {banners.map((slide, idx) => (
            <SwiperSlide key={slide.id || idx}>
              <div className="relative w-full h-full">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/15" />
                <div className="absolute inset-0 flex items-center">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full pb-8 sm:pb-0">
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="max-w-xl space-y-2.5 sm:space-y-4 text-white"
                    >
                      <span className="inline-block font-display text-[11px] sm:text-xs font-bold tracking-wider uppercase text-white border-b-2 border-[#d92323] pb-0.5">
                        Cash on Delivery
                      </span>
                      <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.85rem] font-bold leading-[1.15] tracking-tight text-balance">
                        {slide.title}
                      </h1>
                      <p className="text-xs sm:text-sm md:text-base text-zinc-200 leading-relaxed max-w-md line-clamp-2 sm:line-clamp-none">
                        {slide.subtitle}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3">
                        <Link
                          to={slide.cta_link || '/shop'}
                          className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          <span>{slide.cta_text || 'Shop Now'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                          to="/track-order"
                          className="inline-flex items-center px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-white text-zinc-950 hover:bg-zinc-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          Track Order
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-10 flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous slide"
            className="hero-prev w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white/95 hover:bg-[#d92323] text-zinc-900 hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            className="hero-next w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white/95 hover:bg-[#d92323] text-zinc-900 hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </section>

      {/* Value Strip */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-zinc-800">
            <Truck className="w-4 h-4 text-[#d92323] shrink-0" />
            <span className="font-medium">Cash on Delivery</span>
          </div>
          <div className="flex items-center gap-2.5 text-zinc-800">
            <ShieldCheck className="w-4 h-4 text-[#d92323] shrink-0" />
            <span className="font-medium">OEM Fitment Verified</span>
          </div>
          <div className="flex items-center gap-2.5 text-zinc-800">
            <Wrench className="w-4 h-4 text-[#d92323] shrink-0" />
            <span className="font-medium">Workshop &amp; Paint Bay</span>
          </div>
          <div className="flex items-center gap-2.5 text-zinc-800">
            <Phone className="w-4 h-4 text-[#d92323] shrink-0" />
            <span className="font-medium tabular-nums">{settings.phone}</span>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORIES SLIDER */}
      <section className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          className="flex items-end justify-between gap-4 mb-6 sm:mb-7"
        >
          <div>
            <span className="inline-block font-display text-xs sm:text-sm font-bold tracking-wider uppercase text-[#d92323] border-b-2 border-[#d92323] pb-0.5 mb-2">
              Categories
            </span>
            <h2 className="font-display text-xl sm:text-4xl font-bold text-zinc-950 tracking-tight leading-tight">
              Shop by Part Category
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Previous categories"
              className="cat-prev w-9 h-9 rounded-lg border border-zinc-200 bg-white hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next categories"
              className="cat-next w-9 h-9 rounded-lg border border-zinc-200 bg-white hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <Link
              to="/categories"
              className="hidden sm:inline-flex items-center gap-1 ml-2 text-sm font-semibold text-[#d92323] hover:underline whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>

        <Swiper
          modules={[Navigation]}
          navigation={{ prevEl: '.cat-prev', nextEl: '.cat-next' }}
          spaceBetween={12}
          slidesPerView={2}
          breakpoints={{
            640: { slidesPerView: 3, spaceBetween: 16 },
            1024: { slidesPerView: 5, spaceBetween: 20 },
          }}
        >
          {categories.map((cat) => (
            <SwiperSlide key={cat.id} className="h-auto">
              <Link
                to={`/category/${cat.slug}`}
                className="group flex flex-col h-full bg-white border border-zinc-200 rounded-xl overflow-hidden hover:border-[#d92323] hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-zinc-100">
                  <img
                    src={cat.image || '/assets/brand/logo.jpg'}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <h3 className="font-display text-sm sm:text-base font-bold text-zinc-950 group-hover:text-[#d92323] transition-colors leading-snug">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                    {cat.product_count ?? 0} Parts
                  </p>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* 3. FEATURED / BEST SELLERS / NEW ARRIVALS / ON SALE — SLIDER */}
      <section className="py-10 sm:py-16 bg-[#f8f9fa] border-y border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-7">
            <div>
              <span className="inline-block font-display text-xs sm:text-sm font-bold tracking-wider uppercase text-[#d92323] border-b-2 border-[#d92323] pb-0.5 mb-2">
                Featured
              </span>
              <h2 className="font-display text-xl sm:text-4xl font-bold text-zinc-950 tracking-tight leading-tight">
                Featured Auto Parts
              </h2>
            </div>

            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-1 p-1 bg-white border border-zinc-200 rounded-lg overflow-x-auto max-w-full">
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
                    className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#d92323] text-white'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Previous parts"
                  className="prod-prev w-9 h-9 rounded-lg border border-zinc-300 bg-white hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next parts"
                  className="prod-next w-9 h-9 rounded-lg border border-zinc-300 bg-white hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl h-72 animate-pulse border border-zinc-200" />
              ))}
            </div>
          ) : (
            <Swiper
              modules={[Navigation]}
              navigation={{ prevEl: '.prod-prev', nextEl: '.prod-next' }}
              spaceBetween={12}
              slidesPerView={2}
              breakpoints={{
                640: { slidesPerView: 2, spaceBetween: 16 },
                768: { slidesPerView: 3, spaceBetween: 20 },
                1024: { slidesPerView: 4, spaceBetween: 24 },
              }}
            >
              {products.map((product) => (
                <SwiperSlide key={product.id} className="h-auto">
                  <ProductCard product={product} />
                </SwiperSlide>
              ))}
            </Swiper>
          )}

          <div className="mt-7 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors shadow-xs"
            >
              <span>Explore Complete Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. ABOUT US & WORKSHOP CARE SHOWCASE */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            className="lg:col-span-6 grid grid-cols-1 gap-4"
          >
            <div className="rounded-2xl overflow-hidden border border-zinc-200 shadow-sm bg-white">
              <img
                src={settings.aboutImage}
                alt="Sukkur Motor's Point Spare Parts Showroom"
                loading="lazy"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-zinc-200 shadow-sm bg-white">
              <img
                src="/src/assets/images/banner_workshop_care_1796148182348.jpg"
                alt="Denting, Painting & Mechanical Workshop Bay"
                loading="lazy"
                className="w-full aspect-[16/9] object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            className="lg:col-span-6 space-y-5"
          >
            <div>
              <span className="inline-block font-display text-xs sm:text-sm font-bold tracking-wider uppercase text-[#d92323] border-b-2 border-[#d92323] pb-0.5 mb-2">
                Our Story
              </span>
              <h2 className="font-display text-xl sm:text-4xl font-bold text-zinc-950 leading-tight text-balance">
                {settings.aboutTitle}
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              {settings.aboutBody}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-4 rounded-xl bg-[#f8f9fa] border border-zinc-200">
                <p className="font-display text-xl sm:text-2xl font-bold text-[#d92323]">11+ Brands</p>
                <p className="text-xs text-zinc-600 mt-0.5">Changan, FAW, MG, KIA &amp; more</p>
              </div>
              <div className="p-4 rounded-xl bg-[#f8f9fa] border border-zinc-200">
                <p className="font-display text-xl sm:text-2xl font-bold text-[#d92323]">Insurance</p>
                <p className="text-xs text-zinc-600 mt-0.5">Complete claim &amp; paint bay</p>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-200 space-y-1.5">
              <h3 className="font-display text-lg sm:text-xl font-bold text-zinc-950">
                {settings.workshopTitle}
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{settings.workshopBody}</p>
            </div>
            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="flex-1 sm:flex-none text-center px-5 py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                className="flex-1 sm:flex-none text-center px-5 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900 text-sm font-semibold transition-colors"
              >
                Visit Workshop
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. TESTIMONIALS SLIDER — Arrow Navigation, No Dots */}
      {testimonials.length > 0 && (
        <section className="py-10 sm:py-16 bg-[#f8f9fa] border-t border-zinc-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-6 sm:mb-7">
              <div>
                <span className="inline-block font-display text-xs sm:text-sm font-bold tracking-wider uppercase text-[#d92323] border-b-2 border-[#d92323] pb-0.5 mb-2">
                  Reviews
                </span>
                <h2 className="font-display text-xl sm:text-4xl font-bold text-zinc-950 tracking-tight leading-tight">
                  Customer Feedback
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Previous reviews"
                  className="test-prev w-9 h-9 rounded-lg border border-zinc-300 bg-white hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next reviews"
                  className="test-next w-9 h-9 rounded-lg border border-zinc-300 bg-white hover:border-[#d92323] hover:text-[#d92323] flex items-center justify-center transition-colors cursor-pointer"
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
                  <div className="h-full bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
                    <div className="flex items-center gap-1 text-[#d92323]">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-zinc-700 leading-relaxed">“{t.quote}”</p>
                    <div className="pt-3 border-t border-zinc-100">
                      <p className="font-display text-sm font-bold text-zinc-950">{t.name}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">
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

      {/* 6. NEWSLETTER SECTION — RED & WHITE THEME */}
      <section className="py-10 sm:py-16 bg-[#d92323] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl space-y-1.5">
            <span className="inline-block font-display text-xs sm:text-sm font-bold tracking-wider uppercase text-white border-b-2 border-white/80 pb-0.5 mb-1.5">
              Newsletter
            </span>
            <h2 className="font-display text-xl sm:text-3xl font-bold tracking-tight leading-tight">
              Get Restock Alerts &amp; New Arrival Updates
            </h2>
            <p className="text-sm text-red-50">
              Receive stock notifications for Changan, FAW, MG, KIA, Proton &amp; Haval genuine spare parts.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex w-full lg:w-auto max-w-md gap-2 bg-white p-1.5 rounded-xl shadow-sm">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-4 sm:px-5 py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
            >
              {subscribing ? 'Saving...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>

      {/* 7. CONTACT US SECTION */}
      <section className="py-10 sm:py-16 bg-[#f8f9fa] border-t border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="inline-block font-display text-xs sm:text-sm font-bold tracking-wider uppercase text-[#d92323] border-b-2 border-[#d92323] pb-0.5 mb-2">
                Contact Us
              </span>
              <h2 className="font-display text-xl sm:text-4xl font-bold text-zinc-950 tracking-tight leading-tight">
                Visit Sukkur Motor's Point
              </h2>
              <p className="text-sm text-zinc-600 mt-1.5">
                Reach our parts counter directly for fitment confirmation or workshop bookings.
              </p>
            </div>

            <div className="space-y-3 text-sm text-zinc-700">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-zinc-200">
                <MapPin className="w-5 h-5 text-[#d92323] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-zinc-950">Address</p>
                  <p className="text-zinc-600 text-xs sm:text-sm mt-0.5">{settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-zinc-200">
                <Phone className="w-5 h-5 text-[#d92323] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-zinc-950">Phone &amp; WhatsApp</p>
                  <p className="text-zinc-600 text-xs sm:text-sm mt-0.5 tabular-nums">
                    {settings.phone} · {settings.secondaryPhone}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-zinc-200">
                <Mail className="w-5 h-5 text-[#d92323] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-zinc-950">Email &amp; Hours</p>
                  <p className="text-zinc-600 text-xs sm:text-sm mt-0.5">{settings.email}</p>
                  <p className="text-zinc-500 text-xs mt-0.5">{settings.businessHours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-2xs">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 mb-4">
              Send a Parts or Workshop Inquiry
            </h3>
            <form onSubmit={handleContactSubmit} className="space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your Name *"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#f8f9fa] border border-zinc-300 text-sm focus:outline-none focus:border-[#d92323]"
                />
                <input
                  type="tel"
                  required
                  value={contactForm.phone}
                  onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Phone / WhatsApp *"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#f8f9fa] border border-zinc-300 text-sm focus:outline-none focus:border-[#d92323]"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="Email Address (optional)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#f8f9fa] border border-zinc-300 text-sm focus:outline-none focus:border-[#d92323]"
                />
                <input
                  type="text"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Vehicle Model / Subject"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#f8f9fa] border border-zinc-300 text-sm focus:outline-none focus:border-[#d92323]"
                />
              </div>
              <textarea
                rows={4}
                required
                value={contactForm.message}
                onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Tell us the part name, vehicle model, or workshop service needed..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#f8f9fa] border border-zinc-300 text-sm focus:outline-none focus:border-[#d92323]"
              />
              <button
                type="submit"
                disabled={sendingContact}
                className="px-6 py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {sendingContact ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
