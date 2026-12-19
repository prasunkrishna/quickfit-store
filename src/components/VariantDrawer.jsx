import { Check, Minus, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getDiscountPercent, getVariantPricing } from '../data/products'
import { formatINR } from '../utils/format'

export function VariantDrawer({ product, initialVariant, onClose, onAdd }) {
  const [selectedVariant, setSelectedVariant] = useState(
    initialVariant || product.defaultVariant || product.variants[0]
  )
  const [qty, setQty] = useState(1)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const { price, mrp } = getVariantPricing(product, selectedVariant)
  const discount = getDiscountPercent(price, mrp)
  const label =
    product.category === 'Clothing'
      ? 'Select size'
      : product.category === 'Makeup'
        ? 'Select shade'
        : 'Select bottle volume'

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-charcoal/45 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-drawer-title"
    >
      <div
        className="w-full sm:w-[420px] bg-canvas max-h-[90vh] sm:max-h-full sm:h-full flex flex-col overflow-hidden animate-drawer-desktop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-hairline">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            {product.category} · {product.subType}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close variant drawer"
            className="w-8 h-8 flex items-center justify-center text-charcoal hover:bg-frost rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div className="flex gap-4">
            <img
              src={product.image}
              alt={product.name}
              className={`w-24 h-32 bg-frost object-cover shrink-0 ${
                product.category === 'Clothing' ? 'object-top' : 'object-center'
              }`}
            />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.06em] text-charcoal">
                {product.brand}
              </p>
              <h2
                id="variant-drawer-title"
                className="font-serif text-2xl font-medium leading-tight text-charcoal"
              >
                {product.name}
              </h2>
              <div className="flex items-baseline flex-wrap gap-2 pt-1 tabular-nums">
                <span className="text-lg font-bold text-charcoal">{formatINR(price)}</span>
                {mrp > price && (
                  <>
                    <span className="text-sm text-slate line-through">{formatINR(mrp)}</span>
                    <span className="text-xs font-semibold text-burgundy">
                      ({discount}% OFF)
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-muted pt-1 leading-relaxed">{product.fitNote}</p>
            </div>
          </div>

          <fieldset className="pt-2 border-t border-hairline">
            <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal mb-3 pt-4">
              {label}
            </legend>
            <div className="grid grid-cols-2 gap-2.5">
              {product.variants.map((variant) => {
                const active = selectedVariant === variant
                const swatch = product.swatches?.[variant]
                const tier = product.variantPrices?.[variant]
                return (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    aria-pressed={active}
                    className={`min-h-[46px] px-3.5 py-2 border text-left flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer ${
                      active
                        ? 'border-charcoal bg-snow text-charcoal font-semibold'
                        : 'border-hairline bg-canvas text-charcoal/85 hover:border-slate'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      {swatch && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-hairline shrink-0"
                          style={{ backgroundColor: swatch }}
                        />
                      )}
                      <span className="truncate">{variant}</span>
                    </span>
                    {tier ? (
                      <span className="text-xs font-medium text-muted tabular-nums shrink-0">
                        {formatINR(tier.price)}
                      </span>
                    ) : (
                      active && <Check className="w-3.5 h-3.5 text-charcoal shrink-0" />
                    )}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="flex items-center justify-between pt-4 border-t border-hairline">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal block">
                Quantity
              </span>
              <span className="text-[11px] text-muted">Up to 10 units per variant</span>
            </div>
            <div className="inline-flex items-center border border-hairline">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="w-9 h-9 flex items-center justify-center hover:bg-frost disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-9 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
                disabled={qty >= 10}
                aria-label="Increase quantity"
                className="w-9 h-9 flex items-center justify-center hover:bg-frost disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-[11px] text-muted bg-snow px-3.5 py-2.5 border border-hairline">
            Eligible for 60-minute Mumbai delivery. Free shipping above ₹999.
          </p>
        </div>

        <div className="p-5 border-t border-hairline bg-canvas">
          <button
            type="button"
            onClick={() => {
              onAdd(product, selectedVariant, qty)
              onClose()
            }}
            className="w-full min-h-[48px] bg-charcoal text-canvas text-xs font-bold uppercase tracking-[0.14em] hover:bg-burgundy transition-colors cursor-pointer tabular-nums"
          >
            Add to bag · {formatINR(price * qty)}
          </button>
        </div>
      </div>
    </div>
  )
}
