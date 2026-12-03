import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Mail, MapPin, Phone, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandSocialIcons } from '../components/Layout';
import { fetchApiJson } from '../data/demoData';

export function AboutPage() {
  const { settings } = useStore();
  return (
    <div className="bg-white dark:bg-[#0a0a0b] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-14">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323]">
              <span className="w-4 h-0.5 bg-[#d92323]" />
              <span>About Us</span>
            </div>
            <h1 className="font-display text-2xl sm:text-5xl font-extrabold text-zinc-950 dark:text-white leading-tight text-balance">
              {settings.aboutTitle}
            </h1>
            <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {settings.aboutBody}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="px-5 py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors"
              >
                Browse Parts Catalog
              </Link>
              <Link
                to="/contact"
                className="px-5 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Contact Parts Desk
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <img
              src={settings.aboutImage}
              alt="Sukkur Motor's Point Spare Parts Warehouse"
              className="w-full aspect-[4/3] object-cover rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-center bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#d92323] text-xs font-bold uppercase tracking-wider">
              <Truck className="w-4 h-4" />
              <span>Direct Retail &amp; Nationwide COD</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white">
              {settings.workshopTitle}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {settings.workshopBody}
            </p>
          </div>
          <div>
            <img
              src="/src/assets/images/hero_autoparts_workshop_1796146237892.jpg"
              alt="Genuine Auto Spare Parts Packing & Nationwide COD Dispatch"
              className="w-full aspect-[16/9] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings, showToast } = useStore();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Spare Parts Availability Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await fetchApiJson<{ message?: string; error?: string; __httpError?: boolean }>(
        '/api/inquiries',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      if (data === null) {
        showToast('Inquiry received! Our Sukkur parts desk will contact you shortly.');
        setForm({
          name: '',
          phone: '',
          email: '',
          subject: 'Spare Parts Availability Inquiry',
          message: '',
        });
      } else if (!data.__httpError) {
        showToast(data.message || 'Inquiry sent!');
        setForm({
          name: '',
          phone: '',
          email: '',
          subject: 'Spare Parts Availability Inquiry',
          message: '',
        });
      } else {
        showToast(data.error || 'Could not send message.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#0a0a0b] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
            <span className="w-4 h-0.5 bg-[#d92323]" />
            <span>Get in Touch</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white">
            Contact Sukkur Motor&apos;s Point
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">
            Visit our parts store at {settings.address} or send an inquiry for nationwide Cash on Delivery spare parts orders.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-xl bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#d92323] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-zinc-950 dark:text-white">Store Address</p>
                  <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">{settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#d92323] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-zinc-950 dark:text-white">Phone &amp; WhatsApp</p>
                  <p className="text-zinc-600 dark:text-zinc-400 mt-0.5 tabular-nums">
                    {settings.phone} · {settings.secondaryPhone}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#d92323] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-zinc-950 dark:text-white">Email &amp; Hours</p>
                  <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">{settings.email}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">{settings.businessHours}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <BrandSocialIcons />
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 h-64 bg-zinc-100 dark:bg-zinc-900">
              <iframe
                title="Sukkur Motor's Point Map"
                width="100%"
                height="100%"
                loading="lazy"
                src="https://maps.google.com/maps?q=Street%20No%202%20Near%20Magsi%20CNG%20Station%20Denter%20Painter%20Market%20Bus%20Stand%20Shikarpur%20Road%20Sukkur&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="border-0"
              />
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-5">
              Send Us a Parts Inquiry
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Full Name *"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Phone / WhatsApp *"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="Email (optional)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Car Make / Model"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
              </div>
              <textarea
                rows={5}
                required
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Write your spare part requirement, vehicle year, or OEM part number..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Submit Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const { faqs } = useStore();
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  return (
    <div className="bg-white dark:bg-[#0a0a0b] min-h-[65vh] transition-colors">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
            <span className="w-4 h-0.5 bg-[#d92323]" />
            <span>Help Center</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-[#131316]">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="px-5">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-bold text-zinc-900 dark:text-white cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function PolicyPage({
  type,
}: {
  type: 'privacy' | 'terms' | 'shipping' | 'return';
}) {
  const { settings } = useStore();
  const map = {
    privacy: { title: 'Privacy Policy', body: settings.privacyPolicy },
    terms: { title: 'Terms & Conditions', body: settings.termsConditions },
    shipping: { title: 'Shipping Policy (Cash on Delivery)', body: settings.shippingPolicy },
    return: { title: 'Return & Exchange Policy', body: settings.returnPolicy },
  };
  const current = map[type];

  return (
    <div className="bg-white dark:bg-[#0a0a0b] min-h-[65vh] transition-colors">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#d92323]">
          <ShieldCheck className="w-4 h-4" />
          <span>Store Policy</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold text-zinc-950 dark:text-white">
          {current.title}
        </h1>
        <div className="p-6 sm:p-8 rounded-2xl bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
          {current.body}
        </div>
      </div>
    </div>
  );
}
