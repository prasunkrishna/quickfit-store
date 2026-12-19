import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Plus,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AddressModal } from '../components/AddressModal'
import { EmptyState } from '../components/EmptyState'
import { OrderSummary } from '../components/OrderSummary'
import { useStore } from '../context/useStore'
import { ALL_BANKS, DELIVERY_SLOTS, POPULAR_BANKS } from '../data/coupons'
import {
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  formatINR,
  generateOrderId,
  isValidExpiry,
  isValidUpiId,
  passesLuhn,
} from '../utils/format'
import { COD_LIMIT } from '../utils/pricing'

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm']

const SAVED_MOCK_CARD = {
  network: 'Visa',
  last4: '4242',
  holder: 'PRASUN KRISHNA',
  expiry: '08/29',
}

export function CheckoutPage() {
  const {
    bag,
    totals,
    appliedCoupon,
    removeCoupon,
    addresses,
    selectedAddress,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    selectedSlot,
    selectedSlotId,
    setSelectedSlotId,
    lastPaymentMethod,
    setLastPaymentMethod,
    completeOrder,
  } = useStore()

  const navigate = useNavigate()

  const [addressPickerOpen, setAddressPickerOpen] = useState(false)
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false)

  const [selectedMethod, setSelectedMethod] = useState(() =>
    lastPaymentMethod === 'cod' && !totals.codAllowed ? 'upi' : lastPaymentMethod || 'upi'
  )
  // Derive active method cleanly so COD disables without a cascading effect
  const activeMethod = selectedMethod === 'cod' && !totals.codAllowed ? 'upi' : selectedMethod

  // UPI
  const [upiApp, setUpiApp] = useState('Google Pay')
  const [upiId, setUpiId] = useState('')
  const [upiTouched, setUpiTouched] = useState(false)

  // Card (never persisted)
  const [useSavedCard, setUseSavedCard] = useState(false)
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [cardName, setCardName] = useState('')
  const [cardTouched, setCardTouched] = useState({})

  // Net banking
  const [bankId, setBankId] = useState('HDFC')

  // Processing & mock decline
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentError, setPaymentError] = useState(null)
  const processingRef = useRef(false)
  const timerRef = useRef(null)
  const errorRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const cardDigits = cardNumber.replace(/\D/g, '')
  const cardNetwork = detectCardNetwork(cardDigits)
  const cardNumberValid = cardDigits.length >= 13 && passesLuhn(cardDigits)
  const cardExpiryValid = isValidExpiry(cardExpiry)
  const cardCvvValid = /^\d{3,4}$/.test(cardCvv)
  const cardNameValid = cardName.trim().length >= 2
  const upiValid = isValidUpiId(upiId)

  const paymentValid = useMemo(() => {
    if (!selectedAddress) return false
    if (activeMethod === 'upi') return upiValid
    if (activeMethod === 'card') {
      if (useSavedCard) return /^\d{3,4}$/.test(cardCvv)
      return cardNumberValid && cardExpiryValid && cardCvvValid && cardNameValid
    }
    if (activeMethod === 'netbanking') return Boolean(bankId)
    if (activeMethod === 'cod') return totals.codAllowed
    return false
  }, [
    selectedAddress,
    activeMethod,
    upiValid,
    useSavedCard,
    cardCvv,
    cardNumberValid,
    cardExpiryValid,
    cardCvvValid,
    cardNameValid,
    bankId,
    totals.codAllowed,
  ])

  if (bag.length === 0) {
    return (
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-10">
        <EmptyState
          icon={CreditCard}
          title="Nothing to check out"
          description="Add clothing, makeup, or fragrance to your bag before choosing an address and payment method."
          actionLabel="Go to shop"
          actionTo="/"
        />
      </main>
    )
  }

  const getPaymentLabel = () => {
    if (activeMethod === 'upi') return `UPI (${upiApp}) · ${upiId.trim()}`
    if (activeMethod === 'card') {
      if (useSavedCard) return `${SAVED_MOCK_CARD.network} ending ${SAVED_MOCK_CARD.last4}`
      return `${cardNetwork || 'Card'} ending ${cardDigits.slice(-4)}`
    }
    if (activeMethod === 'netbanking') {
      const bank = ALL_BANKS.find((b) => b.id === bankId)
      return `Net Banking · ${bank?.label || bankId}`
    }
    return 'Cash on Delivery'
  }

  const handlePay = () => {
    if (!paymentValid || processingRef.current || isProcessing) return
    processingRef.current = true
    setPaymentError(null)
    setIsProcessing(true)
    setLastPaymentMethod(activeMethod)

    const shouldFail = activeMethod === 'upi' && upiId.trim().toLowerCase() === 'fail@upi'

    timerRef.current = setTimeout(() => {
      processingRef.current = false
      setIsProcessing(false)

      if (shouldFail) {
        setPaymentError({
          title: 'UPI payment declined (simulated)',
          detail:
            'fail@upi simulates a failed payment so you can verify recovery. Your bag and coupon are safe — update the UPI ID or switch payment method to retry.',
        })
        setTimeout(() => {
          errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }, 40)
        return
      }

      completeOrder({
        id: generateOrderId(),
        createdAt: new Date().toISOString(),
        paymentMethod: getPaymentLabel(),
        address: selectedAddress,
        slot: selectedSlot,
        couponCode: appliedCoupon?.code || null,
        items: bag.map(({ key, productId, brand, name, image, category, variant, qty, price, mrp }) => ({
          key,
          productId,
          brand,
          name,
          image,
          category,
          variant,
          qty,
          price,
          mrp,
        })),
        totals: { ...totals },
      })
      navigate('/success')
    }, 1400)
  }

  const methodTabs = [
    { id: 'upi', label: 'UPI', sub: 'GPay, PhonePe, Paytm', icon: Smartphone, disabled: false },
    { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard, disabled: false },
    { id: 'netbanking', label: 'Net Banking', sub: '12 Indian banks', icon: Building2, disabled: false },
    {
      id: 'cod',
      label: 'Cash on Delivery',
      sub: totals.codAllowed ? 'Pay at doorstep' : `Only under ${formatINR(COD_LIMIT)}`,
      icon: Banknote,
      disabled: !totals.codAllowed,
    },
  ]

  const inputCls = (err) =>
    `w-full min-h-[42px] px-3 bg-canvas border text-sm text-charcoal placeholder:text-slate ${
      err ? 'border-burgundy bg-burgundy-bg/40' : 'border-hairline focus:border-charcoal'
    }`

  return (
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-6">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-hairline">
        <div>
          <Link
            to="/bag"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-charcoal mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to bag
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal">
            Checkout &amp; Payment
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-pine self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          Mocked payment · No real charges
        </span>
      </div>

      {/* Processing overlay — blocks double-taps */}
      {isProcessing && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/55 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="alertdialog"
          aria-live="assertive"
          aria-label="Processing mocked payment"
        >
          <div className="bg-canvas border border-hairline p-8 max-w-sm w-full text-center space-y-3">
            <Loader2 className="w-9 h-9 mx-auto text-burgundy animate-spin" />
            <h2 className="font-serif text-2xl font-medium text-charcoal">Confirming your order…</h2>
            <p className="text-xs text-muted tabular-nums">
              Simulating payment of <strong className="text-charcoal">{formatINR(totals.amountPayable)}</strong>.
              Please wait a moment.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Mock decline banner */}
          {paymentError && (
            <div
              ref={errorRef}
              role="alert"
              className="p-4 bg-burgundy-bg border border-burgundy/40 space-y-3 animate-fade-in"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-burgundy shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-burgundy">{paymentError.title}</h2>
                  <p className="text-xs text-charcoal/90 mt-1 leading-relaxed">
                    {paymentError.detail}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUpiId('prasun@okaxis')
                    setPaymentError(null)
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[36px] bg-charcoal text-canvas text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Use prasun@okaxis &amp; retry
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMethod('netbanking')
                    setPaymentError(null)
                  }}
                  className="px-3.5 min-h-[36px] bg-canvas text-charcoal border border-hairline text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Switch to Net Banking
                </button>
              </div>
            </div>
          )}

          {/* Delivery address */}
          <section className="bg-canvas border border-hairline p-5 space-y-4" aria-label="Delivery address">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-hairline">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-burgundy shrink-0" />
                <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-charcoal whitespace-nowrap">
                  Delivery address
                </h2>
              </div>
              <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] font-bold uppercase tracking-wider shrink-0">
                <button
                  type="button"
                  onClick={() => setAddressPickerOpen((v) => !v)}
                  className="text-charcoal hover:text-burgundy underline underline-offset-2 cursor-pointer whitespace-nowrap"
                >
                  {addressPickerOpen ? 'Done' : 'Change'}
                </button>
                <button
                  type="button"
                  onClick={() => setAddressModalOpen(true)}
                  className="inline-flex items-center gap-0.5 sm:gap-1 text-burgundy hover:underline cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  Add new
                </button>
              </div>
            </div>

            {!addressPickerOpen && selectedAddress ? (
              <div className="flex items-start justify-between gap-3 text-sm">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="text-charcoal">{selectedAddress.name}</strong>
                    <span className="px-2 py-0.5 rounded-full border border-pine/40 bg-pine-bg text-pine text-[10px] font-bold uppercase">
                      {selectedAddress.label}
                    </span>
                  </div>
                  <p className="text-muted text-xs leading-relaxed">
                    {selectedAddress.line1}, {selectedAddress.city}, {selectedAddress.state} –{' '}
                    <span className="text-charcoal font-medium tabular-nums">
                      {selectedAddress.pincode}
                    </span>
                  </p>
                  <p className="text-xs text-muted tabular-nums">
                    Mobile: <span className="text-charcoal">+91 {selectedAddress.phone}</span>
                  </p>
                </div>
                <Check className="w-4 h-4 text-pine shrink-0 mt-1" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const active = addr.id === selectedAddressId
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddressId(addr.id)
                        setAddressPickerOpen(false)
                      }}
                      className={`p-3.5 text-left border cursor-pointer space-y-1 transition-colors ${
                        active
                          ? 'border-charcoal bg-snow'
                          : 'border-hairline hover:border-slate'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-hairline bg-canvas text-charcoal">
                          {addr.label}
                        </span>
                        {active && <Check className="w-4 h-4 text-pine" />}
                      </div>
                      <p className="font-semibold text-sm text-charcoal">{addr.name}</p>
                      <p className="text-xs text-muted leading-snug">
                        {addr.line1}, {addr.city} – {addr.pincode}
                      </p>
                    </button>
                  )
                })}
              </div>
            )}

            <fieldset className="pt-3 border-t border-hairline">
              <legend className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted flex items-center gap-1.5 mb-2.5">
                <Clock className="w-3.5 h-3.5" />
                Delivery slot
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {DELIVERY_SLOTS.map((slot) => {
                  const active = selectedSlotId === slot.id
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      aria-pressed={active}
                      className={`px-3 py-2.5 text-left border cursor-pointer transition-colors ${
                        active
                          ? 'border-charcoal bg-snow text-charcoal'
                          : 'border-hairline text-muted hover:border-slate'
                      }`}
                    >
                      <p className={`text-xs font-semibold ${active ? 'text-charcoal' : ''}`}>
                        {slot.label}
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">{slot.detail}</p>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </section>

          {/* Myntra-inspired vertical left tab payment container */}
          <section className="bg-canvas border border-hairline" aria-label="Choose payment mode">
            <div className="px-4 sm:px-5 py-3.5 border-b border-hairline flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 bg-snow">
              <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-charcoal">
                Choose payment mode
              </h2>
              <span className="text-[10px] sm:text-[11px] text-muted whitespace-nowrap">
                Simulated · Never saved
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left vertical rail on desktop */}
              <div
                className="md:col-span-4 bg-snow md:border-r border-b md:border-b-0 border-hairline divide-y divide-hairline"
                role="radiogroup"
                aria-label="Payment options"
              >
                {methodTabs.map((tab) => {
                  const Icon = tab.icon
                  const active = activeMethod === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={tab.disabled}
                      onClick={() => {
                        setSelectedMethod(tab.id)
                        setPaymentError(null)
                      }}
                      className={`w-full px-4 py-4 text-left flex items-center gap-3 transition-colors border-l-[3px] ${
                        tab.disabled
                          ? 'opacity-50 cursor-not-allowed border-l-transparent bg-snow'
                          : active
                            ? 'bg-canvas border-l-burgundy text-charcoal cursor-pointer'
                            : 'border-l-transparent text-muted hover:text-charcoal hover:bg-frost/70 cursor-pointer'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-burgundy' : ''}`} />
                      <div className="min-w-0">
                        <p className={`text-xs font-bold ${active ? 'text-charcoal' : ''}`}>
                          {tab.label}
                        </p>
                        <p className="text-[11px] text-muted">{tab.sub}</p>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Right payment panel */}
              <div className="md:col-span-8 p-5 space-y-5">
                {activeMethod === 'upi' && (
                  <div className="space-y-4 animate-fade-in">
                    <fieldset>
                      <legend className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted mb-2">
                        Pay using UPI app
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {UPI_APPS.map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setUpiApp(app)}
                            aria-pressed={upiApp === app}
                            className={`min-h-[38px] px-4 border text-xs font-semibold cursor-pointer transition-colors ${
                              upiApp === app
                                ? 'border-charcoal bg-charcoal text-canvas'
                                : 'border-hairline text-charcoal hover:border-slate'
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <div>
                      <label htmlFor="upi-id" className="block text-[11px] font-bold uppercase tracking-[0.1em] text-muted mb-1.5">
                        Enter UPI ID
                      </label>
                      <input
                        id="upi-id"
                        type="text"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value)
                          if (paymentError) setPaymentError(null)
                        }}
                        onBlur={() => setUpiTouched(true)}
                        placeholder="yourname@okaxis"
                        className={inputCls(upiTouched && !upiValid)}
                        aria-invalid={upiTouched && !upiValid}
                      />
                      {upiTouched && !upiValid && (
                        <p className="text-xs text-burgundy mt-1">
                          Enter a valid UPI ID (e.g. name@okaxis, phone@ybl).
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px] text-muted">
                        <span>Quick test:</span>
                        <button
                          type="button"
                          onClick={() => {
                            setUpiId('prasun@okaxis')
                            setUpiTouched(true)
                          }}
                          className="px-2 py-0.5 bg-frost hover:bg-hairline text-charcoal cursor-pointer"
                        >
                          prasun@okaxis
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUpiId('fail@upi')
                            setUpiTouched(true)
                          }}
                          className="px-2 py-0.5 bg-burgundy-bg border border-burgundy/30 text-burgundy cursor-pointer"
                        >
                          fail@upi (simulate decline)
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeMethod === 'card' && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setUseSavedCard((v) => !v)
                          setCardCvv('')
                        }}
                        className={`min-h-[36px] px-3 border text-xs font-semibold cursor-pointer ${
                          useSavedCard
                            ? 'border-pine bg-pine-bg text-pine'
                            : 'border-hairline text-charcoal hover:border-slate'
                        }`}
                      >
                        {useSavedCard ? '✓ Saved card selected' : 'Use saved Visa •••• 4242'}
                      </button>

                      <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                        {['Visa', 'Mastercard', 'RuPay'].map((net) => (
                          <span
                            key={net}
                            className={`px-1.5 py-0.5 border ${
                              (useSavedCard ? SAVED_MOCK_CARD.network : cardNetwork) === net
                                ? 'border-charcoal bg-charcoal text-canvas'
                                : 'border-hairline text-slate'
                            }`}
                          >
                            {net}
                          </span>
                        ))}
                      </div>
                    </div>

                    {useSavedCard ? (
                      <div className="space-y-3">
                        <div className="p-3 bg-snow border border-hairline flex items-center justify-between text-xs">
                          <div>
                            <p className="font-bold text-charcoal tabular-nums">
                              {SAVED_MOCK_CARD.network} •••• •••• •••• {SAVED_MOCK_CARD.last4}
                            </p>
                            <p className="text-muted mt-0.5">
                              {SAVED_MOCK_CARD.holder} · Exp {SAVED_MOCK_CARD.expiry}
                            </p>
                          </div>
                          <CreditCard className="w-5 h-5 text-slate shrink-0" />
                        </div>
                        <div className="max-w-[130px]">
                          <label htmlFor="saved-cvv" className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                            CVV
                          </label>
                          <input
                            id="saved-cvv"
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder="123"
                            className={`${inputCls(false)} tabular-nums`}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label htmlFor="card-num" className="text-[11px] font-bold uppercase tracking-wider text-muted">
                              Card number
                            </label>
                            {cardNetwork && (
                              <span className="text-[11px] font-semibold text-pine">
                                Detected: {cardNetwork}
                              </span>
                            )}
                          </div>
                          <input
                            id="card-num"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            onBlur={() => setCardTouched((t) => ({ ...t, num: true }))}
                            placeholder="4111 1111 1111 1111"
                            className={`${inputCls(cardTouched.num && !cardNumberValid)} tabular-nums tracking-wider`}
                          />
                          {cardTouched.num && !cardNumberValid && (
                            <p className="text-xs text-burgundy mt-1">
                              Enter a valid 13–16 digit card number (Luhn verified).
                            </p>
                          )}
                          <div className="flex flex-wrap gap-1.5 mt-2 text-[10px]">
                            <span className="text-muted self-center mr-1">Test cards:</span>
                            {[
                              { label: 'Visa', num: '4111111111111111' },
                              { label: 'Mastercard', num: '5500000000000004' },
                              { label: 'RuPay', num: '6070941111111115' },
                            ].map((tc) => (
                              <button
                                key={tc.label}
                                type="button"
                                onClick={() => {
                                  setCardNumber(formatCardNumber(tc.num))
                                  setCardTouched((t) => ({ ...t, num: true }))
                                }}
                                className="px-2 py-0.5 bg-frost hover:bg-hairline text-charcoal cursor-pointer"
                              >
                                {tc.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="card-exp" className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                              Expiry (MM/YY)
                            </label>
                            <input
                              id="card-exp"
                              type="text"
                              inputMode="numeric"
                              autoComplete="off"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                              onBlur={() => setCardTouched((t) => ({ ...t, exp: true }))}
                              placeholder="09/29"
                              className={`${inputCls(cardTouched.exp && !cardExpiryValid)} tabular-nums`}
                            />
                            {cardTouched.exp && !cardExpiryValid && (
                              <p className="text-xs text-burgundy mt-1">Future MM/YY required.</p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="card-cvv" className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                              CVV
                            </label>
                            <input
                              id="card-cvv"
                              type="password"
                              inputMode="numeric"
                              autoComplete="off"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                              onBlur={() => setCardTouched((t) => ({ ...t, cvv: true }))}
                              placeholder="123"
                              className={`${inputCls(cardTouched.cvv && !cardCvvValid)} tabular-nums`}
                            />
                            {cardTouched.cvv && !cardCvvValid && (
                              <p className="text-xs text-burgundy mt-1">3 or 4 digits.</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="card-name" className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                            Name on card
                          </label>
                          <input
                            id="card-name"
                            type="text"
                            autoComplete="off"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            onBlur={() => setCardTouched((t) => ({ ...t, name: true }))}
                            placeholder="Prasun Krishna"
                            className={inputCls(cardTouched.name && !cardNameValid)}
                          />
                          {cardTouched.name && !cardNameValid && (
                            <p className="text-xs text-burgundy mt-1">Enter cardholder name.</p>
                          )}
                        </div>
                      </div>
                    )}
                    <p className="text-[11px] text-muted">
                      Demo only — card fields are never saved or sent anywhere.
                    </p>
                  </div>
                )}

                {activeMethod === 'netbanking' && (
                  <div className="space-y-4 animate-fade-in">
                    <fieldset>
                      <legend className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted mb-2">
                        Popular banks
                      </legend>
                      <div className="grid grid-cols-2 gap-2">
                        {POPULAR_BANKS.map((bank) => (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => setBankId(bank.id)}
                            aria-pressed={bankId === bank.id}
                            className={`min-h-[40px] px-3 border text-xs font-semibold cursor-pointer transition-colors ${
                              bankId === bank.id
                                ? 'border-charcoal bg-charcoal text-canvas'
                                : 'border-hairline text-charcoal hover:border-slate'
                            }`}
                          >
                            {bank.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <div>
                      <label htmlFor="all-banks" className="block text-[11px] font-bold uppercase tracking-[0.1em] text-muted mb-1.5">
                        Other banks
                      </label>
                      <select
                        id="all-banks"
                        value={bankId}
                        onChange={(e) => setBankId(e.target.value)}
                        className={`${inputCls(false)} cursor-pointer`}
                      >
                        {ALL_BANKS.map((bank) => (
                          <option key={bank.id} value={bank.id}>
                            {bank.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {activeMethod === 'cod' && (
                  <div className="space-y-1.5 animate-fade-in">
                    <p className="text-sm font-semibold text-charcoal tabular-nums">
                      Pay {formatINR(totals.amountPayable)} on delivery
                    </p>
                    <p className="text-xs text-muted leading-relaxed">
                      Cash or UPI scan accepted at your doorstep. Available strictly for orders
                      under {formatINR(COD_LIMIT)}.
                    </p>
                  </div>
                )}

                {/* Desktop Pay button */}
                <div className="hidden lg:block pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={handlePay}
                    disabled={!paymentValid || isProcessing}
                    className="w-full min-h-[48px] bg-charcoal text-canvas text-xs font-bold uppercase tracking-[0.14em] hover:bg-burgundy transition-colors cursor-pointer disabled:bg-hairline disabled:text-muted disabled:cursor-not-allowed tabular-nums"
                  >
                    {activeMethod === 'cod'
                      ? `Place COD order · ${formatINR(totals.amountPayable)}`
                      : `Pay ${formatINR(totals.amountPayable)}`}
                  </button>
                  {!paymentValid && (
                    <p className="text-[11px] text-muted text-center">
                      Complete the selected payment details to enable checkout.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Desktop sticky right Order Summary */}
        <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-[116px]" aria-label="Order summary">
          <OrderSummary
            totals={totals}
            appliedCoupon={appliedCoupon}
            onRemoveCoupon={removeCoupon}
            showItemsPreview
            bag={bag}
          />
        </aside>
      </div>

      {/* Mobile sticky summary & Pay bar inside <main> (stays above Footer!) */}
      <div className="lg:hidden sticky bottom-0 -mx-4 sm:-mx-6 mt-6 z-30 bg-canvas border-t border-hairline">
        {mobileSummaryOpen && (
          <div className="px-4 py-3 bg-snow border-b border-hairline">
            <dl className="space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="text-muted">Total MRP ({totals.itemCount} items)</dt>
                <dd>{formatINR(totals.totalMrp)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Discount on MRP</dt>
                <dd className="text-pine">−{formatINR(totals.productDiscount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">
                  Coupon {appliedCoupon ? `(${appliedCoupon.code})` : ''}
                </dt>
                <dd className="text-pine">
                  {totals.couponDiscount > 0 ? `−${formatINR(totals.couponDiscount)}` : formatINR(0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd>{totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}</dd>
              </div>
            </dl>
          </div>
        )}
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((v) => !v)}
            className="text-left cursor-pointer"
            aria-expanded={mobileSummaryOpen}
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
              Payable{' '}
              {mobileSummaryOpen ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronUp className="w-3 h-3" />
              )}
            </span>
            <p className="font-bold text-base text-charcoal tabular-nums">
              {formatINR(totals.amountPayable)}
            </p>
          </button>
          <button
            type="button"
            onClick={handlePay}
            disabled={!paymentValid || isProcessing}
            className="flex-1 max-w-[220px] min-h-[44px] px-4 bg-charcoal text-canvas text-xs font-bold uppercase tracking-[0.12em] cursor-pointer disabled:bg-hairline disabled:text-muted disabled:cursor-not-allowed tabular-nums"
          >
            {activeMethod === 'cod'
              ? `Place order · ${formatINR(totals.amountPayable)}`
              : `Pay ${formatINR(totals.amountPayable)}`}
          </button>
        </div>
      </div>

      {addressModalOpen && (
        <AddressModal onClose={() => setAddressModalOpen(false)} onSave={addAddress} />
      )}
    </main>
  )
}
