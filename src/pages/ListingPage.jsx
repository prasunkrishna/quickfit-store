import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { ProductCard } from '../components/ProductCard'
import { SkeletonGrid } from '../components/SkeletonGrid'
import { VariantDrawer } from '../components/VariantDrawer'
import { useStore } from '../context/useStore'
import {
  CATEGORIES,
  getDiscountPercent,
  getVariantPricing,
  SUBTYPES_BY_CATEGORY,
} from '../data/products'

const SORT_OPTIONS = [
  { value: 'featured', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount-desc', label: 'Better Discount' },
]

const PRICE_RANGES = [
  { id: 'all', label: 'Any price', max: Infinity },
  { id: 'u999', label: 'Under ₹999', max: 999 },
  { id: 'u1999', label: 'Under ₹1,999', max: 1999 },
  { id: 'u4999', label: 'Under ₹4,999', max: 4999 },
]

const DISCOUNT_FLOORS = [
  { value: 0, label: 'All discounts' },
  { value: 25, label: '25% and above' },
  { value: 30, label: '30% and above' },
]

export function ListingPage() {
  const {
    products,
    wishlist,
    toggleWishlist,
    addToBag,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
  } = useStore()

  const [searchParams, setSearchParams] = useSearchParams()
  const onlyWishlist = searchParams.get('wishlist') === '1'

  const [loading, setLoading] = useState(true)
  const [selectedSubTypes, setSelectedSubTypes] = useState([])
  const [priceRangeId, setPriceRangeId] = useState('all')
  const [minDiscount, setMinDiscount] = useState(0)
  const [sortBy, setSortBy] = useState('featured')
  const [drawerState, setDrawerState] = useState(null)

  // Mobile Myntra-style Sort & Filter sheets
  const [mobileSheet, setMobileSheet] = useState(null) // 'sort' | 'filter' | null
  const [filterTab, setFilterTab] = useState('category')

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 320)
    return () => clearTimeout(t)
  }, [])

  const availableSubTypes = SUBTYPES_BY_CATEGORY[activeCategory] || SUBTYPES_BY_CATEGORY.All

  const toggleSubType = (sub) => {
    setSelectedSubTypes((prev) =>
      prev.includes(sub) ? prev.filter((x) => x !== sub) : [...prev, sub]
    )
  }

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat)
    setSelectedSubTypes([])
  }

  const toggleWishlistOnly = () => {
    if (onlyWishlist) {
      searchParams.delete('wishlist')
      setSearchParams(searchParams, { replace: true })
    } else {
      setSearchParams({ wishlist: '1' }, { replace: true })
    }
  }

  const clearAll = () => {
    setActiveCategory('All')
    setSelectedSubTypes([])
    setPriceRangeId('all')
    setMinDiscount(0)
    setSortBy('featured')
    setSearchQuery('')
    if (onlyWishlist) setSearchParams({}, { replace: true })
  }

  const priceMax = PRICE_RANGES.find((r) => r.id === priceRangeId)?.max ?? Infinity

  const filteredProducts = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase()
    const list = products.filter((p) => {
      const def = getVariantPricing(p, p.defaultVariant || p.variants[0])
      const disc = getDiscountPercent(def.price, def.mrp)
      if (activeCategory !== 'All' && p.category !== activeCategory) return false
      if (selectedSubTypes.length > 0 && !selectedSubTypes.includes(p.subType)) return false
      if (def.price > priceMax) return false
      if (disc < minDiscount) return false
      if (onlyWishlist && !wishlist.includes(p.id)) return false
      if (needle) {
        const hay = `${p.brand} ${p.name} ${p.category} ${p.subType}`.toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })

    const priceOf = (p) => getVariantPricing(p, p.defaultVariant || p.variants[0]).price
    const discOf = (p) => {
      const d = getVariantPricing(p, p.defaultVariant || p.variants[0])
      return getDiscountPercent(d.price, d.mrp)
    }

    if (sortBy === 'price-asc') return [...list].sort((a, b) => priceOf(a) - priceOf(b))
    if (sortBy === 'price-desc') return [...list].sort((a, b) => priceOf(b) - priceOf(a))
    if (sortBy === 'discount-desc') return [...list].sort((a, b) => discOf(b) - discOf(a))
    return list
  }, [
    products,
    activeCategory,
    selectedSubTypes,
    priceMax,
    minDiscount,
    onlyWishlist,
    wishlist,
    searchQuery,
    sortBy,
  ])

  const activeFilterCount =
    (activeCategory !== 'All' ? 1 : 0) +
    selectedSubTypes.length +
    (priceRangeId !== 'all' ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (onlyWishlist ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0)

  const filterSections = (
    <div className="divide-y divide-hairline">
      <div className="py-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-charcoal mb-3">
          Category
        </p>
        <div className="space-y-2">
          {CATEGORIES.map((cat) => (
            <label key={cat} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="radio"
                name="desktop-cat"
                checked={activeCategory === cat}
                onChange={() => handleCategoryChange(cat)}
                className="accent-burgundy w-3.5 h-3.5"
              />
              <span className={activeCategory === cat ? 'font-semibold text-charcoal' : 'text-muted'}>
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="py-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-charcoal mb-3">
          Type
        </p>
        <div className="space-y-2">
          {availableSubTypes.map((sub) => (
            <label key={sub} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={selectedSubTypes.includes(sub)}
                onChange={() => toggleSubType(sub)}
                className="accent-burgundy w-3.5 h-3.5"
              />
              <span
                className={
                  selectedSubTypes.includes(sub) ? 'font-semibold text-charcoal' : 'text-muted'
                }
              >
                {sub}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="py-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-charcoal mb-3">
          Price
        </p>
        <div className="space-y-2">
          {PRICE_RANGES.map((range) => (
            <label key={range.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="radio"
                name="desktop-price"
                checked={priceRangeId === range.id}
                onChange={() => setPriceRangeId(range.id)}
                className="accent-burgundy w-3.5 h-3.5"
              />
              <span
                className={priceRangeId === range.id ? 'font-semibold text-charcoal' : 'text-muted'}
              >
                {range.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="py-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-charcoal mb-3">
          Discount
        </p>
        <div className="space-y-2">
          {DISCOUNT_FLOORS.map((d) => (
            <label key={d.value} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="radio"
                name="desktop-disc"
                checked={minDiscount === d.value}
                onChange={() => setMinDiscount(d.value)}
                className="accent-burgundy w-3.5 h-3.5"
              />
              <span className={minDiscount === d.value ? 'font-semibold text-charcoal' : 'text-muted'}>
                {d.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="py-4">
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={onlyWishlist}
            onChange={toggleWishlistOnly}
            className="accent-burgundy w-3.5 h-3.5"
          />
          <span className={onlyWishlist ? 'font-semibold text-charcoal' : 'text-muted'}>
            Saved / Wishlist only ({wishlist.length})
          </span>
        </label>
      </div>
    </div>
  )

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
      {/* Compact winter-editorial intro strip (warm taupe pairs with charcoal header & footer) */}
      <section className="bg-taupe border border-taupe-border px-5 sm:px-8 py-5 sm:py-6 mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
            Winter Edit &apos;26
          </p>
          <h1 className="font-serif text-3xl sm:text-[38px] font-medium leading-[1.08] text-charcoal mt-0.5">
            Apparel, makeup &amp; fragrance — in 60 minutes.
          </h1>
        </div>
        <p className="text-xs text-[#514A41] max-w-xs sm:text-right leading-relaxed">
          Clean staples, everyday shades, and fine scents. Free delivery above ₹999.
        </p>
      </section>

      {/* Mobile horizontal category tabs */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-3 mb-3 border-b border-hairline">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border cursor-pointer transition-colors ${
                active
                  ? 'bg-charcoal text-canvas border-charcoal'
                  : 'bg-canvas text-charcoal border-hairline'
              }`}
            >
              {cat}
            </button>
          )
        })}
      </div>

      {/* Main Myntra 2-column split: left sticky filter rail + right portrait catalog */}
      <div className="flex gap-8 items-start">
        <aside
          aria-label="Filters"
          className="hidden lg:block w-[228px] shrink-0 sticky top-[116px] pr-6 border-r border-hairline"
        >
          <div className="flex items-center justify-between pb-3 border-b border-hairline">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-charcoal">
              Filters
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-[11px] font-bold uppercase tracking-wider text-burgundy hover:underline cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>
          {filterSections}
        </aside>

        <div className="flex-1 min-w-0">
          {/* Result count & sort header */}
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-hairline">
            <div className="flex items-center flex-wrap gap-2 text-xs text-muted tabular-nums">
              <span>
                <strong className="text-charcoal font-semibold">{activeCategory}</strong> —{' '}
                {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
              </span>
              {onlyWishlist && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blush text-burgundy font-medium text-[11px]">
                  Wishlist
                  <button
                    type="button"
                    onClick={toggleWishlistOnly}
                    aria-label="Remove wishlist filter"
                    className="cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {searchQuery.trim() && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-frost text-charcoal font-medium text-[11px]">
                  “{searchQuery.trim()}”
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>

            <div className="hidden lg:flex items-center gap-2 border border-hairline px-3 h-9 text-xs shrink-0">
              <label htmlFor="desktop-sort" className="text-muted">
                Sort by:
              </label>
              <select
                id="desktop-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-semibold text-charcoal cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <SkeletonGrid count={8} />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching pieces"
              description={
                onlyWishlist
                  ? 'Your wishlist is empty or nothing saved matches the selected filters.'
                  : 'Try clearing a filter or broadening your search.'
              }
              actionLabel="Clear all filters"
              onAction={clearAll}
            />
          ) : (
            <section
              aria-label="Catalog products"
              className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8"
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={toggleWishlist}
                  onQuickAdd={(p, v) => addToBag(p, v, 1)}
                  onOpenDrawer={(p, v) => setDrawerState({ product: p, variant: v })}
                />
              ))}
            </section>
          )}
        </div>
      </div>

      {/* Mobile sticky Myntra SORT | FILTER bar inside <main> (stays above Footer!) */}
      <div className="lg:hidden sticky bottom-0 -mx-4 sm:-mx-6 mt-6 z-30 bg-canvas border-t border-hairline grid grid-cols-2 divide-x divide-hairline">
        <button
          type="button"
          onClick={() => setMobileSheet('sort')}
          className="h-12 inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-charcoal cursor-pointer"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          Sort
        </button>
        <button
          type="button"
          onClick={() => setMobileSheet('filter')}
          className="h-12 inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-charcoal cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
        </button>
      </div>

      {/* Mobile Sort Sheet */}
      {mobileSheet === 'sort' && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-charcoal/45 flex items-end"
          onClick={() => setMobileSheet(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Sort products"
        >
          <div
            className="w-full bg-canvas p-5 animate-drawer-desktop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-hairline">
              <span className="text-xs font-bold uppercase tracking-[0.12em]">Sort by</span>
              <button
                type="button"
                onClick={() => setMobileSheet(null)}
                aria-label="Close sort"
                className="p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="pt-2 divide-y divide-hairline">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSortBy(opt.value)
                    setMobileSheet(null)
                  }}
                  className={`w-full py-3.5 text-left text-sm cursor-pointer ${
                    sortBy === opt.value ? 'font-bold text-burgundy' : 'text-charcoal'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Myntra 2-pane Filter Sheet */}
      {mobileSheet === 'filter' && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-charcoal/45 flex items-end"
          onClick={() => setMobileSheet(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            className="w-full bg-canvas h-[72vh] flex flex-col animate-drawer-desktop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 border-b border-hairline flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.12em]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileSheet(null)}
                aria-label="Close filters"
                className="p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 flex min-h-0">
              <div className="w-32 bg-snow border-r border-hairline text-xs font-semibold">
                {[
                  { id: 'category', label: 'Category' },
                  { id: 'type', label: 'Type' },
                  { id: 'price', label: 'Price' },
                  { id: 'discount', label: 'Discount' },
                  { id: 'wishlist', label: 'Saved' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFilterTab(t.id)}
                    className={`w-full px-3 py-3.5 text-left border-b border-hairline cursor-pointer ${
                      filterTab === t.id
                        ? 'bg-canvas text-burgundy border-l-2 border-l-burgundy'
                        : 'text-charcoal'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {filterTab === 'category' &&
                  CATEGORIES.map((cat) => (
                    <label key={cat} className="flex items-center gap-2.5 text-sm">
                      <input
                        type="radio"
                        checked={activeCategory === cat}
                        onChange={() => handleCategoryChange(cat)}
                        className="accent-burgundy w-4 h-4"
                      />
                      <span>{cat}</span>
                    </label>
                  ))}

                {filterTab === 'type' &&
                  availableSubTypes.map((sub) => (
                    <label key={sub} className="flex items-center gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedSubTypes.includes(sub)}
                        onChange={() => toggleSubType(sub)}
                        className="accent-burgundy w-4 h-4"
                      />
                      <span>{sub}</span>
                    </label>
                  ))}

                {filterTab === 'price' &&
                  PRICE_RANGES.map((range) => (
                    <label key={range.id} className="flex items-center gap-2.5 text-sm">
                      <input
                        type="radio"
                        checked={priceRangeId === range.id}
                        onChange={() => setPriceRangeId(range.id)}
                        className="accent-burgundy w-4 h-4"
                      />
                      <span>{range.label}</span>
                    </label>
                  ))}

                {filterTab === 'discount' &&
                  DISCOUNT_FLOORS.map((d) => (
                    <label key={d.value} className="flex items-center gap-2.5 text-sm">
                      <input
                        type="radio"
                        checked={minDiscount === d.value}
                        onChange={() => setMinDiscount(d.value)}
                        className="accent-burgundy w-4 h-4"
                      />
                      <span>{d.label}</span>
                    </label>
                  ))}

                {filterTab === 'wishlist' && (
                  <label className="flex items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={onlyWishlist}
                      onChange={toggleWishlistOnly}
                      className="accent-burgundy w-4 h-4"
                    />
                    <span>Wishlist only ({wishlist.length})</span>
                  </label>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 border-t border-hairline">
              <button
                type="button"
                onClick={() => {
                  clearAll()
                  setMobileSheet(null)
                }}
                className="h-12 text-xs font-bold uppercase tracking-wider text-charcoal cursor-pointer"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setMobileSheet(null)}
                className="h-12 bg-charcoal text-canvas text-xs font-bold uppercase tracking-wider cursor-pointer tabular-nums"
              >
                Apply ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {drawerState && (
        <VariantDrawer
          key={`${drawerState.product.id}-${drawerState.variant}`}
          product={drawerState.product}
          initialVariant={drawerState.variant}
          onClose={() => setDrawerState(null)}
          onAdd={addToBag}
        />
      )}
    </main>
  )
}
