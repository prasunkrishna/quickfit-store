import { ArrowRight, CheckCircle2, Download, MapPin, Printer } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { useStore } from '../context/useStore'
import { formatDateTime, formatINR } from '../utils/format'

export function SuccessPage() {
  const { lastOrder, finishAndContinueShopping } = useStore()
  const navigate = useNavigate()

  if (!lastOrder) {
    return (
      <main className="max-w-[700px] mx-auto px-4 sm:px-6 pt-10">
        <EmptyState
          icon={CheckCircle2}
          title="No recent order"
          description="Complete a mocked checkout to see your order confirmation and receipt."
          actionLabel="Start shopping"
          actionTo="/"
        />
      </main>
    )
  }

  const handleContinue = () => {
    finishAndContinueShopping()
    navigate('/')
  }

  const handleDownloadReceipt = () => {
    const lines = [
      'QUICKFIT — MOCK ORDER RECEIPT',
      '================================',
      `Order ID: ${lastOrder.id}`,
      `Date: ${formatDateTime(lastOrder.createdAt)}`,
      `Payment: ${lastOrder.paymentMethod}`,
      `Estimated Delivery: ${lastOrder.slot?.etaText || 'Within 60 minutes today'}`,
      `Ship to: ${lastOrder.address.name}, ${lastOrder.address.line1}, ${lastOrder.address.city} - ${lastOrder.address.pincode}`,
      '',
      'ITEMS',
      ...lastOrder.items.map(
        (i) => `- ${i.brand} ${i.name} (${i.variant}) x${i.qty} = ${formatINR(i.price * i.qty)}`
      ),
      '',
      `Total MRP: ${formatINR(lastOrder.totals.totalMrp)}`,
      `Discount on MRP: -${formatINR(lastOrder.totals.productDiscount)}`,
      `Coupon${lastOrder.couponCode ? ` (${lastOrder.couponCode})` : ''}: -${formatINR(lastOrder.totals.couponDiscount)}`,
      `Delivery Fee: ${lastOrder.totals.deliveryFee === 0 ? 'FREE' : formatINR(lastOrder.totals.deliveryFee)}`,
      `TOTAL PAID: ${formatINR(lastOrder.totals.amountPayable)}`,
      '',
      'Simulated order for assignment demo. No real charge occurred.',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${lastOrder.id}-receipt.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="max-w-[660px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
      <section className="border border-hairline bg-canvas p-6 sm:p-10 space-y-7 animate-fade-in">
        {/* Calm editorial confirmation */}
        <div className="text-center space-y-4 pb-6 border-b border-hairline">
          <div className="w-16 h-16 mx-auto rounded-full border border-pine bg-pine-bg flex items-center justify-center animate-ring-in">
            <svg viewBox="0 0 28 28" className="w-7 h-7 text-pine" fill="none" aria-hidden="true">
              <path
                d="M6 14.5l5.2 5.2L22 9"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-check-draw"
              />
            </svg>
          </div>
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pine">
              Order confirmed (mocked)
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal">
              Thank you, {lastOrder.address.name.split(' ')[0]}.
            </h1>
            <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
              Your simulated order is confirmed. No real money was charged and no card details
              were stored.
            </p>
          </div>
        </div>

        {/* Metadata */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-snow p-4 border border-hairline text-xs tabular-nums">
          <div>
            <dt className="text-[10px] uppercase tracking-wider text-muted font-semibold">
              Order ID
            </dt>
            <dd className="text-sm font-bold text-charcoal mt-0.5">{lastOrder.id}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider text-muted font-semibold">
              Amount paid
            </dt>
            <dd className="text-sm font-bold text-pine mt-0.5">
              {formatINR(lastOrder.totals.amountPayable)}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider text-muted font-semibold">
              Payment method
            </dt>
            <dd className="text-sm text-charcoal font-medium mt-0.5">{lastOrder.paymentMethod}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider text-muted font-semibold">
              Date &amp; time
            </dt>
            <dd className="text-sm text-charcoal font-medium mt-0.5">
              {formatDateTime(lastOrder.createdAt)}
            </dd>
          </div>
          <div className="sm:col-span-2 pt-3 border-t border-hairline flex items-start gap-2">
            <MapPin className="w-4 h-4 text-burgundy shrink-0 mt-0.5" />
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-muted font-semibold">
                Estimated delivery · {lastOrder.slot?.etaText || 'Within 60 minutes today'}
              </dt>
              <dd className="text-xs text-charcoal mt-0.5 leading-relaxed">
                <strong>{lastOrder.address.name}</strong> — {lastOrder.address.line1},{' '}
                {lastOrder.address.city}, {lastOrder.address.state} – {lastOrder.address.pincode}
              </dd>
            </div>
          </div>
        </dl>

        {/* Items */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-charcoal mb-3">
            Items ordered ({lastOrder.totals.itemCount})
          </h2>
          <div className="divide-y divide-hairline border-t border-b border-hairline">
            {lastOrder.items.map((item) => (
              <div key={item.key} className="py-3 flex items-center gap-3.5">
                <img
                  src={item.image}
                  alt={item.name}
                  className={`w-12 h-16 bg-frost object-cover shrink-0 ${
                    item.category === 'Clothing' ? 'object-top' : 'object-center'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-charcoal">
                    {item.brand}
                  </p>
                  <p className="text-xs text-charcoal truncate">{item.name}</p>
                  <p className="text-[11px] text-muted">
                    {item.variant} · Qty {item.qty}
                  </p>
                </div>
                <span className="text-sm font-semibold text-charcoal tabular-nums shrink-0">
                  {formatINR(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Breakdown */}
        <dl className="space-y-2 text-xs tabular-nums">
          <div className="flex justify-between">
            <dt className="text-muted">Total MRP</dt>
            <dd className="text-charcoal">{formatINR(lastOrder.totals.totalMrp)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Discount on MRP</dt>
            <dd className="text-pine">−{formatINR(lastOrder.totals.productDiscount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">
              Coupon discount {lastOrder.couponCode ? `(${lastOrder.couponCode})` : ''}
            </dt>
            <dd className="text-pine">
              {lastOrder.totals.couponDiscount > 0
                ? `−${formatINR(lastOrder.totals.couponDiscount)}`
                : formatINR(0)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery fee</dt>
            <dd>
              {lastOrder.totals.deliveryFee === 0
                ? 'FREE'
                : formatINR(lastOrder.totals.deliveryFee)}
            </dd>
          </div>
          <div className="flex justify-between pt-2.5 border-t border-hairline text-sm font-bold text-charcoal">
            <dt>Total paid</dt>
            <dd>{formatINR(lastOrder.totals.amountPayable)}</dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1 no-print">
          <button
            type="button"
            onClick={handleContinue}
            className="flex-1 min-h-[46px] px-5 bg-charcoal text-canvas text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 hover:bg-burgundy transition-colors cursor-pointer"
          >
            Continue shopping
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleDownloadReceipt}
            className="min-h-[46px] px-4 border border-hairline text-charcoal text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:border-charcoal cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Receipt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[46px] px-4 border border-hairline text-charcoal text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:border-charcoal cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </section>
    </main>
  )
}
