import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Filter, MessageCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { fetchApiJson, queryFallbackProducts } from '../data/demoData';
import type { Product } from '../types';

const BRAND_FILTERS = ['Changan', 'FAW', 'MG', 'Proton', 'Prince', 'KIA', 'Haval', 'Chery', 'Peugeot'];
const PAGE_SIZE = 8;

export function CategoriesPage() {
  const { categories } = useStore();
  return (
    <div className="bg-white dark:bg-[#0a0a0b] min-h-[70vh] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase text-[#d92323] mb-1.5">
            <span className="w-4 h-0.5 bg-[#d92323]" />
            <span>Catalog Directory</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white">
            Spare Part Categories
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5">
            Browse genuine spare parts organized by vehicle system.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group bg-white dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden hover:border-[#d92323] hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] bg-zinc-100 dark:bg-[#1a1a1f] overflow-hidden">
                <img
                  src={
                    cat.image ||
                    'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png'
                  }
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h2 className="font-display text-sm sm:text-base font-bold text-zinc-950 dark:text-white group-hover:text-[#d92323] transition-colors">
                  {cat.name}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                  {cat.description}
                </p>
                <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-300 mt-2 tabular-nums">
                  {cat.product_count ?? 0} Parts →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ShopPage() {
  const { categories, settings } = useStore();
  const { slug: routeCategorySlug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    routeCategorySlug || searchParams.get('category') || ''
  );
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('stock') === 'in_stock');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const whatsappClean = settings.whatsapp.replace(/\D/g, '');
  const whatsappUrl = whatsappClean.startsWith('0')
    ? `https://wa.me/92${whatsappClean.slice(1)}`
    : `https://wa.me/${whatsappClean}`;

  useEffect(() => {
    if (routeCategorySlug) {
      setSelectedCategory(routeCategorySlug);
    }
  }, [routeCategorySlug]);

  useEffect(() => {
    const brandParam = searchParams.get('brand');
    if (brandParam !== null) setSelectedBrand(brandParam);
    const searchParam = searchParams.get('search');
    if (searchParam !== null) setSearch(searchParam);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const qs = new URLSearchParams();
    if (search.trim()) qs.set('search', search.trim());
    if (selectedCategory) qs.set('category', selectedCategory);
    if (selectedBrand) qs.set('brand', selectedBrand);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (inStockOnly) qs.set('stock', 'in_stock');
    if (sort) qs.set('sort', sort);
    qs.set('limit', String(limit));

    fetchApiJson<{ products?: Product[]; total?: number; __httpError?: boolean }>(
      `/api/products?${qs.toString()}`
    )
      .then((data) => {
        if (!active) return;
        if (data && !data.__httpError && Array.isArray(data.products)) {
          setProducts(data.products);
          setTotal(data.total || data.products.length);
        } else {
          const fallback = queryFallbackProducts(qs);
          setProducts(fallback.products);
          setTotal(fallback.total);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, selectedCategory, selectedBrand, minPrice, maxPrice, inStockOnly, sort, limit]);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  const clearAllFilters = () => {
    setSearch('');
    if (!routeCategorySlug) setSelectedCategory('');
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSort('newest');
    setSearchParams({});
  };

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <label className="block text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-2">
          Search Parts / SKU / Brand
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Part name, brand or SKU..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#d92323]"
          />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-2">Category</h3>
        <div className="space-y-1.5">
          {!routeCategorySlug && (
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                selectedCategory === ''
                  ? 'bg-zinc-900 dark:bg-[#d92323] text-white font-semibold'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              All Categories
            </button>
          )}
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.slug)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm flex items-center justify-between transition-colors cursor-pointer ${
                selectedCategory === c.slug
                  ? 'bg-zinc-900 dark:bg-[#d92323] text-white font-semibold'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <span>{c.name}</span>
              <span className="text-xs opacity-75 tabular-nums">{c.product_count ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-2">Vehicle Brand</h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedBrand('')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
              selectedBrand === ''
                ? 'bg-[#d92323] text-white border-[#d92323]'
                : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-white'
            }`}
          >
            All
          </button>
          {BRAND_FILTERS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setSelectedBrand(selectedBrand === b ? '' : b)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                selectedBrand.toLowerCase() === b.toLowerCase()
                  ? 'bg-[#d92323] text-white border-[#d92323]'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-white'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-200 mb-2">Price Range (PKR)</h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:border-[#d92323]"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:border-[#d92323]"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200 cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="rounded border-zinc-300 dark:border-zinc-700 accent-[#d92323]"
        />
        <span>In Stock Only</span>
      </label>

      <button
        type="button"
        onClick={clearAllFilters}
        className="w-full py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="bg-white dark:bg-[#0a0a0b] min-h-[75vh] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="pb-6 border-b border-zinc-200 dark:border-zinc-800 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <nav className="text-xs text-zinc-500 dark:text-zinc-400 mb-1.5 flex items-center gap-1.5">
              <Link to="/" className="hover:text-zinc-900 dark:hover:text-white">
                Home
              </Link>
              <span>/</span>
              <Link to="/shop" className="hover:text-zinc-900 dark:hover:text-white">
                Shop
              </Link>
              {activeCategoryObj && (
                <>
                  <span>/</span>
                  <span className="text-zinc-900 dark:text-white font-medium">
                    {activeCategoryObj.name}
                  </span>
                </>
              )}
            </nav>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white">
              {activeCategoryObj ? activeCategoryObj.name : 'All Auto Spare Parts'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
              Showing {products.length} of {total} genuine parts
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex-1 sm:flex-none px-3.5 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131316] text-zinc-900 dark:text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="flex-1 sm:flex-none px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131316] text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-[#d92323]"
            >
              <option value="newest">Sort: Newest</option>
              <option value="best_seller">Sort: Best Sellers</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sticky top-6">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
              <Filter className="w-4 h-4 text-[#d92323]" />
              <h2 className="text-sm font-bold text-zinc-950 dark:text-white">Filter Inventory</h2>
            </div>
            {filterPanel}
          </aside>

          {/* Product Grid — 2-column on mobile */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-72 bg-zinc-100 dark:bg-zinc-900 rounded-xl animate-pulse border border-zinc-200 dark:border-zinc-800"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-[#f8f9fa] dark:bg-[#131316] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 sm:p-10 text-center space-y-3">
                <p className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                  {search || selectedBrand
                    ? `No listed parts matched "${search || selectedBrand}" online yet`
                    : 'No matching parts found'}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                  We stock thousands of genuine parts across 44+ vehicle brands in our Sukkur warehouse. Message our parts desk on WhatsApp for instant availability and COD pricing.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`${whatsappUrl}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum, I need spare parts for ${search || selectedBrand || 'my vehicle'}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Request on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-semibold cursor-pointer hover:bg-zinc-800 dark:hover:bg-zinc-700"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                {products.length < total && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setLimit((l) => l + PAGE_SIZE)}
                      className="px-6 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131316] hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-semibold text-zinc-900 dark:text-white transition-colors cursor-pointer"
                    >
                      Load More Parts ({total - products.length} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Mobile Filters Modal */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative bg-white dark:bg-[#131316] w-80 max-w-[85vw] h-full p-5 overflow-y-auto z-10 shadow-2xl border-r border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-800">
                <h2 className="text-base font-bold text-zinc-950 dark:text-white">Filter Parts</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {filterPanel}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
