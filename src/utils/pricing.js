export const FREE_DELIVERY_THRESHOLD = 999
export const DELIVERY_FEE = 49
export const COD_LIMIT = 5000

function todayISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function isCouponExpired(coupon) {
  if (!coupon?.expiry) return false
  return coupon.expiry < todayISO()
}

/**
 * Sum only the bag items that belong to a coupon's category scope.
 * Overall-bag coupons (category === 'All') sum every item in the bag.
 */
export function getEligibleSubtotal(coupon, bagItems = []) {
  if (!coupon?.category || coupon.category === 'All') {
    return bagItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  }
  return bagItems
    .filter((item) => item.category === coupon.category)
    .reduce((sum, item) => sum + item.price * item.qty, 0)
}

/** Exact rupee discount for a coupon against the current bag items */
export function getCouponDiscount(coupon, bagItems = []) {
  if (!coupon || bagItems.length === 0) return 0
  if (isCouponExpired(coupon)) return 0

  const eligibleSubtotal = getEligibleSubtotal(coupon, bagItems)
  if (eligibleSubtotal < coupon.minOrder) return 0

  if (coupon.type === 'flat') {
    return Math.min(coupon.value, eligibleSubtotal)
  }

  if (coupon.type === 'percent') {
    const raw = Math.round((eligibleSubtotal * coupon.value) / 100)
    const cap = coupon.maxDiscount ?? raw
    return Math.min(raw, cap, eligibleSubtotal)
  }

  return 0
}

/** Eligibility check + exact human-readable shortfall/expiry reason */
export function evaluateCoupon(coupon, bagItems = []) {
  if (isCouponExpired(coupon)) {
    return {
      eligible: false,
      discount: 0,
      shortfall: 0,
      eligibleSubtotal: 0,
      reason: `Expired on ${coupon.expiryLabel}`,
    }
  }

  const eligibleSubtotal = getEligibleSubtotal(coupon, bagItems)
  if (eligibleSubtotal < coupon.minOrder) {
    const shortfall = coupon.minOrder - eligibleSubtotal
    const scopeSuffix =
      coupon.category && coupon.category !== 'All' ? ` in ${coupon.category}` : ''
    return {
      eligible: false,
      discount: 0,
      shortfall,
      eligibleSubtotal,
      reason: `Add ₹${shortfall.toLocaleString('en-IN')} more${scopeSuffix} to unlock`,
    }
  }

  return {
    eligible: true,
    discount: getCouponDiscount(coupon, bagItems),
    shortfall: 0,
    eligibleSubtotal,
    reason: '',
  }
}

/**
 * Single source of truth for all totals across Bag, Coupons, Checkout, and Success.
 * Free delivery triggers strictly above ₹999 (₹1,000+) measured on itemSubtotal
 * so applying a coupon never unexpectedly adds a ₹49 delivery fee.
 */
export function calculateTotals(bagItems = [], appliedCoupon = null) {
  const itemCount = bagItems.reduce((sum, item) => sum + item.qty, 0)
  const totalMrp = bagItems.reduce((sum, item) => sum + item.mrp * item.qty, 0)
  const itemSubtotal = bagItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  const productDiscount = Math.max(0, totalMrp - itemSubtotal)

  const couponCheck = appliedCoupon ? evaluateCoupon(appliedCoupon, bagItems) : null
  const couponEligible = Boolean(couponCheck?.eligible)
  const couponDiscount = couponEligible ? couponCheck.discount : 0

  const afterCoupon = Math.max(0, itemSubtotal - couponDiscount)
  const qualifiesForFreeDelivery = itemSubtotal > FREE_DELIVERY_THRESHOLD
  const deliveryFee = bagItems.length === 0 ? 0 : qualifiesForFreeDelivery ? 0 : DELIVERY_FEE
  const amountForFreeDelivery =
    bagItems.length === 0
      ? FREE_DELIVERY_THRESHOLD + 1
      : Math.max(0, FREE_DELIVERY_THRESHOLD + 1 - itemSubtotal)

  const amountPayable = afterCoupon + deliveryFee
  const totalSavings = productDiscount + couponDiscount
  const codAllowed = amountPayable > 0 && amountPayable < COD_LIMIT

  return {
    itemCount,
    totalMrp,
    itemSubtotal,
    productDiscount,
    couponEligible,
    couponDiscount,
    afterCoupon,
    deliveryFee,
    qualifiesForFreeDelivery,
    amountForFreeDelivery,
    amountPayable,
    totalSavings,
    codAllowed,
  }
}
