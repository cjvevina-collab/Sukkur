import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { fetchApiJson, getFallbackProductBySlug } from '../data/demoData';
import type { Product, ProductReview } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    addToCart,
    wishlist,
    toggleWishlist,
    recentlyViewed,
    addRecentlyViewed,
    formatPrice,
    showToast,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<'specs' | 'delivery' | 'returns'>('specs');

  const [reviewForm, setReviewForm] = useState({
    author_name: '',
    city: '',
    rating: 5,
    comment: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setNotFound(false);

    fetchApiJson<{
      product?: Product;
      reviews?: ProductReview[];
      related?: Product[];
      __httpError?: boolean;
    }>(`/api/products/${encodeURIComponent(slug)}`)
      .then((data) => {
        if (!active) return;
        const resolved =
          data && !data.__httpError && data.product
            ? {
                product: data.product,
                reviews: data.reviews || [],
                related: data.related || [],
              }
            : getFallbackProductBySlug(slug);

        if (!resolved) {
          setNotFound(true);
          return;
        }
        const p = resolved.product;
        setProduct(p);
        setReviews(resolved.reviews);
        setRelated(resolved.related);
        setActiveImageIdx(0);
        setSelectedSize(p.sizes[0] || 'Standard Fit');
        setSelectedColor(p.colors[0] || 'OEM Standard');
        setQty(1);
        addRecentlyViewed(p);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, addRecentlyViewed]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share && product) {
      try {
        await navigator.share({ title: product.name, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Product link copied to clipboard.');
    } catch {
      showToast('Copy this link from your browser address bar.', 'error');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const data = await fetchApiJson<{
        review?: ProductReview;
        error?: string;
        __httpError?: boolean;
      }>(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewForm),
      });

      if (data === null) {
        const localReview: ProductReview = {
          id: Date.now(),
          product_id: product.id,
          author_name: reviewForm.author_name,
          city: reviewForm.city,
          rating: reviewForm.rating,
          comment: reviewForm.comment,
          is_approved: true,
          created_at: new Date().toISOString(),
        };
        setReviews((prev) => [localReview, ...prev]);
        setReviewForm({ author_name: '', city: '', rating: 5, comment: '' });
        showToast('Thank you! Your review has been posted.');
      } else if (!data.__httpError && data.review) {
        setReviews((prev) => [data.review!, ...prev]);
        setReviewForm({ author_name: '', city: '', rating: 5, comment: '' });
        showToast('Thank you! Your review has been posted.');
      } else {
        showToast(data.error || 'Unable to submit review.', 'error');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#0a0a0b] min-h-[70vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 aspect-[4/3] bg-zinc-100 dark:bg-zinc-900 rounded-2xl animate-pulse" />
            <div className="lg:col-span-5 space-y-4">
              <div className="h-8 bg-zinc-100 dark:bg-zinc-900 rounded w-3/4 animate-pulse" />
              <div className="h-6 bg-zinc-100 dark:bg-zinc-900 rounded w-1/3 animate-pulse" />
              <div className="h-32 bg-zinc-100 dark:bg-zinc-900 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="bg-white dark:bg-[#0a0a0b] min-h-[60vh]">
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
            Part Not Found
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            The spare part you requested may have been moved or unpublished.
          </p>
          <Link
            to="/shop"
            className="inline-block px-5 py-2.5 rounded-lg bg-[#d92323] text-white text-sm font-semibold"
          >
            Browse All Spare Parts
          </Link>
        </div>
      </div>
    );
  }

  const images =
    product.images.length > 0
      ? product.images
      : ['https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png'];
  const hasSale = product.sale_price !== null && product.sale_price < product.price;
  const effectivePrice = hasSale ? (product.sale_price as number) : product.price;
  const isSaved = wishlist.includes(product.id);
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const filteredRecent = recentlyViewed.filter((r) => r.id !== product.id).slice(0, 4);

  return (
    <div className="bg-white dark:bg-[#0a0a0b] pb-20 lg:pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Breadcrumb */}
        <nav className="text-xs text-zinc-500 dark:text-zinc-400 mb-6 flex items-center gap-1.5 flex-wrap">
          <Link to="/" className="hover:text-zinc-900 dark:hover:text-white">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-zinc-900 dark:hover:text-white">
            Shop
          </Link>
          {product.category_slug && (
            <>
              <span>/</span>
              <Link
                to={`/category/${product.category_slug}`}
                className="hover:text-zinc-900 dark:hover:text-white"
              >
                {product.category_name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-zinc-900 dark:text-white font-medium">{product.name}</span>
        </nav>

        {/* Main Split: Gallery Left + Contiguous Purchase Module Right */}
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-6">
            <div className="relative aspect-[4/3] bg-zinc-100 dark:bg-[#131316] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 group">
              <img
                src={images[activeImageIdx] || images[0]}
                alt={product.name}
                className="w-full h-full object-cover cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.02]"
                onClick={() => setZoomOpen(true)}
                referrerPolicy="no-referrer"
              />
              {images.length > 1 && (
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => setActiveImageIdx((i) => (i - 1 + images.length) % images.length)}
                    className="w-8 h-8 rounded-lg bg-white/95 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-800 dark:text-zinc-200 hover:text-[#d92323] shadow-sm cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                    className="w-8 h-8 rounded-lg bg-white/95 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-800 dark:text-zinc-200 hover:text-[#d92323] shadow-sm cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom image"
                className="absolute bottom-3 right-3 w-9 h-9 rounded-lg bg-white/95 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white shadow-sm cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              {product.badge && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-zinc-900 text-white text-xs font-semibold">
                  {product.badge}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImageIdx === i
                        ? 'border-[#d92323]'
                        : 'border-zinc-200 dark:border-zinc-800 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Module */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5 border-b border-zinc-200 dark:border-zinc-800 pb-5">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {product.brand || 'Genuine OEM'} · SKU:{' '}
                  <span className="font-mono">{product.sku}</span>
                </span>
                <span
                  className={`font-semibold ${
                    product.stock_qty <= 0
                      ? 'text-red-500'
                      : product.stock_status === 'Low Stock'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {product.stock_status} ({product.stock_qty} units)
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white leading-tight">
                {product.name}
              </h1>

              {avgRating && (
                <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <div className="flex items-center text-amber-500">
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                  <span className="font-bold text-zinc-900 dark:text-white tabular-nums">
                    {avgRating}
                  </span>
                  <span>({reviews.length} customer reviews)</span>
                </div>
              )}

              <div className="flex items-baseline gap-2.5 flex-wrap pt-1 tabular-nums">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#d92323]">
                  {formatPrice(effectivePrice)}
                </span>
                {hasSale && (
                  <>
                    <span className="text-base text-zinc-400 line-through">
                      {formatPrice(product.price)}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/60 text-[#d92323] text-xs font-bold">
                      Save {formatPrice(product.price - effectivePrice)}
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1">
                {product.short_description}
              </p>
            </div>

            {/* Fitment / Model Variant Selector */}
            {product.sizes.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-2">
                  Vehicle Fitment / Variant
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        selectedSize === s
                          ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white'
                          : 'bg-white dark:bg-[#131316] text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-white'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Finish / Grade Selector */}
            {product.colors.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-2">
                  Specification / Finish
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        selectedColor === c
                          ? 'bg-[#d92323] text-white border-[#d92323]'
                          : 'bg-white dark:bg-[#131316] text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-white'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Primary CTAs */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-zinc-300 dark:border-zinc-700 rounded-lg h-11 bg-white dark:bg-[#131316]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-10 h-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold tabular-nums text-zinc-950 dark:text-white">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock_qty), q + 1))}
                    className="w-10 h-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock_qty <= 0}
                  onClick={() => addToCart(product, qty, selectedSize, selectedColor, true)}
                  className="flex-1 h-11 px-5 rounded-lg bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 disabled:bg-zinc-200 dark:disabled:bg-zinc-900 disabled:text-zinc-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{product.stock_qty <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Save to wishlist"
                  className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-[#d92323] text-[#d92323] bg-red-50 dark:bg-red-950/40'
                      : 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={product.stock_qty <= 0}
                  onClick={() => {
                    addToCart(product, qty, selectedSize, selectedColor, false);
                    navigate('/checkout');
                  }}
                  className="flex-1 h-11 px-5 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Buy Now — Cash on Delivery
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="w-11 h-11 rounded-lg border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Trust Highlights */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-zinc-600 dark:text-zinc-400">
              <div className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 flex flex-col items-center text-center gap-1">
                <Truck className="w-4 h-4 text-[#d92323]" />
                <span className="font-semibold text-zinc-900 dark:text-white">COD Delivery</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 flex flex-col items-center text-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#d92323]" />
                <span className="font-semibold text-zinc-900 dark:text-white">OEM Tested</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 flex flex-col items-center text-center gap-1">
                <RotateCcw className="w-4 h-4 text-[#d92323]" />
                <span className="font-semibold text-zinc-900 dark:text-white">7-Day Exchange</span>
              </div>
            </div>

            {/* Accordions */}
            <div className="border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'specs' ? 'delivery' : 'specs')}
                  className="w-full py-3.5 flex items-center justify-between text-sm font-bold text-zinc-900 dark:text-white cursor-pointer"
                >
                  <span>Part Details &amp; Compatibility</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === 'specs' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'specs' && (
                  <p className="pb-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {product.description}
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion('delivery')}
                  className="w-full py-3.5 flex items-center justify-between text-sm font-bold text-zinc-900 dark:text-white cursor-pointer"
                >
                  <span>Cash on Delivery &amp; Dispatch</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === 'delivery' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'delivery' && (
                  <p className="pb-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Dispatched same day from Sukkur before 4:00 PM PKT. Nationwide Cash on Delivery within 2–4 working days.
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion('returns')}
                  className="w-full py-3.5 flex items-center justify-between text-sm font-bold text-zinc-900 dark:text-white cursor-pointer"
                >
                  <span>Return &amp; Exchange Policy</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === 'returns' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'returns' && (
                  <p className="pb-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    7-day exchange for unused parts in original packaging with intact invoice. Contact 0334-9310999 for fitment support.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Product Reviews Section */}
        <section className="mt-14 pt-10 border-t border-zinc-200 dark:border-zinc-800 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">
              Customer Reviews
            </h2>
            {reviews.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-600 dark:text-zinc-400">
                No verified reviews have been submitted for this part yet. Ordered this part for your vehicle? Share your experience using the form.
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-xl bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-zinc-900 dark:text-white">
                        {rev.author_name} {rev.city ? `· ${rev.city}` : ''}
                      </span>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6">
            <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white mb-3">
              Write a Review
            </h3>
            <form onSubmit={handleReviewSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={reviewForm.author_name}
                  onChange={(e) => setReviewForm((f) => ({ ...f, author_name: e.target.value }))}
                  placeholder="Your Name *"
                  className="px-3 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
                <input
                  type="text"
                  value={reviewForm.city}
                  onChange={(e) => setReviewForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="City (e.g. Sukkur)"
                  className="px-3 py-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
                />
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <span>Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewForm.rating
                          ? 'text-amber-500 fill-current'
                          : 'text-zinc-300 dark:text-zinc-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                required
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                placeholder="Share fitment & quality feedback..."
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2 rounded-lg bg-zinc-900 dark:bg-[#d92323] hover:bg-[#d92323] dark:hover:bg-[#b91c1c] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-14 pt-10 border-t border-zinc-200 dark:border-zinc-800">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white mb-6">
              Related Spare Parts
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {filteredRecent.length > 0 && (
          <section className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800">
            <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-950 dark:text-white mb-5">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
              {filteredRecent.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Add to Cart Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#111114]/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
            {product.name}
          </p>
          <p className="text-sm font-bold text-[#d92323] tabular-nums">
            {formatPrice(effectivePrice)}
          </p>
        </div>
        <button
          type="button"
          disabled={product.stock_qty <= 0}
          onClick={() => addToCart(product, qty, selectedSize, selectedColor, true)}
          className="px-4 py-2.5 rounded-lg bg-[#d92323] text-white text-xs font-semibold shrink-0 cursor-pointer"
        >
          Add to Cart
        </button>
      </div>

      {/* Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-zinc-900 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={images[activeImageIdx] || images[0]}
            alt={product.name}
            className="max-w-full max-h-[85vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
