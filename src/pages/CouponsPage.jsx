import { ArrowLeft, Check, ChevronDown, ChevronUp, Copy, Lock, Tag } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/useStore'
import { formatINR } from '../utils/format'
import { evaluateCoupon } from '../utils/pricing'

function CouponRow({
  coupon,
  evaluation,
  isApplied,
  isBestOffer,
  onApply,
  onRemove,
  onCopy,
}) {
  const [openTerms, setOpenTerms] = useState(false)
  const { eligible, discount, reason } = evaluation
  const scopeLabel = coupon.category === 'All' ? 'All items' : `${coupon.category} only`

  return (
    <article
      className={`border p-4 sm:p-5 transition-colors ${
        eligible
          ? 'bg-canvas border-dashed border-slate/70'
          : 'bg-snow border-hairline opacity-80'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-1 border border-dashed text-xs font-bold tracking-[0.1em] uppercase ${
                eligible
                  ? 'border-charcoal text-charcoal bg-snow'
                  : 'border-slate/50 text-muted bg-frost'
              }`}
            >
              {coupon.code}
            </span>

            <button
              type="button"
              onClick={() => onCopy(coupon.code)}
              aria-label={`Copy coupon ${coupon.code}`}
              className="p-1 text-muted hover:text-charcoal cursor-pointer"
              title="Copy code"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>

            <span className="px-2 py-0.5 bg-frost text-muted text-[10px] font-semibold uppercase tracking-wider">
              {scopeLabel}
            </span>

            {isBestOffer && eligible && (
              <span className="px-2 py-0.5 bg-pine-bg text-pine text-[10px] font-bold uppercase tracking-wider">
                Best offer
              </span>
            )}

            {isApplied && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-charcoal text-canvas text-[10px] font-bold uppercase tracking-wider">
                <Check className="w-3 h-3" />
                Applied
              </span>
            )}
          </div>

          <div>
            <h3 className="text-base font-bold text-charcoal">{coupon.title}</h3>
            <p className="text-xs text-muted mt-0.5 leading-relaxed">{coupon.description}</p>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted tabular-nums">
            <span>
              Min {coupon.category === 'All' ? 'bag' : coupon.category}:{' '}
              {formatINR(coupon.minOrder)}
            </span>
            <span>Valid till {coupon.expiryLabel}</span>
            <span>
              {coupon.type === 'flat'
                ? 'Flat discount'
                : `${coupon.value}% off (cap ${formatINR(coupon.maxDiscount)})`}
            </span>
          </div>

          {!eligible && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{reason}</span>
            </p>
          )}

          <div>
            <button
              type="button"
              onClick={() => setOpenTerms((v) => !v)}
              aria-expanded={openTerms}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-charcoal/80 hover:text-charcoal underline underline-offset-2 cursor-pointer"
            >
              <span>{openTerms ? 'Hide T&C' : 'View T&C'}</span>
              {openTerms ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {openTerms && (
              <ul className="mt-2 pl-4 list-disc space-y-1 text-xs text-muted">
                {coupon.terms.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-hairline">
          <div className="sm:text-right tabular-nums">
            <span className="text-[10px] uppercase tracking-wider text-muted block">
              {eligible ? 'Save' : 'Up to'}
            </span>
            <span
              className={`text-lg font-bold ${eligible ? 'text-pine' : 'text-slate'}`}
            >
              {formatINR(eligible ? discount : coupon.maxDiscount)}
            </span>
          </div>

          {isApplied ? (
            <button
              type="button"
              onClick={onRemove}
              className="min-w-[96px] min-h-[38px] px-4 border border-burgundy text-burgundy text-[11px] font-bold uppercase tracking-wider hover:bg-burgundy-bg cursor-pointer"
            >
              Remove
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onApply(coupon.code)}
              disabled={!eligible}
              className="min-w-[96px] min-h-[38px] px-4 bg-charcoal text-canvas text-[11px] font-bold uppercase tracking-wider hover:bg-burgundy transition-colors cursor-pointer disabled:bg-frost disabled:text-slate disabled:cursor-not-allowed"
            >
              Apply
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export function CouponsPage() {
  const { bag, coupons, totals, appliedCoupon, applyCouponByCode, removeCoupon, showToast } =
    useStore()
  const navigate = useNavigate()
  const [codeInput, setCodeInput] = useState('')
  const [error, setError] = useState('')

  const { available, unavailable, bestCode } = useMemo(() => {
    const avail = []
    const unavail = []
    let best = null
    let maxSave = 0

    for (const coupon of coupons) {
      const evaluation = evaluateCoupon(coupon, bag)
      const entry = { coupon, evaluation }
      if (evaluation.eligible) {
        avail.push(entry)
        if (evaluation.discount > maxSave) {
          maxSave = evaluation.discount
          best = coupon.code
        }
      } else {
        unavail.push(entry)
      }
    }

    avail.sort((a, b) => b.evaluation.discount - a.evaluation.discount)
    unavail.sort((a, b) => a.evaluation.shortfall - b.evaluation.shortfall)
    return { available: avail, unavailable: unavail, bestCode: best }
  }, [coupons, bag])

  const handleApply = (code) => {
    const result = applyCouponByCode(code)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError('')
    navigate('/bag')
  }

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      showToast(`Copied code ${code}.`)
    } catch {
      showToast(`Code: ${code}`)
    }
  }

  return (
    <main className="max-w-[700px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
      <div className="mb-6 pb-4 border-b border-hairline flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <Link
            to="/bag"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-charcoal mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to bag
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal">
            Apply Coupon
          </h1>
        </div>
        <p className="text-xs text-muted tabular-nums">
          Bag subtotal:{' '}
          <strong className="text-charcoal">{formatINR(totals.itemSubtotal)}</strong>
        </p>
      </div>

      {/* Manual entry input */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleApply(codeInput)
        }}
        className="mb-8 space-y-2"
        noValidate
      >
        <label htmlFor="manual-coupon" className="sr-only">
          Enter coupon code
        </label>
        <div className="flex border border-hairline focus-within:border-charcoal bg-canvas">
          <span className="inline-flex items-center pl-3 text-muted">
            <Tag className="w-4 h-4" />
          </span>
          <input
            id="manual-coupon"
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value.toUpperCase())
              if (error) setError('')
            }}
            placeholder="Enter coupon code (e.g. WEAR15)"
            className="flex-1 min-h-[46px] px-3 text-sm uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal bg-transparent outline-none"
            aria-invalid={Boolean(error)}
          />
          <button
            type="submit"
            className="px-5 text-xs font-bold uppercase tracking-[0.14em] text-burgundy hover:bg-burgundy-bg transition-colors cursor-pointer shrink-0 border-l border-hairline"
          >
            Apply
          </button>
        </div>
        {error ? (
          <p role="alert" className="text-xs text-burgundy font-medium">
            {error}
          </p>
        ) : (
          <p className="text-[11px] text-muted">
            Category coupons (Clothing, Makeup, Perfumes) check only items from that category.
          </p>
        )}
      </form>

      {/* Available */}
      <section className="space-y-3.5 mb-8" aria-label="Available coupons">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-charcoal">
            Available for your bag ({available.length})
          </h2>
          {appliedCoupon && (
            <button
              type="button"
              onClick={removeCoupon}
              className="text-xs text-burgundy font-semibold hover:underline cursor-pointer"
            >
              Remove {appliedCoupon.code}
            </button>
          )}
        </div>

        {available.length === 0 ? (
          <p className="p-4 border border-dashed border-hairline bg-snow text-xs text-muted leading-relaxed">
            No coupons are unlocked yet. Check the requirements below or{' '}
            <Link to="/" className="text-burgundy underline font-semibold">
              keep shopping
            </Link>
            .
          </p>
        ) : (
          available.map(({ coupon, evaluation }) => (
            <CouponRow
              key={coupon.code}
              coupon={coupon}
              evaluation={evaluation}
              isApplied={appliedCoupon?.code === coupon.code}
              isBestOffer={coupon.code === bestCode}
              onApply={handleApply}
              onRemove={removeCoupon}
              onCopy={handleCopy}
            />
          ))
        )}
      </section>

      {/* Not eligible */}
      <section className="space-y-3.5" aria-label="Unavailable coupons">
        <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
          Not eligible ({unavailable.length})
        </h2>
        {unavailable.map(({ coupon, evaluation }) => (
          <CouponRow
            key={coupon.code}
            coupon={coupon}
            evaluation={evaluation}
            isApplied={false}
            isBestOffer={false}
            onApply={handleApply}
            onRemove={removeCoupon}
            onCopy={handleCopy}
          />
        ))}
      </section>
    </main>
  )
}
