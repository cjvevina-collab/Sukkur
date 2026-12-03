import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Minus,
  Package,
  Plus,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { createFallbackOrder, fetchApiJson, getFallbackOrders } from '../data/demoData';
import type { Order, OrderStatus } from '../types';

export function CartPage() {
  const {
    cart,
    cartSubtotal,
    shippingFee,
    cartTotal,
    settings,
    updateCartQty,
    removeFromCart,
    formatPrice,
  } = useStore();

  if (cart.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0a0a0b] min-h-[65vh]">
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
            Your Shopping Cart is Empty
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Browse our genuine body, engine, suspension, and filter catalog to add parts.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#0a0a0b] min-h-[70vh] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white mb-8">
          Shopping Cart
        </h1>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 p-4 rounded-xl bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover bg-zinc-100 dark:bg-zinc-900 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.slug}`}
                      className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white hover:text-[#d92323] line-clamp-2 sm:line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                      SKU: {item.sku} · {item.size}
                    </p>
                    <p className="text-sm font-bold text-zinc-900 dark:text-zinc-200 mt-1 tabular-nums">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center border border-zinc-300 dark:border-zinc-700 rounded-lg">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.size, item.color, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold tabular-nums text-zinc-900 dark:text-white">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.size, item.color, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-zinc-950 dark:text-white tabular-nums sm:w-24 text-right">
                      {formatPrice(item.price * item.quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.size, item.color)}
                      aria-label="Remove item"
                      className="text-zinc-400 hover:text-red-500 cursor-pointer p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#d92323]"
            >
              ← Continue Shopping
            </Link>
          </div>

          <aside className="lg:col-span-4 bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">Order Summary</h2>
            <div className="space-y-2.5 text-sm border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Subtotal</span>
                <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Shipping (COD)</span>
                <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">
                  {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                </span>
              </div>
              {cartSubtotal < settings.freeShippingThreshold && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Free nationwide COD shipping on orders above {formatPrice(settings.freeShippingThreshold)}.
                </p>
              )}
            </div>
            <div className="flex justify-between text-base font-bold text-zinc-950 dark:text-white">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(cartTotal)}</span>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#d92323] shrink-0" />
              <span>Payment Method: Cash on Delivery Only</span>
            </div>
            <Link
              to="/checkout"
              className="w-full py-3 px-4 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const { cart, cartSubtotal, shippingFee, cartTotal, clearCart, formatPrice, showToast } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    address: '',
    city: '',
    province: 'Sindh',
    postal_code: '',
    country: 'Pakistan',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0a0a0b] min-h-[65vh]">
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
            Nothing in Cart to Checkout
          </h1>
          <Link
            to="/shop"
            className="inline-block px-5 py-2.5 rounded-lg bg-[#d92323] text-white text-sm font-semibold"
          >
            Browse Spare Parts
          </Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        items: cart.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
      };
      const data = await fetchApiJson<{ order?: Order; error?: string; __httpError?: boolean }>(
        '/api/orders',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      if (data === null) {
        const localOrder = createFallbackOrder(payload);
        clearCart();
        showToast(`Order ${localOrder.order_number} confirmed!`);
        navigate(`/order-confirmation/${localOrder.order_number}`);
      } else if (!data.__httpError && data.order?.order_number) {
        clearCart();
        showToast(`Order ${data.order.order_number} confirmed!`);
        navigate(`/order-confirmation/${data.order.order_number}`);
      } else {
        showToast(data.error || 'Could not place order.', 'error');
      }
    } catch {
      showToast('Network error submitting order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#0a0a0b] min-h-[75vh] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-8">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white">
            Checkout — Cash on Delivery
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Pay in cash directly to the courier when your spare parts arrive.
          </p>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-7 space-y-5">
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white border-b border-zinc-200 dark:border-zinc-800 pb-3">
              Delivery Information
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                  placeholder="e.g. Ashfaque Ahmed"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={form.customer_phone}
                  onChange={(e) => setForm((f) => ({ ...f, customer_phone: e.target.value }))}
                  placeholder="03XX-XXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                Email Address (optional)
              </label>
              <input
                type="email"
                value={form.customer_email}
                onChange={(e) => setForm((f) => ({ ...f, customer_email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                Complete Address *
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="House / Shop #, Street, Area / Landmark"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
              />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="Sukkur"
                  className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                  Province
                </label>
                <select
                  value={form.province}
                  onChange={(e) => setForm((f) => ({ ...f, province: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#d92323]"
                >
                  <option value="Sindh">Sindh</option>
                  <option value="Punjab">Punjab</option>
                  <option value="KPK">KPK</option>
                  <option value="Balochistan">Balochistan</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Gilgit-Baltistan">Gilgit-Baltistan</option>
                  <option value="Azad Kashmir">Azad Kashmir</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={form.postal_code}
                  onChange={(e) => setForm((f) => ({ ...f, postal_code: e.target.value }))}
                  placeholder="65200"
                  className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={form.country}
                  onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-300 mb-1.5">
                Vehicle Model / Delivery Notes (optional)
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Specify vehicle year or call instructions for courier..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
              />
            </div>

            {/* Strictly Cash on Delivery Only */}
            <div className="p-4 rounded-xl bg-[#f8f9fa] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 flex items-center gap-3">
              <Truck className="w-5 h-5 text-[#d92323] shrink-0" />
              <div>
                <p className="text-sm font-bold text-zinc-950 dark:text-white">Cash on Delivery (COD)</p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  No advance payment or card required. Pay cash upon parcel delivery.
                </p>
              </div>
            </div>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-5 bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">Order Summary</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-zinc-900 dark:text-white truncate">{item.name}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Qty: {item.quantity} · {item.size}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-zinc-950 dark:text-white tabular-nums shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Subtotal</span>
                <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>COD Shipping Fee</span>
                <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">
                  {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-zinc-950 dark:text-white pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <span>Payable on Delivery</span>
                <span className="text-[#d92323] tabular-nums">{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? 'Confirming Order...' : 'Place Order (Cash on Delivery)'}
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
}

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { formatPrice } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    fetchApiJson<{ order?: Order; __httpError?: boolean }>(
      `/api/orders/confirmation/${encodeURIComponent(orderNumber)}`
    )
      .then((data) => {
        if (data && !data.__httpError && data.order) {
          setOrder(data.order);
        } else {
          const found = getFallbackOrders().find(
            (o) => o.order_number.toLowerCase() === orderNumber.toLowerCase()
          );
          setOrder(found || null);
        }
      })
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#0a0a0b] min-h-[60vh]">
        <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Loading confirmation...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white dark:bg-[#0a0a0b] min-h-[60vh]">
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">Order Not Found</h1>
          <Link to="/track-order" className="text-sm font-semibold text-[#d92323] underline">
            Go to Order Tracking
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#0a0a0b] min-h-[70vh] transition-colors">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Order Placed Successfully
                </p>
                <h1 className="text-2xl font-bold text-zinc-950 dark:text-white font-mono tabular-nums">
                  {order.order_number}
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Payment Method: {order.payment_method} ({order.payment_status})
                </p>
              </div>
            </div>

            <div className="flex gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Receipt</span>
              </button>
              <Link
                to={`/track-order?orderNumber=${encodeURIComponent(order.order_number)}&phone=${encodeURIComponent(order.customer_phone)}`}
                className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-[#d92323] text-white text-xs font-semibold hover:bg-[#d92323] dark:hover:bg-[#b91c1c] transition-colors"
              >
                Track Status
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-[#f8f9fa] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Delivery To</p>
              <p className="font-bold text-zinc-950 dark:text-white">{order.customer_name}</p>
              <p className="text-zinc-600 dark:text-zinc-300 tabular-nums">{order.customer_phone}</p>
              <p className="text-zinc-600 dark:text-zinc-400">
                {order.address}, {order.city} {order.province}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#f8f9fa] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Order Status</p>
              <p className="font-bold text-[#d92323]">{order.status}</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{order.tracking_note}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Items Ordered</h2>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-3.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-zinc-900 dark:text-white">{item.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Qty: {item.quantity} · {item.size} · {item.sku}
                    </p>
                  </div>
                  <span className="font-bold text-zinc-950 dark:text-white tabular-nums">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Shipping (COD)</span>
              <span className="tabular-nums">
                {order.shipping_fee === 0 ? 'Free' : formatPrice(order.shipping_fee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-zinc-950 dark:text-white pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <span>Total Cash Payable on Delivery</span>
              <span className="text-[#d92323] tabular-nums">{formatPrice(order.total_amount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const ORDER_STAGES: OrderStatus[] = [
  'Order Received',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const { formatPrice } = useStore();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLookup = async (ord: string, ph: string) => {
    setError('');
    setLoading(true);
    try {
      const data = await fetchApiJson<{ order?: Order; error?: string; __httpError?: boolean }>(
        `/api/orders/track?orderNumber=${encodeURIComponent(ord)}&phone=${encodeURIComponent(ph)}`
      );
      if (data === null) {
        const cleanPhone = ph.replace(/\D/g, '');
        const found = getFallbackOrders().find((o) => {
          const orderPhone = o.customer_phone.replace(/\D/g, '');
          const phoneMatches =
            cleanPhone.length >= 4 &&
            (orderPhone === cleanPhone || orderPhone.endsWith(cleanPhone));
          return o.order_number.toLowerCase() === ord.trim().toLowerCase() && phoneMatches;
        });
        if (!found) {
          setOrder(null);
          setError('Order not found. Check your Order Number and phone number.');
        } else {
          setOrder(found);
        }
      } else if (data.__httpError || !data.order) {
        setOrder(null);
        setError(data.error || 'Could not locate order.');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Network error looking up order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qOrd = searchParams.get('orderNumber');
    const qPh = searchParams.get('phone');
    if (qOrd && qPh) {
      performLookup(qOrd, qPh);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, phone);
  };

  const activeStageIndex = order ? ORDER_STAGES.indexOf(order.status) : -1;

  return (
    <div className="bg-white dark:bg-[#0a0a0b] min-h-[70vh] transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <Package className="w-10 h-10 text-[#d92323] mx-auto" />
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white">
            Track Your Order
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Enter your Order Number (e.g. <span className="font-mono font-semibold">SMP-2026-1002</span>) and phone number for real-time dispatch status.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 grid sm:grid-cols-12 gap-3"
        >
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order Number (e.g. SMP-2026-1002)"
            className="sm:col-span-5 px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white font-mono placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number or Last 4 Digits"
            className="sm:col-span-4 px-3.5 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-3 py-2.5 px-4 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {loading ? 'Checking...' : 'Track Order'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200 flex items-center gap-2">
            <XCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {order && (
          <div className="bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Order Reference</p>
                <h2 className="text-xl font-bold font-mono text-zinc-950 dark:text-white">
                  {order.order_number}
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  {order.customer_name} · <MapPin className="w-3 h-3 inline" /> {order.city}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span
                  className={`inline-block px-3 py-1 rounded-md text-xs font-bold ${
                    order.status === 'Cancelled'
                      ? 'bg-red-100 text-red-800'
                      : order.status === 'Delivered'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-zinc-900 dark:bg-[#d92323] text-white'
                  }`}
                >
                  {order.status}
                </span>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
                  COD Total:{' '}
                  <strong className="text-zinc-950 dark:text-white">
                    {formatPrice(order.total_amount)}
                  </strong>
                </p>
              </div>
            </div>

            {order.status !== 'Cancelled' ? (
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                {ORDER_STAGES.map((stage, idx) => {
                  const completed = idx <= activeStageIndex;
                  return (
                    <div
                      key={stage}
                      className={`p-3 rounded-xl border text-center ${
                        completed
                          ? 'bg-red-50 dark:bg-red-950/40 border-[#d92323] text-[#b91c1c] dark:text-[#ff6b6b]'
                          : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      <p className="text-[11px] font-bold tabular-nums">0{idx + 1}</p>
                      <p className="text-xs font-semibold mt-0.5 leading-tight">{stage}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200">
                This order has been cancelled. Contact 0334-9310999 for assistance.
              </div>
            )}

            {order.tracking_note && (
              <div className="p-4 rounded-xl bg-[#f8f9fa] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-700 dark:text-zinc-300">
                <strong className="text-zinc-950 dark:text-white">Latest Update:</strong>{' '}
                {order.tracking_note}
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Order Contents</h3>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                {order.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between text-sm text-zinc-900 dark:text-zinc-100">
                    <span>
                      {item.name} <span className="text-zinc-500 dark:text-zinc-400">× {item.quantity}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
