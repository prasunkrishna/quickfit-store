import { Check, Heart, Lock, Search, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../context/useStore'
import { CATEGORIES } from '../data/products'

const FUNNEL_STEPS = [
  { path: '/bag', label: 'BAG' },
  { path: '/coupons', label: 'COUPONS' },
  { path: '/checkout', label: 'PAYMENT' },
]

export function Header() {
  const {
    totals,
    wishlist,
    bagPulseKey,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
  } = useStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const isFunnel = pathname === '/bag' || pathname === '/coupons' || pathname === '/checkout'
  const currentStepIndex = FUNNEL_STEPS.findIndex((s) => s.path === pathname)

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat)
    if (pathname !== '/') navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 bg-shell/95 backdrop-blur-sm border-b border-white/10">
      {/* Subtle deep-charcoal announcement bar */}
      <div className="bg-shell-top text-[#E6E2DC] text-[11px] tracking-wide">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-7 flex items-center justify-between gap-2">
          <span className="truncate">
            <span className="sm:hidden">60-min Mumbai drop · Free above ₹999</span>
            <span className="hidden sm:inline">
              60-minute delivery across Mumbai · Free shipping above ₹999
            </span>
          </span>
          <span className="hidden sm:inline text-[#BEB8AE] shrink-0 text-[10px] uppercase tracking-widest">
            Demo store · Mock checkout
          </span>
        </div>
      </div>

      {isFunnel ? (
        /* Myntra-inspired distraction-free funnel header (2-row on mobile to avoid crowding at 360px) */
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-12 sm:h-16 flex items-center justify-between gap-3">
            <Link
              to="/"
              className="font-serif text-[22px] sm:text-[26px] font-semibold tracking-[0.14em] text-[#F6F3EE] shrink-0 leading-none"
              aria-label="QUICKFIT Home"
            >
              QUICKFIT
            </Link>

            <nav aria-label="Checkout progress" className="hidden sm:flex items-center gap-4">
              {FUNNEL_STEPS.map((step, idx) => {
                const isActive = idx === currentStepIndex
                const isDone = idx < currentStepIndex
                return (
                  <div key={step.path} className="flex items-center gap-4">
                    <Link
                      to={step.path}
                      aria-current={isActive ? 'step' : undefined}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.14em] pb-1 border-b-2 transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-[#F6F3EE] border-[#D89AA4]'
                          : isDone
                            ? 'text-[#9FCBB8] border-transparent hover:border-[#9FCBB8]/50'
                            : 'text-[#9EA2A9] border-transparent hover:text-[#F6F3EE]'
                      }`}
                    >
                      {isDone && <Check className="w-3 h-3" />}
                      <span>{step.label}</span>
                    </Link>
                    {idx < FUNNEL_STEPS.length - 1 && (
                      <span
                        className="inline-block w-8 border-t border-dashed border-white/25"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                )
              })}
            </nav>

            <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-[#9FCBB8] shrink-0">
              <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span className="sm:hidden">Secure</span>
              <span className="hidden sm:inline">100% Secure</span>
            </span>
          </div>

          <nav
            aria-label="Checkout progress"
            className="sm:hidden border-t border-white/10 h-9 flex items-center justify-center gap-2.5"
          >
            {FUNNEL_STEPS.map((step, idx) => {
              const isActive = idx === currentStepIndex
              const isDone = idx < currentStepIndex
              return (
                <div key={step.path} className="flex items-center gap-2.5">
                  <Link
                    to={step.path}
                    aria-current={isActive ? 'step' : undefined}
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.12em] py-1 border-b-2 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-[#F6F3EE] border-[#D89AA4]'
                        : isDone
                          ? 'text-[#9FCBB8] border-transparent'
                          : 'text-[#9EA2A9] border-transparent'
                    }`}
                  >
                    {isDone && <Check className="w-3 h-3" />}
                    <span>{step.label}</span>
                  </Link>
                  {idx < FUNNEL_STEPS.length - 1 && (
                    <span
                      className="inline-block w-5 border-t border-dashed border-white/25"
                      aria-hidden="true"
                    />
                  )}
                </div>
              )
            })}
          </nav>
        </div>
      ) : (
        /* Main storefront header */
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-8 min-w-0">
              <Link
                to="/"
                onClick={() => setActiveCategory('All')}
                className="font-serif text-[26px] sm:text-[28px] font-semibold tracking-[0.14em] text-[#F6F3EE] shrink-0 leading-none"
                aria-label="QUICKFIT Home"
              >
                QUICKFIT
              </Link>

              <nav aria-label="Categories" className="hidden lg:flex items-center gap-7">
                {CATEGORIES.map((cat) => {
                  const active = pathname === '/' && activeCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryClick(cat)}
                      className={`text-xs font-semibold uppercase tracking-[0.12em] py-1.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'text-[#F6F3EE] border-[#D89AA4]'
                          : 'text-[#CBC5BC] border-transparent hover:text-[#F6F3EE] hover:border-white/25'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              {/* Desktop flat Myntra-style search */}
              <div className="hidden md:block relative w-64 lg:w-72">
                <label htmlFor="header-search" className="sr-only">
                  Search apparel, makeup, perfumes
                </label>
                <Search className="w-4 h-4 text-[#B9B3AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="header-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    if (pathname !== '/') navigate('/')
                  }}
                  placeholder="Search shirts, lipstick, oud…"
                  className="w-full h-9 pl-9 pr-8 bg-[#34373D] border border-white/10 focus:border-white/30 focus:bg-[#3B3F46] text-xs text-[#F6F3EE] placeholder:text-[#B9B3AA] rounded-sm transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="p-1 text-[#B9B3AA] hover:text-[#F6F3EE] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Toggle search"
                className="md:hidden w-9 h-9 inline-flex items-center justify-center text-[#F6F3EE] cursor-pointer"
              >
                {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
              </button>

              <Link
                to="/?wishlist=1"
                aria-label={`Saved items (${wishlist.length})`}
                className="relative inline-flex items-center gap-1.5 text-xs font-medium text-[#F6F3EE] hover:text-[#E5B3BC] transition-colors min-h-[38px] px-1"
              >
                <Heart className="w-[18px] h-[18px]" />
                <span className="hidden xl:inline text-[11px] uppercase tracking-wider font-semibold">
                  Wishlist
                </span>
                {wishlist.length > 0 && (
                  <span className="text-[10px] font-semibold tabular-nums text-[#E5B3BC]">
                    ({wishlist.length})
                  </span>
                )}
              </Link>

              <Link
                to="/bag"
                aria-label={`Open bag with ${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F6F3EE] hover:text-[#E5B3BC] transition-colors min-h-[38px] px-1"
              >
                <span className="relative">
                  <ShoppingBag className="w-[18px] h-[18px]" />
                  {totals.itemCount > 0 && (
                    <span
                      key={bagPulseKey}
                      className={`tabular-nums absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#922C3E] text-white text-[10px] font-bold flex items-center justify-center ${
                        bagPulseKey > 0 ? 'animate-badge-pop' : ''
                      }`}
                    >
                      {totals.itemCount}
                    </span>
                  )}
                </span>
                <span className="hidden xl:inline text-[11px] uppercase tracking-wider font-semibold ml-1">
                  Bag
                </span>
              </Link>
            </div>
          </div>

          {mobileSearchOpen && (
            <div className="md:hidden pb-3">
              <div className="relative">
                <label htmlFor="mobile-search" className="sr-only">
                  Search products
                </label>
                <Search className="w-4 h-4 text-[#B9B3AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="mobile-search"
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    if (pathname !== '/') navigate('/')
                  }}
                  placeholder="Search shirts, lipstick, oud…"
                  className="w-full h-10 pl-9 pr-9 bg-[#34373D] border border-white/15 text-sm text-[#F6F3EE] placeholder:text-[#B9B3AA] rounded-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="p-2 text-[#B9B3AA] hover:text-[#F6F3EE] absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
