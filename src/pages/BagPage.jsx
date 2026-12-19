import { ArrowLeft, Heart, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { OrderSummary } from '../components/OrderSummary'
import { useStore } from '../context/useStore'
import { getDiscountPercent } from '../data/products'
import { formatINR } from '../utils/format'
import { FREE_DELIVERY_THRESHOLD } from '../utils/pricing'

export function BagPage() {
  const {
    bag,
    totals,
    appliedCoupon,
    updateQty,
    changeVariant,
    removeFromBag,
    moveToWishlist,
    removeCoupon,
    MAX_QTY,
  } = useStore()

  if (bag.length === 0) {
    return (
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-10">
        <EmptyState
          icon={ShoppingBag}
          title="Hey, your bag is empty"
          description="There is nothing in your bag right now. Add clothing, makeup, or fragrance to get started."
          actionLabel="Start shopping"
          actionTo="/"
        />
      </main>
    )
  }

  const freeTarget = FREE_DELIVERY_THRESHOLD + 1
  const progressPct = Math.min(100, Math.round((totals.itemSubtotal / freeTarget) * 100))

  return (
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-hairline">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-charcoal mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Continue shopping
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal">
            Shopping Bag
          </h1>
        </div>
        <p className="text-xs text-muted tabular-nums">
          {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} · Subtotal{' '}
          <strong className="text-charcoal">{formatINR(totals.itemSubtotal)}</strong>
        </p>
      </div>

      {/* Myntra-style clean two-column Bag */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 xl:col-span-8 space-y-5" aria-label="Bag items">
          {/* Calm free-delivery hairline strip */}
          <div
            className={`px-4 py-3.5 border space-y-2 ${
              totals.qualifiesForFreeDelivery
                ? 'bg-pine-bg border-pine/25'
                : 'bg-snow border-hairline'
            }`}
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 font-medium text-charcoal">
                <Truck
                  className={`w-4 h-4 shrink-0 ${
                    totals.qualifiesForFreeDelivery ? 'text-pine' : 'text-burgundy'
                  }`}
                />
                {totals.qualifiesForFreeDelivery ? (
                  <span className="text-pine font-semibold">
                    Free 60-minute delivery unlocked!
                  </span>
                ) : (
                  <span className="tabular-nums">
                    Add{' '}
                    <strong className="text-burgundy">
                      {formatINR(totals.amountForFreeDelivery)}
                    </strong>{' '}
                    more for free delivery (above ₹999).
                  </span>
                )}
              </span>
              <span className="text-[11px] text-muted tabular-nums shrink-0">{progressPct}%</span>
            </div>
            <div className="h-[3px] w-full bg-hairline overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  totals.qualifiesForFreeDelivery ? 'bg-pine' : 'bg-burgundy'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Hairline-separated horizontal item rows */}
          <div className="divide-y divide-hairline border-t border-b border-hairline">
            {bag.map((item) => {
              const disc = getDiscountPercent(item.price, item.mrp)
              const swatch = item.swatches?.[item.variant]
              const varLabel =
                item.category === 'Clothing'
                  ? 'Size'
                  : item.category === 'Makeup'
                    ? 'Shade'
                    : 'Volume'

              return (
                <article key={item.key} className="py-5 flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className={`w-24 h-32 sm:w-[104px] sm:h-[138px] bg-frost object-cover shrink-0 ${
                      item.category === 'Clothing' ? 'object-top' : 'object-center'
                    }`}
                  />

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-bold uppercase tracking-[0.05em] text-charcoal">
                          {item.brand}
                        </p>
                        <h2 className="text-sm font-medium text-charcoal/90 leading-snug">
                          {item.name}
                        </h2>
                        <p className="text-[11px] text-muted">
                          {item.category} · {item.subType}
                        </p>
                      </div>

                      <div className="sm:text-right tabular-nums shrink-0">
                        <p className="text-sm font-bold text-charcoal">
                          {formatINR(item.price * item.qty)}
                        </p>
                        {item.mrp > item.price && (
                          <p className="text-xs flex sm:justify-end items-baseline gap-1.5">
                            <span className="text-slate line-through">
                              {formatINR(item.mrp * item.qty)}
                            </span>
                            <span className="text-burgundy font-semibold text-[11px]">
                              {disc}% OFF
                            </span>
                          </p>
                        )}
                        {item.qty > 1 && (
                          <p className="text-[10px] text-muted mt-0.5">
                            {formatINR(item.price)} each
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Inline variant + qty controls */}
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 h-8 px-2.5 bg-frost text-xs">
                        {swatch && (
                          <span
                            className="w-3 h-3 rounded-full border border-hairline shrink-0"
                            style={{ backgroundColor: swatch }}
                          />
                        )}
                        <span className="text-muted">{varLabel}:</span>
                        <select
                          aria-label={`Change ${varLabel.toLowerCase()} for ${item.name}`}
                          value={item.variant}
                          onChange={(e) => changeVariant(item.key, e.target.value)}
                          className="bg-transparent font-semibold text-charcoal cursor-pointer"
                        >
                          {item.variants.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="inline-flex items-center border border-hairline h-8">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, -1)}
                          disabled={item.qty <= 1}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-8 h-full flex items-center justify-center hover:bg-frost disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, 1)}
                          disabled={item.qty >= MAX_QTY}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-8 h-full flex items-center justify-center hover:bg-frost disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Symmetrical Myntra action row */}
                    <div className="flex items-center gap-4 pt-2 border-t border-dashed border-hairline text-[11px] font-semibold uppercase tracking-wider">
                      <button
                        type="button"
                        onClick={() => removeFromBag(item.key)}
                        className="inline-flex items-center gap-1 text-muted hover:text-burgundy cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                      <span className="text-hairline">|</span>
                      <button
                        type="button"
                        onClick={() => moveToWishlist(item.key)}
                        className="inline-flex items-center gap-1 text-muted hover:text-charcoal cursor-pointer"
                      >
                        <Heart className="w-3 h-3" />
                        Move to wishlist
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-[116px]" aria-label="Order totals">
          <OrderSummary
            totals={totals}
            appliedCoupon={appliedCoupon}
            onRemoveCoupon={removeCoupon}
            showCouponLink
          >
            <Link
              to="/checkout"
              className="w-full min-h-[46px] bg-charcoal text-canvas text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center hover:bg-burgundy transition-colors tabular-nums"
            >
              Proceed to checkout · {formatINR(totals.amountPayable)}
            </Link>
            {!totals.codAllowed && (
              <p className="text-[11px] text-muted text-center">
                Orders ₹5,000+ use prepaid checkout (UPI, Card, or Net Banking).
              </p>
            )}
          </OrderSummary>
        </aside>
      </div>
    </main>
  )
}
