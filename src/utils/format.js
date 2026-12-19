const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** Formats numbers as Indian Rupees: ₹1,299 and ₹12,499 */
export function formatINR(amount) {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0
  return inrFormatter.format(safe)
}

/** Validates UPI handles like name@okaxis or fail@upi */
export function isValidUpiId(raw) {
  const value = (raw || '').trim()
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/.test(value)
}

/** Groups card digits in fours (max 16 digits) */
export function formatCardNumber(raw) {
  const digits = (raw || '').replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** Detects Visa, Mastercard, or RuPay from leading digits */
export function detectCardNetwork(raw) {
  const d = (raw || '').replace(/\D/g, '')
  if (!d) return null
  if (d.startsWith('4')) return 'Visa'
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(d)) return 'Mastercard'
  if (/^(60|6521|6522|508|356|81|82)/.test(d)) return 'RuPay'
  return null
}

/** Standard Luhn checksum validation */
export function passesLuhn(raw) {
  const digits = (raw || '').replace(/\D/g, '')
  if (digits.length < 13 || digits.length > 19) return false
  let sum = 0
  let doubleNext = false
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i])
    if (doubleNext) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    doubleNext = !doubleNext
  }
  return sum % 10 === 0
}

/** Formats expiry as MM/YY */
export function formatExpiry(raw) {
  const digits = (raw || '').replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

/** Ensures MM/YY is valid and in the future */
export function isValidExpiry(raw) {
  const match = /^(\d{2})\/(\d{2})$/.exec((raw || '').trim())
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  const now = new Date()
  const expEnd = new Date(year, month, 0, 23, 59, 59)
  return expEnd >= now
}

export function generateOrderId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = (len) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `QF-${pick(4)}-${pick(4)}`
}

export function formatDateTime(isoString) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoString))
}
