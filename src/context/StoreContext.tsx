import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  Banner,
  CartItem,
  Category,
  FaqItem,
  Product,
  SiteSettings,
  Testimonial,
} from '../types';
import {
  DEMO_BANNERS,
  DEMO_CATEGORIES,
  DEMO_FAQS,
  DEMO_SETTINGS,
  DEMO_TESTIMONIALS,
  fetchApiJson,
} from '../data/demoData';

interface AdminAuthInfo {
  authenticated: boolean;
  isDefaultActive: boolean;
  envManaged: boolean;
  hasCustomPassword: boolean;
}

interface StoreContextValue {
  settings: SiteSettings;
  categories: Category[];
  banners: Banner[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  loadingBootstrap: boolean;
  refreshBootstrap: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  shippingFee: number;
  cartTotal: number;
  addToCart: (product: Product, qty?: number, size?: string, color?: string, openDrawer?: boolean) => void;
  updateCartQty: (productId: number, size: string, color: string, qty: number) => void;
  removeFromCart: (productId: number, size: string, color: string) => void;
  clearCart: () => void;

  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  recentlyViewed: Product[];
  addRecentlyViewed: (product: Product) => void;

  toast: { message: string; type: 'success' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
  formatPrice: (amount: number) => string;

  theme: 'light' | 'dark';
  toggleTheme: () => void;

  adminToken: string | null;
  adminAuthInfo: AdminAuthInfo;
  refreshAdminAuth: () => Promise<void>;
  setAdminSession: (token: string | null, info?: Partial<AdminAuthInfo>) => void;
  adminFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'smp_cart_v1';
const WISHLIST_STORAGE_KEY = 'smp_wishlist_v1';
const RECENT_STORAGE_KEY = 'smp_recent_v1';
const THEME_STORAGE_KEY = 'smp_theme_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [settings, setSettings] = useState<SiteSettings>(DEMO_SETTINGS);
  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [banners, setBanners] = useState<Banner[]>(DEMO_BANNERS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEMO_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEMO_FAQS);
  const [loadingBootstrap, setLoadingBootstrap] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Product[]) : [];
    } catch {
      return [];
    }
  });

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Admin auth held strictly in React memory + HttpOnly server cookie
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminAuthInfo, setAdminAuthInfo] = useState<AdminAuthInfo>({
    authenticated: false,
    isDefaultActive: true,
    envManaged: false,
    hasCustomPassword: false,
  });

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await fetchApiJson<{
        settings?: SiteSettings;
        categories?: Category[];
        banners?: Banner[];
        testimonials?: Testimonial[];
        faqs?: FaqItem[];
        __httpError?: boolean;
      }>('/api/bootstrap');
      if (data && !data.__httpError) {
        if (data.settings) setSettings(data.settings);
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
        if (Array.isArray(data.banners) && data.banners.length > 0) {
          setBanners(data.banners);
        }
        if (Array.isArray(data.testimonials) && data.testimonials.length > 0) {
          setTestimonials(data.testimonials);
        }
        if (Array.isArray(data.faqs) && data.faqs.length > 0) {
          setFaqs(data.faqs);
        }
      }
    } catch {
      // keep client-side demo data active
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  const refreshAdminAuth = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers['Authorization'] = `Bearer ${adminToken}`;
      const res = await fetch('/api/admin/auth/status', { headers, credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setAdminAuthInfo({
          authenticated: Boolean(data.authenticated),
          isDefaultActive: Boolean(data.isDefaultActive),
          envManaged: Boolean(data.envManaged),
          hasCustomPassword: Boolean(data.hasCustomPassword),
        });
      }
    } catch {
      // ignore
    }
  }, [adminToken]);

  useEffect(() => {
    refreshBootstrap();
    refreshAdminAuth();
  }, [refreshBootstrap, refreshAdminAuth]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewed));
    } catch {
      // ignore
    }
  }, [recentlyViewed]);

  const addToCart = useCallback(
    (product: Product, qty = 1, size = '', color = '', openDrawer = true) => {
      if (product.stock_qty <= 0) {
        showToast('This part is currently out of stock.', 'error');
        return;
      }
      const chosenSize = size || product.sizes[0] || 'Standard Fit';
      const chosenColor = color || product.colors[0] || 'OEM Standard';
      const unitPrice =
        product.sale_price !== null && product.sale_price < product.price
          ? product.sale_price
          : product.price;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.size === chosenSize &&
            item.color === chosenColor
        );
        if (idx >= 0) {
          const updated = [...prev];
          const newQty = Math.min(product.stock_qty, updated[idx].quantity + qty);
          updated[idx] = { ...updated[idx], quantity: newQty, maxStock: product.stock_qty, price: unitPrice };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            sku: product.sku,
            image:
              product.images[0] ||
              'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png',
            price: unitPrice,
            quantity: Math.min(qty, product.stock_qty),
            size: chosenSize,
            color: chosenColor,
            maxStock: product.stock_qty,
          },
        ];
      });
      showToast(`Added "${product.name}" to cart.`);
      if (openDrawer) setCartDrawerOpen(true);
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: number, size: string, color: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.size === size && i.color === color))
      );
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size && i.color === color
          ? { ...i, quantity: Math.min(qty, i.maxStock || 99) }
          : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: number, size: string, color: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.size === size && i.color === color))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from saved items.' : 'Saved to wishlist.');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const addRecentlyViewed = useCallback((product: Product) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      return [product, ...filtered].slice(0, 6);
    });
  }, []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee =
    cart.length === 0
      ? 0
      : cartSubtotal >= settings.freeShippingThreshold
      ? 0
      : settings.flatShippingFee;
  const cartTotal = cartSubtotal + shippingFee;

  const formatPrice = useCallback(
    (amount: number) => {
      const curr = settings.currency || 'PKR';
      return `${curr} ${Number(amount || 0).toLocaleString('en-PK')}`;
    },
    [settings.currency]
  );

  const setAdminSession = useCallback((token: string | null, info?: Partial<AdminAuthInfo>) => {
    setAdminToken(token);
    setAdminAuthInfo((prev) => ({
      ...prev,
      authenticated: Boolean(token),
      ...info,
    }));
  }, []);

  const adminFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      headers.set('X-Requested-With', 'XMLHttpRequest');
      if (adminToken) {
        headers.set('Authorization', `Bearer ${adminToken}`);
      }
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, {
        ...options,
        headers,
        credentials: 'include',
      });
    },
    [adminToken]
  );

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        banners,
        testimonials,
        faqs,
        loadingBootstrap,
        refreshBootstrap,
        cart,
        cartCount,
        cartSubtotal,
        shippingFee,
        cartTotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartDrawerOpen,
        setCartDrawerOpen,
        quickViewProduct,
        setQuickViewProduct,
        searchOpen,
        setSearchOpen,
        wishlist,
        toggleWishlist,
        recentlyViewed,
        addRecentlyViewed,
        toast,
        showToast,
        formatPrice,
        theme,
        toggleTheme,
        adminToken,
        adminAuthInfo,
        refreshAdminAuth,
        setAdminSession,
        adminFetch,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
