import { Heart } from 'lucide-react'
import { useState } from 'react'
import { getDiscountPercent, getVariantPricing } from '../data/products'
import { formatINR } from '../utils/format'

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
  onOpenDrawer,
}) {
  const [selectedVariant, setSelectedVariant] = useState(
    product.defaultVariant || product.variants[0]
  )

  const { price, mrp } = getVariantPricing(product, selectedVariant)
  const discount = getDiscountPercent(price, mrp)
  const isClothing = product.category === 'Clothing'
  const isMakeup = product.category === 'Makeup'
  const isPerfume = product.category === 'Perfumes'

  return (
    <article className="group flex flex-col">
      {/* Borderless 3:4 portrait studio frame */}
      <div className="relative aspect-[3/4] bg-frost overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenDrawer(product, selectedVariant)}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`View options for ${product.brand} ${product.name}`}
        >
          <img
            src={product.image}
            alt={`${product.brand} ${product.name}`}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
              isClothing ? 'object-top' : 'object-center'
            }`}
          />
        </button>

        {/* Wishlist toggle — Myntra top-right heart */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-canvas/90 hover:bg-canvas flex items-center justify-center transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-burgundy text-burgundy' : 'text-charcoal'
            }`}
            strokeWidth={1.7}
          />
        </button>

        {/* Subtle desktop hover Quick-Add strip (Myntra pattern) */}
        <div className="hidden sm:block absolute inset-x-0 bottom-0 bg-canvas/95 backdrop-blur-[2px] border-t border-hairline px-2.5 py-2.5 translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-200">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted text-center mb-1.5">
            Quick add · {isClothing ? 'size' : isMakeup ? 'shade' : 'volume'}
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {product.variants.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => onQuickAdd(product, v)}
                className="min-w-[30px] h-7 px-2 border border-hairline text-[11px] font-medium text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-canvas transition-colors cursor-pointer"
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Borderless crisp Myntra-style metadata stack */}
      <div className="pt-2.5 flex flex-col flex-1 gap-1">
        <p className="text-[12px] font-bold text-charcoal uppercase tracking-[0.04em] truncate">
          {product.brand}
        </p>
        <button
          type="button"
          onClick={() => onOpenDrawer(product, selectedVariant)}
          className="text-left text-[13px] text-muted hover:text-charcoal transition-colors truncate cursor-pointer"
        >
          {product.name}
        </button>

        <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5 tabular-nums pt-0.5">
          <span className="text-[14px] font-bold text-charcoal">{formatINR(price)}</span>
          {mrp > price && (
            <span className="text-[12px] text-slate line-through">{formatINR(mrp)}</span>
          )}
          {discount > 0 && (
            <span className="text-[11px] font-semibold text-burgundy">
              ({discount}% OFF)
            </span>
          )}
        </div>

        {/* Makeup shade swatches (Tira touch) or subtle volume / mobile add */}
        <div className="mt-1 flex items-center justify-between gap-2 min-h-[24px]">
          {isMakeup && product.swatches ? (
            <div className="flex items-center gap-1.5" role="group" aria-label="Choose shade">
              {product.variants.map((shade) => {
                const active = selectedVariant === shade
                return (
                  <button
                    key={shade}
                    type="button"
                    onClick={() => setSelectedVariant(shade)}
                    title={shade}
                    aria-label={shade}
                    aria-pressed={active}
                    className={`w-4 h-4 rounded-full cursor-pointer transition-transform ${
                      active ? 'ring-1 ring-offset-2 ring-charcoal scale-105' : 'ring-1 ring-hairline'
                    }`}
                    style={{ backgroundColor: product.swatches[shade] }}
                  />
                )
              })}
              <span className="text-[11px] text-muted truncate ml-1 hidden sm:inline">
                {selectedVariant}
              </span>
            </div>
          ) : isPerfume ? (
            <p className="text-[11px] text-muted tabular-nums">
              {product.variants.join(' · ')}
            </p>
          ) : (
            <p className="text-[11px] text-muted">
              {product.variants.length} sizes
            </p>
          )}

          <button
            type="button"
            onClick={() => onOpenDrawer(product, selectedVariant)}
            className="sm:hidden text-[11px] font-semibold uppercase tracking-wider text-burgundy underline underline-offset-2 cursor-pointer shrink-0 min-h-[30px]"
          >
            + Add
          </button>
        </div>
      </div>
    </article>
  )
}
