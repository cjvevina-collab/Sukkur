import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag, Wrench } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, setQuickViewProduct, wishlist, toggleWishlist, formatPrice } = useStore();
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isSaved = wishlist.includes(product.id);
  const hasSecondary = product.images.length > 1;
  const activeImg = hovered && hasSecondary ? product.images[1] : product.images[0];
  const hasSale = product.sale_price !== null && product.sale_price < product.price;
  const effectivePrice = hasSale ? (product.sale_price as number) : product.price;

  return (
    <article
      className="group h-full flex flex-col bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d92323]/60 hover:shadow-md"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[4/3] bg-zinc-100 dark:bg-[#1a1a1f] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          {activeImg && !imgError ? (
            <img
              src={activeImg}
              alt={product.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 dark:bg-zinc-900 text-zinc-500 p-4 text-center">
              <Wrench className="w-7 h-7 mb-1.5 text-zinc-400" />
              <span className="text-xs font-medium line-clamp-1">{product.name}</span>
            </div>
          )}
        </Link>

        {/* Quick actions */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-lg flex items-center justify-center bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-700 shadow-sm transition-colors cursor-pointer ${
              isSaved ? 'text-[#d92323]' : 'text-zinc-700 dark:text-zinc-300 hover:text-[#d92323]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view"
            className="hidden sm:flex w-8 h-8 rounded-lg items-center justify-center bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-700 shadow-sm text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Single tag */}
        {product.badge && (
          <span
            className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-wide uppercase rounded-md ${
              product.badge === 'Sale'
                ? 'bg-[#d92323] text-white'
                : product.badge === 'Best Seller'
                ? 'bg-zinc-900 dark:bg-zinc-800 text-white'
                : 'bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700'
            }`}
          >
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-3 sm:p-4">
        <div className="flex items-center gap-1 text-[10px] sm:text-xs text-zinc-500 dark:text-zinc-400 mb-1 truncate">
          <span className="font-semibold text-zinc-700 dark:text-zinc-300 shrink-0">{product.brand || 'Genuine'}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.category_name || 'Auto Part'}</span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-display text-xs sm:text-sm font-bold text-zinc-950 dark:text-white hover:text-[#d92323] transition-colors line-clamp-2 leading-snug mb-2 min-h-[2.2rem] sm:min-h-[2.5rem]"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-2 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-1.5 flex-wrap">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-sm sm:text-base font-extrabold text-zinc-950 dark:text-white">
                {formatPrice(effectivePrice)}
              </span>
              {hasSale && (
                <span className="text-[10px] sm:text-xs text-zinc-400 line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
            <span
              className={`text-[10px] sm:text-[11px] font-semibold ${
                product.stock_qty <= 0
                  ? 'text-red-500'
                  : product.stock_status === 'Low Stock'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {product.stock_status}
            </span>
          </div>

          <button
            type="button"
            disabled={product.stock_qty <= 0}
            onClick={() => addToCart(product, 1)}
            className="w-full py-2 px-2.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 bg-[#d92323] hover:bg-[#b91c1c] text-white disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shadow-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>{product.stock_qty <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
