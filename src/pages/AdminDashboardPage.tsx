import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Printer,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X,
  FileText,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminCmsPanel, AdminSettingsPanel } from '../components/admin/AdminCmsAndSettings';
import type {
  Banner,
  Category,
  FaqItem,
  Inquiry,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  SiteSettings,
  Subscriber,
  Testimonial,
} from '../types';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'customers' | 'cms' | 'settings';

interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalProducts: number;
  totalCustomers: number;
}

interface CustomerRow {
  phone: string;
  name: string;
  email: string;
  city: string;
  address: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Order Received',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export function AdminDashboardPage() {
  const {
    settings,
    adminAuthInfo,
    refreshAdminAuth,
    setAdminSession,
    adminFetch,
    refreshBootstrap,
    formatPrice,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<DashboardStats>({
    totalSales: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [salesByCategory, setSalesByCategory] = useState<
    Array<{ name: string; productCount: number; stockCount: number }>
  >([]);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [cmsData, setCmsData] = useState<{
    banners: Banner[];
    testimonials: Testimonial[];
    faqs: FaqItem[];
    inquiries: Inquiry[];
    subscribers: Subscriber[];
    settings: SiteSettings;
  } | null>(null);

  // Filters & Selection
  const [prodSearch, setProdSearch] = useState('');
  const [selectedProdIds, setSelectedProdIds] = useState<number[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [custSearch, setCustSearch] = useState('');

  // Modals
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [prodFormMeta, setProdFormMeta] = useState({ sizes: '', colors: '', tags: '' });
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [confirmDeleteProd, setConfirmDeleteProd] = useState<Product | null>(null);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, prodRes, catRes, ordRes, custRes, cmsRes] = await Promise.all([
        adminFetch('/api/admin/dashboard'),
        adminFetch('/api/admin/products'),
        adminFetch('/api/admin/categories'),
        adminFetch('/api/admin/orders'),
        adminFetch('/api/admin/customers'),
        adminFetch('/api/admin/cms'),
      ]);

      if (dashRes.status === 401) {
        setAdminSession(null, { authenticated: false });
        navigate('/admin/login', { replace: true });
        return;
      }

      if (dashRes.ok) {
        const d = await dashRes.json();
        setStats(d.stats);
        setLowStockProducts(d.lowStockProducts || []);
        setRecentOrders(d.recentOrders || []);
        setSalesByCategory(d.salesByCategory || []);
      }
      if (prodRes.ok) setProducts((await prodRes.json()).products || []);
      if (catRes.ok) setCategories((await catRes.json()).categories || []);
      if (ordRes.ok) setOrders((await ordRes.json()).orders || []);
      if (custRes.ok) setCustomers((await custRes.json()).customers || []);
      if (cmsRes.ok) setCmsData(await cmsRes.json());
    } finally {
      setLoading(false);
    }
  }, [adminFetch, navigate, setAdminSession]);

  useEffect(() => {
    refreshAdminAuth().then(() => {
      loadAllAdminData();
    });
  }, [refreshAdminAuth, loadAllAdminData]);

  const uploadImageFile = async (file: File): Promise<string | null> => {
    const reader = new FileReader();
    return new Promise((resolve) => {
      reader.onload = async () => {
        try {
          const res = await adminFetch('/api/admin/upload', {
            method: 'POST',
            body: JSON.stringify({ dataUrl: reader.result }),
          });
          const data = await res.json();
          if (res.ok && data.url) {
            showToast('Image uploaded.');
            resolve(data.url);
          } else {
            showToast(data.error || 'Upload failed.', 'error');
            resolve(null);
          }
        } catch {
          showToast('Upload error.', 'error');
          resolve(null);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleLogout = async () => {
    await adminFetch('/api/admin/auth/logout', { method: 'POST' });
    setAdminSession(null, { authenticated: false });
    navigate('/admin/login');
  };

  // Product Form Save
  const openProductModal = (prod?: Product) => {
    if (prod) {
      setEditingProduct({ ...prod });
      setProdFormMeta({
        sizes: prod.sizes.join(', '),
        colors: prod.colors.join(', '),
        tags: prod.tags.join(', '),
      });
    } else {
      setEditingProduct({
        name: '',
        sku: `SMP-${Date.now().toString().slice(-5)}`,
        category_id: categories[0]?.id || 1,
        brand: 'Changan',
        price: 0,
        sale_price: null,
        stock_qty: 10,
        short_description: '',
        description: '',
        images: ['/src/assets/images/cat_engine_parts_1796146237639.jpg'],
        badge: '',
        is_featured: false,
        is_new_arrival: true,
        is_best_seller: false,
        is_published: true,
      });
      setProdFormMeta({ sizes: 'Standard Fit', colors: 'OEM Standard', tags: '' });
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const payload = {
      ...editingProduct,
      price: Number(editingProduct.price) || 0,
      sale_price:
        editingProduct.sale_price !== null &&
        editingProduct.sale_price !== undefined &&
        String(editingProduct.sale_price) !== ''
          ? Number(editingProduct.sale_price)
          : null,
      stock_qty: Number(editingProduct.stock_qty) || 0,
      category_id: Number(editingProduct.category_id) || 1,
      sizes: prodFormMeta.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: prodFormMeta.colors
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      tags: prodFormMeta.tags
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const isUpdate = Boolean(editingProduct.id);
    const res = await adminFetch(
      isUpdate ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products',
      {
        method: isUpdate ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (res.ok) {
      showToast(isUpdate ? 'Product updated.' : 'Product created.');
      setEditingProduct(null);
      await loadAllAdminData();
      await refreshBootstrap();
    } else {
      showToast(data.error || 'Could not save product.', 'error');
    }
  };

  const duplicateProduct = async (id: number) => {
    const res = await adminFetch(`/api/admin/products/${id}/duplicate`, { method: 'POST' });
    if (res.ok) {
      showToast('Product duplicated (unpublished draft).');
      await loadAllAdminData();
    }
  };

  const deleteProduct = async (id: number) => {
    const res = await adminFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Product deleted.');
      setConfirmDeleteProd(null);
      await loadAllAdminData();
      await refreshBootstrap();
    }
  };

  const handleBulkAction = async (action: 'publish' | 'unpublish' | 'delete') => {
    if (selectedProdIds.length === 0) return;
    const res = await adminFetch('/api/admin/products/bulk', {
      method: 'POST',
      body: JSON.stringify({ ids: selectedProdIds, action }),
    });
    if (res.ok) {
      showToast(`Bulk ${action} applied.`);
      setSelectedProdIds([]);
      await loadAllAdminData();
      await refreshBootstrap();
    }
  };

  // Category save/delete
  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const isUpdate = Boolean(editingCategory.id);
    const res = await adminFetch(
      isUpdate ? `/api/admin/categories/${editingCategory.id}` : '/api/admin/categories',
      {
        method: isUpdate ? 'PUT' : 'POST',
        body: JSON.stringify(editingCategory),
      }
    );
    const data = await res.json();
    if (res.ok) {
      showToast(isUpdate ? 'Category updated.' : 'Category created.');
      setEditingCategory(null);
      await loadAllAdminData();
      await refreshBootstrap();
    } else {
      showToast(data.error || 'Category save failed.', 'error');
    }
  };

  const deleteCategory = async (id: number) => {
    const res = await adminFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      showToast('Category deleted.');
      await loadAllAdminData();
      await refreshBootstrap();
    } else {
      showToast(data.error || 'Cannot delete category.', 'error');
    }
  };

  // Order Update
  const updateOrder = async (
    id: number,
    updates: {
      status?: OrderStatus;
      payment_status?: PaymentStatus;
      tracking_note?: string;
      internal_notes?: string;
    }
  ) => {
    const res = await adminFetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (res.ok && data.order) {
      showToast('Order updated.');
      setSelectedOrder(data.order);
      await loadAllAdminData();
    } else {
      showToast(data.error || 'Failed to update order.', 'error');
    }
  };

  const handleExportCsv = async () => {
    const res = await adminFetch('/api/admin/orders/export');
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sukkur-motors-orders.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredProducts = products.filter((p) => {
    const q = prodSearch.toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
    );
  });

  const filteredOrders = orders.filter((o) => {
    const statusOk = orderStatusFilter === 'All' || o.status === orderStatusFilter;
    const q = orderSearch.toLowerCase();
    const searchOk =
      !q ||
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_phone.includes(q) ||
      o.city.toLowerCase().includes(q);
    return statusOk && searchOk;
  });

  const filteredCustomers = customers.filter((c) => {
    const q = custSearch.toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#f4f5f7] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 flex flex-col shrink-0 no-print">
        <div className="p-4 sm:p-5 border-b border-zinc-200 flex items-center justify-between">
          <Link to="/" className="block">
            <img src={settings.logo} alt={settings.siteName} className="h-10 w-auto object-contain" />
          </Link>
          <span className="text-[11px] font-bold text-[#d92323] uppercase tracking-wider">Admin</span>
        </div>

        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto">
          {[
            { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'categories', label: 'Categories', icon: FolderTree },
            { id: 'orders', label: 'Orders (COD)', icon: ShoppingBag },
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'cms', label: 'Content & CMS', icon: FileText },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t border-zinc-200 hidden lg:flex flex-col gap-2">
          <Link
            to="/"
            className="w-full py-2 px-3 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 flex items-center justify-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 capitalize">
              {tab === 'cms' ? 'Content Management' : tab === 'orders' ? 'Cash on Delivery Orders' : tab}
            </h1>
            {adminAuthInfo.isDefaultActive && (
              <p className="text-xs text-amber-800 mt-0.5">
                Reminder: Default dev passcode is active. Set a custom password in Settings.
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <Link to="/" className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs font-semibold">
              Store
            </Link>
            <button onClick={handleLogout} className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold">
              Logout
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 bg-white rounded-xl animate-pulse border border-zinc-200" />
            ))}
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  {[
                    { label: 'Total Sales', value: formatPrice(stats.totalSales), accent: true },
                    { label: 'Total Orders', value: String(stats.totalOrders) },
                    { label: 'Pending Orders', value: String(stats.pendingOrders) },
                    { label: 'Completed', value: String(stats.completedOrders) },
                    { label: 'Total Parts', value: String(stats.totalProducts) },
                    { label: 'Customers', value: String(stats.totalCustomers) },
                  ].map((kpi) => (
                    <div key={kpi.label} className="bg-white border border-zinc-200 rounded-xl p-4">
                      <p className="text-xs text-zinc-500 font-medium">{kpi.label}</p>
                      <p
                        className={`text-lg sm:text-xl font-bold mt-1 tabular-nums ${
                          kpi.accent ? 'text-[#d92323]' : 'text-zinc-950'
                        }`}
                      >
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-12 gap-6">
                  {/* Inventory Distribution Chart */}
                  <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#d92323]" />
                      <h2 className="text-sm font-bold text-zinc-950">Inventory by Category</h2>
                    </div>
                    <div className="space-y-3">
                      {salesByCategory.map((row) => {
                        const maxStock = Math.max(1, ...salesByCategory.map((s) => s.stockCount));
                        const pct = Math.round((row.stockCount / maxStock) * 100);
                        return (
                          <div key={row.name} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold text-zinc-800">{row.name}</span>
                              <span className="text-zinc-500 tabular-nums">
                                {row.productCount} SKUs · {row.stockCount} units
                              </span>
                            </div>
                            <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#d92323] rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Low Stock Alerts */}
                  <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-zinc-950">
                      Low Stock Alerts (≤ {settings.lowStockThreshold} units)
                    </h2>
                    {lowStockProducts.length === 0 ? (
                      <p className="text-xs text-zinc-500">All parts are well stocked.</p>
                    ) : (
                      <div className="divide-y divide-zinc-100">
                        {lowStockProducts.map((p) => (
                          <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                            <div>
                              <p className="font-semibold text-zinc-900">{p.name}</p>
                              <p className="text-zinc-500 font-mono">{p.sku}</p>
                            </div>
                            <span className="font-bold text-amber-700 tabular-nums">
                              {p.stock_qty} left
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3 overflow-x-auto">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-zinc-950">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-xs font-semibold text-[#d92323] cursor-pointer"
                    >
                      Manage All →
                    </button>
                  </div>
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="text-xs text-zinc-500 border-b border-zinc-200">
                      <tr>
                        <th className="py-2 pr-4">Order #</th>
                        <th className="py-2 pr-4">Customer</th>
                        <th className="py-2 pr-4">City</th>
                        <th className="py-2 pr-4">Status</th>
                        <th className="py-2 text-right">COD Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {recentOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-zinc-50">
                          <td className="py-2.5 pr-4 font-mono font-semibold">{o.order_number}</td>
                          <td className="py-2.5 pr-4">{o.customer_name}</td>
                          <td className="py-2.5 pr-4 text-zinc-600">{o.city}</td>
                          <td className="py-2.5 pr-4">
                            <span className="font-semibold text-zinc-800">{o.status}</span>
                          </td>
                          <td className="py-2.5 text-right font-bold tabular-nums">
                            {formatPrice(o.total_amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PRODUCTS TAB */}
            {tab === 'products' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[220px] max-w-md">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder="Search by name, SKU, or brand..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-zinc-300 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedProdIds.length > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleBulkAction('publish')}
                          className="px-3 py-2 rounded-lg border border-zinc-300 bg-white text-xs font-semibold cursor-pointer"
                        >
                          Publish ({selectedProdIds.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkAction('unpublish')}
                          className="px-3 py-2 rounded-lg border border-zinc-300 bg-white text-xs font-semibold cursor-pointer"
                        >
                          Unpublish
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkAction('delete')}
                          className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Delete Selected
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => openProductModal()}
                      className="px-4 py-2 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Product</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-500">
                      <tr>
                        <th className="p-3 w-8">
                          <input
                            type="checkbox"
                            checked={
                              filteredProducts.length > 0 &&
                              selectedProdIds.length === filteredProducts.length
                            }
                            onChange={(e) =>
                              setSelectedProdIds(
                                e.target.checked ? filteredProducts.map((p) => p.id) : []
                              )
                            }
                          />
                        </th>
                        <th className="p-3">Part</th>
                        <th className="p-3">SKU</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Stock</th>
                        <th className="p-3">Visibility</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-zinc-50">
                          <td className="p-3">
                            <input
                              type="checkbox"
                              checked={selectedProdIds.includes(p.id)}
                              onChange={(e) =>
                                setSelectedProdIds((prev) =>
                                  e.target.checked
                                    ? [...prev, p.id]
                                    : prev.filter((id) => id !== p.id)
                                )
                              }
                            />
                          </td>
                          <td className="p-3 flex items-center gap-2.5 min-w-[220px]">
                            <img
                              src={
                                p.images[0] ||
                                'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png'
                              }
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover bg-zinc-100 shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-zinc-950 line-clamp-1">{p.name}</p>
                              <p className="text-xs text-zinc-500">{p.brand}</p>
                            </div>
                          </td>
                          <td className="p-3 font-mono text-xs text-zinc-600">{p.sku}</td>
                          <td className="p-3 text-zinc-600">{p.category_name}</td>
                          <td className="p-3 tabular-nums font-semibold">
                            {formatPrice(p.sale_price ?? p.price)}
                          </td>
                          <td className="p-3 tabular-nums">{p.stock_qty}</td>
                          <td className="p-3">
                            <span
                              className={`text-xs font-semibold ${
                                p.is_published ? 'text-emerald-700' : 'text-zinc-400'
                              }`}
                            >
                              {p.is_published ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td className="p-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openProductModal(p)}
                              title="Edit"
                              className="p-1.5 text-zinc-600 hover:text-zinc-950 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateProduct(p.id)}
                              title="Duplicate"
                              className="p-1.5 text-zinc-600 hover:text-zinc-950 cursor-pointer"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProd(p)}
                              title="Delete"
                              className="p-1.5 text-zinc-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CATEGORIES TAB */}
            {tab === 'categories' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCategory({
                        name: '',
                        slug: '',
                        description: '',
                        image: '/src/assets/images/cat_engine_parts_1796146237639.jpg',
                        sort_order: categories.length + 1,
                        is_visible: true,
                      })
                    }
                    className="px-4 py-2 rounded-lg bg-[#d92323] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Category
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((cat) => (
                    <div key={cat.id} className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
                      <img
                        src={
                          cat.image ||
                          'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png'
                        }
                        alt={cat.name}
                        className="w-full h-36 object-cover bg-zinc-100"
                      />
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-zinc-950">{cat.name}</h3>
                          <span className="text-xs text-zinc-500 tabular-nums">Order #{cat.sort_order}</span>
                        </div>
                        <p className="text-xs text-zinc-600 line-clamp-2">{cat.description}</p>
                        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
                          <span className="font-semibold text-zinc-700">
                            {cat.product_count ?? 0} parts · {cat.is_visible ? 'Visible' : 'Hidden'}
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCategory(cat)}
                              className="text-zinc-700 hover:text-zinc-950 font-semibold cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCategory(cat.id)}
                              className="text-red-600 hover:underline font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORDERS TAB */}
            {tab === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1">
                    <div className="relative flex-1 min-w-[200px] max-w-sm">
                      <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search order #, name, phone, city..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-zinc-300 text-sm"
                      />
                    </div>
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-white border border-zinc-300 text-xs font-semibold"
                    >
                      <option value="All">All Statuses</option>
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-4 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Export CSV
                  </button>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-500">
                      <tr>
                        <th className="p-3">Order #</th>
                        <th className="p-3">Customer</th>
                        <th className="p-3">City</th>
                        <th className="p-3">Payment</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Total</th>
                        <th className="p-3 text-right">Manage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-zinc-50">
                          <td className="p-3 font-mono font-semibold">{o.order_number}</td>
                          <td className="p-3">
                            <p className="font-semibold text-zinc-900">{o.customer_name}</p>
                            <p className="text-xs text-zinc-500 tabular-nums">{o.customer_phone}</p>
                          </td>
                          <td className="p-3 text-zinc-600">{o.city}</td>
                          <td className="p-3 text-xs">
                            <span className="font-semibold text-zinc-800">{o.payment_method}</span>
                            <span className="block text-zinc-500">{o.payment_status}</span>
                          </td>
                          <td className="p-3 font-semibold text-zinc-800">{o.status}</td>
                          <td className="p-3 text-right font-bold tabular-nums">
                            {formatPrice(o.total_amount)}
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(o)}
                              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-[#d92323] text-white text-xs font-semibold cursor-pointer"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CUSTOMERS TAB */}
            {tab === 'customers' && (
              <div className="space-y-4">
                <div className="relative max-w-sm">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={custSearch}
                    onChange={(e) => setCustSearch(e.target.value)}
                    placeholder="Search customers..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-zinc-300 text-sm"
                  />
                </div>
                <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-500">
                      <tr>
                        <th className="p-3">Customer</th>
                        <th className="p-3">Phone</th>
                        <th className="p-3">City &amp; Address</th>
                        <th className="p-3">Orders</th>
                        <th className="p-3 text-right">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredCustomers.map((c) => (
                        <tr key={c.phone}>
                          <td className="p-3 font-semibold text-zinc-950">{c.name}</td>
                          <td className="p-3 font-mono text-xs">{c.phone}</td>
                          <td className="p-3 text-xs text-zinc-600">
                            {c.city} — {c.address}
                          </td>
                          <td className="p-3 tabular-nums font-semibold">{c.orderCount}</td>
                          <td className="p-3 text-right font-bold tabular-nums">
                            {formatPrice(c.totalSpent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CMS TAB */}
            {tab === 'cms' && cmsData && (
              <AdminCmsPanel
                banners={cmsData.banners}
                testimonials={cmsData.testimonials}
                faqs={cmsData.faqs}
                inquiries={cmsData.inquiries}
                subscribers={cmsData.subscribers}
                onRefresh={async () => {
                  await loadAllAdminData();
                  await refreshBootstrap();
                }}
                uploadImageFile={uploadImageFile}
              />
            )}

            {/* SETTINGS TAB */}
            {tab === 'settings' && cmsData && (
              <AdminSettingsPanel
                initialSettings={cmsData.settings}
                onSaved={async () => {
                  await loadAllAdminData();
                  await refreshBootstrap();
                }}
                uploadImageFile={uploadImageFile}
              />
            )}
          </>
        )}
      </div>

      {/* Product Editor Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h2 className="text-lg font-bold text-zinc-950">
                {editingProduct.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setEditingProduct(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveProduct} className="space-y-4 text-sm">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.sku || ''}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, sku: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={editingProduct.category_id || 1}
                    onChange={(e) =>
                      setEditingProduct((p) => ({ ...p, category_id: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Vehicle Brand</label>
                  <input
                    type="text"
                    value={editingProduct.brand || ''}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, brand: e.target.value }))}
                    placeholder="Changan, FAW, MG, KIA..."
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingProduct.price ?? 0}
                    onChange={(e) =>
                      setEditingProduct((p) => ({ ...p, price: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Sale Price (optional)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.sale_price ?? ''}
                    onChange={(e) =>
                      setEditingProduct((p) => ({
                        ...p,
                        sale_price: e.target.value === '' ? null : Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingProduct.stock_qty ?? 0}
                    onChange={(e) =>
                      setEditingProduct((p) => ({ ...p, stock_qty: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Badge</label>
                  <select
                    value={editingProduct.badge || ''}
                    onChange={(e) =>
                      setEditingProduct((p) => ({ ...p, badge: e.target.value as Product['badge'] }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                  >
                    <option value="">None</option>
                    <option value="New">New</option>
                    <option value="Sale">Sale</option>
                    <option value="Best Seller">Best Seller</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Short Description</label>
                <input
                  type="text"
                  value={editingProduct.short_description || ''}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, short_description: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) =>
                    setEditingProduct((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Fitment / Sizes (comma-separated)</label>
                  <input
                    type="text"
                    value={prodFormMeta.sizes}
                    onChange={(e) => setProdFormMeta((m) => ({ ...m, sizes: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Finish / Grades (comma-separated)</label>
                  <input
                    type="text"
                    value={prodFormMeta.colors}
                    onChange={(e) => setProdFormMeta((m) => ({ ...m, colors: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
                  />
                </div>
              </div>

              {/* Multi-image manager with Upload & Reorder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">Product Images (Reorder or Upload)</label>
                  <label className="px-3 py-1.5 rounded-lg bg-zinc-100 border border-zinc-300 text-xs font-semibold cursor-pointer flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await uploadImageFile(file);
                          if (url) {
                            setEditingProduct((p) => ({
                              ...p,
                              images: [...(p?.images || []), url],
                            }));
                          }
                        }
                      }}
                    />
                  </label>
                </div>
                <div className="space-y-1.5">
                  {(editingProduct.images || []).map((img, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <img src={img} alt="" className="w-10 h-10 rounded object-cover bg-zinc-100 shrink-0" />
                      <input
                        type="text"
                        value={img}
                        onChange={(e) => {
                          const imgs = [...(editingProduct.images || [])];
                          imgs[idx] = e.target.value;
                          setEditingProduct((p) => ({ ...p, images: imgs }));
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded border border-zinc-300 text-xs"
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const imgs = [...(editingProduct.images || [])];
                          [imgs[idx - 1], imgs[idx]] = [imgs[idx], imgs[idx - 1]];
                          setEditingProduct((p) => ({ ...p, images: imgs }));
                        }}
                        className="p-1 text-zinc-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (editingProduct.images || []).length - 1}
                        onClick={() => {
                          const imgs = [...(editingProduct.images || [])];
                          [imgs[idx + 1], imgs[idx]] = [imgs[idx], imgs[idx + 1]];
                          setEditingProduct((p) => ({ ...p, images: imgs }));
                        }}
                        className="p-1 text-zinc-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const imgs = (editingProduct.images || []).filter((_, i) => i !== idx);
                          setEditingProduct((p) => ({ ...p, images: imgs }));
                        }}
                        className="p-1 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct((p) => ({
                        ...p,
                        images: [...(p?.images || []), ''],
                      }))
                    }
                    className="text-xs font-semibold text-[#d92323] cursor-pointer"
                  >
                    + Add Image URL Slot
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold">
                {[
                  { key: 'is_published', label: 'Published' },
                  { key: 'is_featured', label: 'Featured' },
                  { key: 'is_new_arrival', label: 'New Arrival' },
                  { key: 'is_best_seller', label: 'Best Seller' },
                ].map((flag) => (
                  <label key={flag.key} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct[flag.key as keyof Product])}
                      onChange={(e) =>
                        setEditingProduct((p) => ({ ...p, [flag.key]: e.target.checked }))
                      }
                    />
                    <span>{flag.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-lg border border-zinc-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#d92323] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Confirm Modal */}
      {confirmDeleteProd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-zinc-950">Delete Product?</h3>
            <p className="text-xs text-zinc-600">
              Are you sure you want to permanently delete <strong>{confirmDeleteProd.name}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteProd(null)}
                className="px-4 py-2 rounded-lg border border-zinc-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteProduct(confirmDeleteProd.id)}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Editor Modal */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={saveCategory} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
              <h3 className="text-base font-bold">{editingCategory.id ? 'Edit Category' : 'Add Category'}</h3>
              <button type="button" onClick={() => setEditingCategory(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editingCategory.name || ''}
              onChange={(e) => setEditingCategory((c) => ({ ...c, name: e.target.value }))}
              placeholder="Category Name *"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <textarea
              rows={2}
              value={editingCategory.description || ''}
              onChange={(e) => setEditingCategory((c) => ({ ...c, description: e.target.value }))}
              placeholder="Short description"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={editingCategory.image || ''}
                onChange={(e) => setEditingCategory((c) => ({ ...c, image: e.target.value }))}
                placeholder="Image URL"
                className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 text-xs"
              />
              <label className="px-3 py-2 rounded-lg bg-zinc-100 border border-zinc-300 text-xs font-semibold cursor-pointer">
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await uploadImageFile(file);
                      if (url) setEditingCategory((c) => ({ ...c, image: url }));
                    }
                  }}
                />
              </label>
            </div>
            <div className="flex items-center justify-between">
              <input
                type="number"
                value={editingCategory.sort_order ?? 1}
                onChange={(e) => setEditingCategory((c) => ({ ...c, sort_order: Number(e.target.value) }))}
                className="w-24 px-3 py-2 rounded-lg border border-zinc-300 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={editingCategory.is_visible !== false}
                  onChange={(e) => setEditingCategory((c) => ({ ...c, is_visible: e.target.checked }))}
                />
                Visible on Store
              </label>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#d92323] text-white text-xs font-semibold cursor-pointer">
              Save Category
            </button>
          </form>
        </div>
      )}

      {/* Order Details & Invoice Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <div>
                <h3 className="text-lg font-bold font-mono text-zinc-950">{selectedOrder.order_number}</h3>
                <p className="text-xs text-zinc-500">
                  {selectedOrder.payment_method} · Created {selectedOrder.created_at}
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg border border-zinc-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Invoice
                </button>
                <button type="button" onClick={() => setSelectedOrder(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1">
                <p className="font-bold text-zinc-950">Customer</p>
                <p>{selectedOrder.customer_name}</p>
                <p className="font-mono">{selectedOrder.customer_phone}</p>
                <p>{selectedOrder.address}, {selectedOrder.city} {selectedOrder.province}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2 no-print">
                <div>
                  <label className="block font-bold mb-1">Order Status</label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, { status: e.target.value as OrderStatus })
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-zinc-300 bg-white"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">COD Payment Status</label>
                  <select
                    value={selectedOrder.payment_status}
                    onChange={(e) =>
                      updateOrder(selectedOrder.id, { payment_status: e.target.value as PaymentStatus })
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-zinc-300 bg-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Collected">Collected</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border border-zinc-200 rounded-xl divide-y divide-zinc-100 text-xs sm:text-sm">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="p-3 flex justify-between">
                  <span>
                    {item.name} ({item.size}) × {item.quantity}
                  </span>
                  <span className="font-bold tabular-nums">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="p-3 bg-zinc-50 flex justify-between font-bold">
                <span>Total (COD)</span>
                <span className="text-[#d92323] tabular-nums">{formatPrice(selectedOrder.total_amount)}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs no-print">
              <div>
                <label className="block font-bold mb-1">Customer Tracking Note</label>
                <input
                  type="text"
                  value={selectedOrder.tracking_note}
                  onChange={(e) =>
                    setSelectedOrder((o) => (o ? { ...o, tracking_note: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Internal Admin Notes</label>
                <textarea
                  rows={2}
                  value={selectedOrder.internal_notes}
                  onChange={(e) =>
                    setSelectedOrder((o) => (o ? { ...o, internal_notes: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateOrder(selectedOrder.id, {
                      tracking_note: selectedOrder.tracking_note,
                      internal_notes: selectedOrder.internal_notes,
                    })
                  }
                  className="px-4 py-2 rounded-lg bg-[#d92323] text-white font-semibold cursor-pointer"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
