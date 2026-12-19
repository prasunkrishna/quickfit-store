import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

const EMPTY = {
  label: 'Home',
  name: '',
  phone: '',
  line1: '',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '',
}

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Enter a recipient name.'
  if (!/^[6-9]\d{9}$/.test(form.phone.trim()))
    errors.phone = 'Enter a valid 10-digit Indian mobile number.'
  if (form.line1.trim().length < 8)
    errors.line1 = 'Include flat/building and street name.'
  if (form.city.trim().length < 2) errors.city = 'Enter a city.'
  if (form.state.trim().length < 2) errors.state = 'Enter a state.'
  if (!/^\d{6}$/.test(form.pincode.trim())) errors.pincode = 'Enter a 6-digit PIN code.'
  return errors
}

export function AddressModal({ onClose, onSave }) {
  const [form, setForm] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const errors = validate(form)
  const showError = (field) => (submitted || touched[field]) && errors[field]
  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length > 0) return
    onSave({
      label: form.label,
      name: form.name.trim(),
      phone: form.phone.trim(),
      line1: form.line1.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
    })
    onClose()
  }

  const inputCls = (err) =>
    `w-full min-h-[42px] px-3 bg-canvas border text-sm text-charcoal placeholder:text-slate ${
      err ? 'border-burgundy bg-burgundy-bg/40' : 'border-hairline focus:border-charcoal'
    }`

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-charcoal/45 backdrop-blur-[1px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-address-title"
    >
      <div
        className="w-full sm:max-w-lg bg-canvas border border-hairline max-h-[92vh] overflow-y-auto animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-hairline">
          <h2 id="add-address-title" className="text-sm font-bold uppercase tracking-[0.12em] text-charcoal">
            Add new address
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close address form"
            className="w-8 h-8 flex items-center justify-center hover:bg-frost rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          <fieldset>
            <legend className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted mb-2">
              Save address as
            </legend>
            <div className="flex gap-2">
              {['Home', 'Office', 'Other'].map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => update('label', lbl)}
                  className={`px-4 py-1.5 rounded-full border text-xs font-semibold cursor-pointer transition-colors ${
                    form.label === lbl
                      ? 'bg-charcoal text-canvas border-charcoal'
                      : 'bg-canvas text-charcoal border-hairline hover:border-slate'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="addr-name" className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
                Full name *
              </label>
              <input
                id="addr-name"
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                placeholder="e.g. Rohan Mehta"
                className={inputCls(showError('name'))}
              />
              {showError('name') && <p className="text-xs text-burgundy mt-1">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="addr-phone" className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
                Mobile number *
              </label>
              <input
                id="addr-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.phone}
                onChange={(e) => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                placeholder="10-digit number"
                className={`${inputCls(showError('phone'))} tabular-nums`}
              />
              {showError('phone') && <p className="text-xs text-burgundy mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="addr-line1" className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
              Address (House no., building, street) *
            </label>
            <input
              id="addr-line1"
              type="text"
              value={form.line1}
              onChange={(e) => update('line1', e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, line1: true }))}
              placeholder="Flat 4B, Linking Road, Bandra West"
              className={inputCls(showError('line1'))}
            />
            {showError('line1') && <p className="text-xs text-burgundy mt-1">{errors.line1}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="addr-city" className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
                City *
              </label>
              <input
                id="addr-city"
                type="text"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, city: true }))}
                className={inputCls(showError('city'))}
              />
              {showError('city') && <p className="text-xs text-burgundy mt-1">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="addr-state" className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
                State *
              </label>
              <input
                id="addr-state"
                type="text"
                value={form.state}
                onChange={(e) => update('state', e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, state: true }))}
                className={inputCls(showError('state'))}
              />
              {showError('state') && <p className="text-xs text-burgundy mt-1">{errors.state}</p>}
            </div>

            <div>
              <label htmlFor="addr-pin" className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
                PIN code *
              </label>
              <input
                id="addr-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={(e) => update('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                onBlur={() => setTouched((t) => ({ ...t, pincode: true }))}
                placeholder="400050"
                className={`${inputCls(showError('pincode'))} tabular-nums`}
              />
              {showError('pincode') && <p className="text-xs text-burgundy mt-1">{errors.pincode}</p>}
            </div>
          </div>

          <p className="text-[11px] text-muted">
            Mocked locally in your browser — please don&apos;t enter sensitive details.
          </p>

          <button
            type="submit"
            className="w-full min-h-[46px] bg-charcoal text-canvas text-xs font-bold uppercase tracking-[0.14em] hover:bg-burgundy transition-colors cursor-pointer"
          >
            Save &amp; deliver here
          </button>
        </form>
      </div>
    </div>
  )
}
