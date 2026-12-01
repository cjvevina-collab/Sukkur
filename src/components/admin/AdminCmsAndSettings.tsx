import React, { useState } from 'react';
import { Lock, Plus, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Banner, FaqItem, Inquiry, SiteSettings, Subscriber, Testimonial } from '../../types';

interface CmsProps {
  banners: Banner[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  inquiries: Inquiry[];
  subscribers: Subscriber[];
  onRefresh: () => Promise<void>;
  uploadImageFile: (file: File) => Promise<string | null>;
}

export function AdminCmsPanel({
  banners,
  testimonials,
  faqs,
  inquiries,
  subscribers,
  onRefresh,
  uploadImageFile,
}: CmsProps) {
  const { adminFetch, showToast } = useStore();
  const [subTab, setSubTab] = useState<'banners' | 'testimonials' | 'faqs' | 'inquiries' | 'subscribers'>('banners');

  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    cta_text: 'Shop Now',
    cta_link: '/shop',
    image: '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg',
    sort_order: 1,
    is_active: true,
  });

  const [newTest, setNewTest] = useState({
    name: '',
    role: '',
    city: '',
    rating: 5,
    quote: '',
    is_visible: true,
    sort_order: 1,
  });

  const [newFaq, setNewFaq] = useState({
    question: '',
    answer: '',
    sort_order: 1,
    is_visible: true,
  });

  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin/banners', {
      method: 'POST',
      body: JSON.stringify(newBanner),
    });
    if (res.ok) {
      showToast('Banner added.');
      setNewBanner({
        title: '',
        subtitle: '',
        cta_text: 'Shop Now',
        cta_link: '/shop',
        image: '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
        sort_order: 1,
        is_active: true,
      });
      await onRefresh();
    }
  };

  const deleteBanner = async (id: number) => {
    await adminFetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
    showToast('Banner deleted.');
    await onRefresh();
  };

  const saveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(newTest),
    });
    if (res.ok) {
      showToast('Testimonial added.');
      setNewTest({ name: '', role: '', city: '', rating: 5, quote: '', is_visible: true, sort_order: 1 });
      await onRefresh();
    }
  };

  const deleteTestimonial = async (id: number) => {
    await adminFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    showToast('Testimonial removed.');
    await onRefresh();
  };

  const saveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin/faqs', {
      method: 'POST',
      body: JSON.stringify(newFaq),
    });
    if (res.ok) {
      showToast('FAQ added.');
      setNewFaq({ question: '', answer: '', sort_order: 1, is_visible: true });
      await onRefresh();
    }
  };

  const deleteFaq = async (id: number) => {
    await adminFetch(`/api/admin/faqs/${id}`, { method: 'DELETE' });
    showToast('FAQ deleted.');
    await onRefresh();
  };

  const updateInquiryStatus = async (id: number, status: string) => {
    await adminFetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    showToast('Inquiry status updated.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'banners', label: `Hero Banners (${banners.length})` },
          { id: 'testimonials', label: `Testimonials (${testimonials.length})` },
          { id: 'faqs', label: `FAQs (${faqs.length})` },
          { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
          { id: 'subscribers', label: `Newsletter (${subscribers.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              subTab === t.id ? 'bg-zinc-900 text-white' : 'bg-white border border-zinc-200 text-zinc-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'banners' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={saveBanner} className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-zinc-950">Add Hero Banner</h3>
            <input
              type="text"
              required
              value={newBanner.title}
              onChange={(e) => setNewBanner((b) => ({ ...b, title: e.target.value }))}
              placeholder="Headline *"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="text"
              value={newBanner.subtitle}
              onChange={(e) => setNewBanner((b) => ({ ...b, subtitle: e.target.value }))}
              placeholder="Short subtitle"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newBanner.cta_text}
                onChange={(e) => setNewBanner((b) => ({ ...b, cta_text: e.target.value }))}
                placeholder="CTA Text"
                className="px-3 py-2 rounded-lg border border-zinc-300 text-sm"
              />
              <input
                type="text"
                value={newBanner.cta_link}
                onChange={(e) => setNewBanner((b) => ({ ...b, cta_link: e.target.value }))}
                placeholder="/shop"
                className="px-3 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={newBanner.image}
                onChange={(e) => setNewBanner((b) => ({ ...b, image: e.target.value }))}
                placeholder="Image URL"
                className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 text-xs"
              />
              <label className="px-3 py-2 rounded-lg bg-zinc-100 border border-zinc-300 text-xs font-semibold cursor-pointer flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await uploadImageFile(file);
                      if (url) setNewBanner((b) => ({ ...b, image: url }));
                    }
                  }}
                />
              </label>
            </div>
            <button type="submit" className="w-full py-2 rounded-lg bg-[#d92323] text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-1">
              <Plus className="w-4 h-4" /> Add Banner
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {banners.map((b) => (
              <div key={b.id} className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center gap-4">
                <img src={b.image} alt={b.title} className="w-28 h-16 rounded-lg object-cover bg-zinc-100 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-zinc-950 truncate">{b.title}</p>
                  <p className="text-xs text-zinc-500 truncate">{b.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteBanner(b.id)}
                  className="p-2 text-zinc-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'testimonials' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={saveTestimonial} className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-zinc-950">Add Customer Testimonial</h3>
            <input
              type="text"
              required
              value={newTest.name}
              onChange={(e) => setNewTest((t) => ({ ...t, name: e.target.value }))}
              placeholder="Customer Name *"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newTest.role}
                onChange={(e) => setNewTest((t) => ({ ...t, role: e.target.value }))}
                placeholder="Vehicle / Role"
                className="px-3 py-2 rounded-lg border border-zinc-300 text-sm"
              />
              <input
                type="text"
                value={newTest.city}
                onChange={(e) => setNewTest((t) => ({ ...t, city: e.target.value }))}
                placeholder="City"
                className="px-3 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <textarea
              rows={3}
              required
              value={newTest.quote}
              onChange={(e) => setNewTest((t) => ({ ...t, quote: e.target.value }))}
              placeholder="Customer review quote *"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <button type="submit" className="w-full py-2 rounded-lg bg-[#d92323] text-white text-xs font-semibold cursor-pointer">
              Save Testimonial
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {testimonials.map((t) => (
              <div key={t.id} className="bg-white border border-zinc-200 rounded-xl p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-zinc-950">
                    {t.name} <span className="text-xs font-normal text-zinc-500">· {t.city}</span>
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">{t.quote}</p>
                </div>
                <button type="button" onClick={() => deleteTestimonial(t.id)} className="text-zinc-400 hover:text-red-600 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'faqs' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={saveFaq} className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-zinc-950">Add FAQ</h3>
            <input
              type="text"
              required
              value={newFaq.question}
              onChange={(e) => setNewFaq((f) => ({ ...f, question: e.target.value }))}
              placeholder="Question *"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <textarea
              rows={3}
              required
              value={newFaq.answer}
              onChange={(e) => setNewFaq((f) => ({ ...f, answer: e.target.value }))}
              placeholder="Answer *"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <button type="submit" className="w-full py-2 rounded-lg bg-[#d92323] text-white text-xs font-semibold cursor-pointer">
              Add FAQ
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {faqs.map((f) => (
              <div key={f.id} className="bg-white border border-zinc-200 rounded-xl p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-zinc-950">{f.question}</p>
                  <p className="text-xs text-zinc-600 mt-1">{f.answer}</p>
                </div>
                <button type="button" onClick={() => deleteFaq(f.id)} className="text-zinc-400 hover:text-red-600 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'inquiries' && (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          {inquiries.length === 0 ? (
            <p className="p-6 text-sm text-zinc-500">No customer inquiries yet.</p>
          ) : (
            <div className="divide-y divide-zinc-200">
              {inquiries.map((inq) => (
                <div key={inq.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-zinc-950">
                      {inq.name} <span className="font-mono text-xs text-zinc-500">({inq.phone})</span>
                    </p>
                    <p className="text-xs font-semibold text-[#d92323]">{inq.subject}</p>
                    <p className="text-xs text-zinc-600">{inq.message}</p>
                  </div>
                  <select
                    value={inq.status}
                    onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-zinc-300 text-xs font-semibold bg-white"
                  >
                    <option value="New">New</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'subscribers' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-zinc-950 mb-3">Newsletter Subscribers ({subscribers.length})</h3>
          {subscribers.length === 0 ? (
            <p className="text-sm text-zinc-500">No subscribers yet.</p>
          ) : (
            <ul className="divide-y divide-zinc-100 text-sm">
              {subscribers.map((s) => (
                <li key={s.id} className="py-2 flex items-center justify-between">
                  <span className="font-medium text-zinc-800">{s.email}</span>
                  <span className="text-xs text-zinc-400 tabular-nums">{s.created_at}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function AdminSettingsPanel({
  initialSettings,
  onSaved,
  uploadImageFile,
}: {
  initialSettings: SiteSettings;
  onSaved: () => Promise<void>;
  uploadImageFile: (file: File) => Promise<string | null>;
}) {
  const { adminFetch, adminAuthInfo, refreshAdminAuth, showToast } = useStore();
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      if (res.ok) {
        showToast('Store settings saved.');
        await onSaved();
      } else {
        showToast('Could not save settings.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      const res = await adminFetch('/api/admin/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message);
        setNewPassword('');
        await refreshAdminAuth();
      } else {
        showToast(data.error || 'Failed to update password.', 'error');
      }
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
          <h3 className="text-base font-bold text-zinc-950">Store Identity, Contact &amp; COD Shipping</h3>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Website Name</label>
            <input
              type="text"
              value={form.siteName}
              onChange={(e) => setForm((f) => ({ ...f, siteName: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Logo URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.logo}
                onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))}
                className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 text-xs"
              />
              <label className="px-2.5 py-2 rounded-lg bg-zinc-100 border border-zinc-300 text-xs cursor-pointer">
                <Upload className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await uploadImageFile(file);
                      if (url) setForm((f) => ({ ...f, logo: url }));
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Currency</label>
            <input
              type="text"
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Primary Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsapp}
              onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Flat COD Shipping (PKR)</label>
            <input
              type="number"
              value={form.flatShippingFee}
              onChange={(e) => setForm((f) => ({ ...f, flatShippingFee: Number(e.target.value) }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Free Shipping Threshold (PKR)</label>
            <input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) => setForm((f) => ({ ...f, freeShippingThreshold: Number(e.target.value) }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Low Stock Alert Threshold</label>
            <input
              type="number"
              value={form.lowStockThreshold}
              onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: Number(e.target.value) }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Business Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Facebook URL</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm((f) => ({ ...f, facebookUrl: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
              placeholder="https://instagram.com/..."
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">YouTube URL</label>
            <input
              type="url"
              value={form.youtubeUrl}
              onChange={(e) => setForm((f) => ({ ...f, youtubeUrl: e.target.value }))}
              placeholder="https://youtube.com/..."
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
        </div>

        <div className="text-sm space-y-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Top Marquee Announcement Text</label>
            <input
              type="text"
              value={form.announcementText}
              onChange={(e) => setForm((f) => ({ ...f, announcementText: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">About Us Content</label>
            <textarea
              rows={3}
              value={form.aboutBody}
              onChange={(e) => setForm((f) => ({ ...f, aboutBody: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
        </div>
      </form>

      {/* Admin Security Password Change */}
      {!adminAuthInfo.envManaged && (
        <form onSubmit={handlePasswordChange} className="bg-white border border-zinc-200 rounded-xl p-6 max-w-lg space-y-4">
          <div className="flex items-center gap-2 text-zinc-950">
            <Lock className="w-4 h-4 text-[#d92323]" />
            <h3 className="text-base font-bold">Admin Security — Change Password</h3>
          </div>
          <p className="text-xs text-zinc-600">
            {adminAuthInfo.isDefaultActive
              ? 'Currently using initial dev passcode (0000). Set a custom password to lock production access.'
              : 'Custom hashed admin password is active.'}
          </p>
          <div className="flex gap-2.5">
            <input
              type="password"
              required
              minLength={4}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New admin password (min 4 chars)"
              className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <button
              type="submit"
              disabled={changingPw}
              className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-[#d92323] text-white text-xs font-semibold cursor-pointer"
            >
              {changingPw ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
