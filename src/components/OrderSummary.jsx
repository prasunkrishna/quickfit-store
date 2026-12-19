import { Tag, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatINR } from '../utils/format'

export function OrderSummary({
  totals,
  appliedCoupon,
  onRemoveCoupon,
  showCouponLink = false,
  showItemsPreview = false,
  bag = [],
  children,
}) {
  return (
    <div className="bg-snow border border-hairline p-5 space-y-5">
      {showCouponLink && (
        <div className="pb-4 border-b border-hairline space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
            Coupons
          </p>
          {appliedCoupon ? (
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-pine-bg border border-pine/25">
              <div className="flex items-center gap-2 min-w-0">
                <Tag className="w-4 h-4 text-pine shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-pine truncate">
                    {appliedCoupon.code} applied
                  </p>
                  <p className="text-[11px] text-pine/90 tabular-nums">
                    Saving {formatINR(totals.couponDiscount)}
                    {appliedCoupon.category !== 'All' ? ` on ${appliedCoupon.category}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRemoveCoupon}
                aria-label={`Remove coupon ${appliedCoupon.code}`}
                className="p-1 text-pine hover:bg-pine hover:text-canvas transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : null}

          <Link
            to="/coupons"
            className="w-full min-h-[40px] px-3 bg-canvas border border-hairline hover:border-charcoal flex items-center justify-between text-xs font-semibold text-charcoal transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-burgundy" />
              {appliedCoupon ? 'Change coupon' : 'Apply coupons'}
            </span>
            <span className="text-[11px] uppercase tracking-wider text-burgundy font-bold">
              {appliedCoupon ? 'View' : 'Apply'}
            </span>
          </Link>
        </div>
      )}

      {showItemsPreview && bag.length > 0 && (
        <div className="pb-4 border-b border-hairline space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              Bag summary
            </p>
            <Link
              to="/bag"
              className="text-[11px] font-semibold uppercase tracking-wider text-burgundy hover:underline"
            >
              Edit bag
            </Link>
          </div>
          <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {bag.map((item) => (
              <div key={item.key} className="flex items-center gap-3 text-xs">
                <img
                  src={item.image}
                  alt={item.name}
                  className={`w-10 h-[52px] bg-frost object-cover shrink-0 ${
                    item.category === 'Clothing' ? 'object-top' : 'object-center'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-charcoal truncate">{item.name}</p>
                  <p className="text-muted truncate">
                    {item.variant} · Qty {item.qty}
                  </p>
                </div>
                <span className="font-semibold text-charcoal tabular-nums shrink-0">
                  {formatINR(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-charcoal mb-3.5 tabular-nums">
          Price details ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
        </h2>

        <dl className="space-y-2.5 text-sm tabular-nums">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Total MRP</dt>
            <dd className="text-charcoal">{formatINR(totals.totalMrp)}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Discount on MRP</dt>
            <dd className="text-pine font-medium">−{formatINR(totals.productDiscount)}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">
              Coupon discount
              {appliedCoupon ? (
                <span className="ml-1.5 text-[10px] font-semibold uppercase text-charcoal bg-frost px-1.5 py-0.5">
                  {appliedCoupon.code}
                </span>
              ) : null}
            </dt>
            <dd className={totals.couponDiscount > 0 ? 'text-pine font-medium' : 'text-muted'}>
              {totals.couponDiscount > 0 ? `−${formatINR(totals.couponDiscount)}` : formatINR(0)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted">Delivery fee</dt>
            <dd>
              {totals.deliveryFee === 0 ? (
                <span className="text-pine font-semibold">FREE</span>
              ) : (
                <span className="text-charcoal">{formatINR(totals.deliveryFee)}</span>
              )}
            </dd>
          </div>

          <div className="pt-3 mt-1 border-t border-hairline flex items-baseline justify-between gap-2">
            <dt className="font-bold text-charcoal">Total amount</dt>
            <dd className="font-bold text-lg text-charcoal">{formatINR(totals.amountPayable)}</dd>
          </div>
        </dl>
      </div>

      {totals.totalSavings > 0 && (
        <p className="text-xs font-medium text-pine bg-pine-bg px-3 py-2 tabular-nums">
          You will save {formatINR(totals.totalSavings)} on this order.
        </p>
      )}

      {children}
    </div>
  )
}
