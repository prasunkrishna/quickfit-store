import { useEffect, useMemo, useRef, useState } from 'react'
import { COUPONS, DEFAULT_ADDRESSES, DELIVERY_SLOTS } from '../data/coupons'
import { getVariantPricing, PRODUCTS } from '../data/products'
import { calculateTotals, evaluateCoupon } from '../utils/pricing'
import { StoreContext } from './useStore'

const STORAGE_KEY = 'quickfit_store_v1'
const MAX_QTY = 10

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function hydrateBagItem(product, variant, qty = 1) {
  const { price, mrp } = getVariantPricing(product, variant)
  return {
    key: `${product.id}::${variant}`,
    productId: product.id,
    brand: product.brand,
    name: product.name,
    image: product.image,
    category: product.category,
    subType: product.subType,
    variants: product.variants,
    swatches: product.swatches || null,
    variant,
    price,
    mrp,
    qty: Math.min(MAX_QTY, Math.max(1, qty)),
  }
}

export function StoreProvider({ children }) {
  const saved = useMemo(() => loadState(), [])

  const [bag, setBag] = useState(() => {
    if (!Array.isArray(saved?.bag)) return []
    return saved.bag
      .map((entry) => {
        const product = PRODUCTS.find((p) => p.id === entry.productId)
        if (!product) return null
        const variant = product.variants.includes(entry.variant)
          ? entry.variant
          : product.defaultVariant || product.variants[0]
        return hydrateBagItem(product, variant, entry.qty)
      })
      .filter(Boolean)
  })

  const [appliedCouponCode, setAppliedCouponCode] = useState(
    () => saved?.appliedCouponCode || null
  )
  const [wishlist, setWishlist] = useState(() =>
    Array.isArray(saved?.wishlist) ? saved.wishlist : []
  )
  const [addresses, setAddresses] = useState(() =>
    Array.isArray(saved?.addresses) && saved.addresses.length > 0
      ? saved.addresses
      : DEFAULT_ADDRESSES
  )
  const [selectedAddressId, setSelectedAddressId] = useState(
    () => saved?.selectedAddressId || DEFAULT_ADDRESSES[0].id
  )
  const [selectedSlotId, setSelectedSlotId] = useState(
    () => saved?.selectedSlotId || DELIVERY_SLOTS[0].id
  )
  const [lastPaymentMethod, setLastPaymentMethod] = useState(
    () => saved?.lastPaymentMethod || 'upi'
  )
  const [lastOrder, setLastOrder] = useState(() => saved?.lastOrder || null)
  const [bagPulseKey, setBagPulseKey] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  // Toast with optional Undo action
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const showToast = (message, action = null, tone = 'dark') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ id: Date.now(), message, action, tone })
    toastTimerRef.current = setTimeout(() => {
      setToast(null)
    }, action ? 5000 : 2800)
  }

  const dismissToast = () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast(null)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  // Persist safely (card numbers/CVV are never stored here)
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          bag: bag.map(({ productId, variant, qty }) => ({ productId, variant, qty })),
          appliedCouponCode,
          wishlist,
          addresses,
          selectedAddressId,
          selectedSlotId,
          lastPaymentMethod,
          lastOrder,
        })
      )
    } catch {
      // Ignore quota / private-mode storage errors
    }
  }, [
    bag,
    appliedCouponCode,
    wishlist,
    addresses,
    selectedAddressId,
    selectedSlotId,
    lastPaymentMethod,
    lastOrder,
  ])

  const appliedCoupon = useMemo(
    () => COUPONS.find((c) => c.code === appliedCouponCode) || null,
    [appliedCouponCode]
  )

  const totals = useMemo(() => calculateTotals(bag, appliedCoupon), [bag, appliedCoupon])

  // Event-driven reconciliation: drop coupon if category/total subtotal falls below minOrder
  const reconcileCoupon = (nextBag) => {
    if (!appliedCouponCode) return
    const coupon = COUPONS.find((c) => c.code === appliedCouponCode)
    if (!coupon) return
    const check = evaluateCoupon(coupon, nextBag)
    if (!check.eligible) {
      setAppliedCouponCode(null)
      if (nextBag.length > 0) {
        showToast(`${coupon.code} removed — ${check.reason.toLowerCase()}.`, null, 'warn')
      }
    }
  }

  const addToBag = (product, variant, qty = 1) => {
    const chosenVariant = variant || product.defaultVariant || product.variants[0]
    const key = `${product.id}::${chosenVariant}`
    let capped = false

    setBag((prev) => {
      const existing = prev.find((item) => item.key === key)
      if (existing) {
        const nextQty = Math.min(MAX_QTY, existing.qty + qty)
        if (nextQty === existing.qty) capped = true
        return prev.map((item) => (item.key === key ? { ...item, qty: nextQty } : item))
      }
      return [...prev, hydrateBagItem(product, chosenVariant, qty)]
    })

    setBagPulseKey((k) => k + 1)
    if (capped) {
      showToast(`Maximum ${MAX_QTY} units per variant for ${product.name}.`, null, 'warn')
    } else {
      showToast(`Added ${product.name} (${chosenVariant}) to bag.`)
    }
  }

  const updateQty = (key, delta) => {
    const nextBag = bag.map((item) => {
      if (item.key !== key) return item
      return { ...item, qty: Math.min(MAX_QTY, Math.max(1, item.qty + delta)) }
    })
    setBag(nextBag)
    reconcileCoupon(nextBag)
  }

  const changeVariant = (oldKey, newVariant) => {
    const target = bag.find((item) => item.key === oldKey)
    if (!target || target.variant === newVariant) return
    const product = PRODUCTS.find((p) => p.id === target.productId)
    if (!product) return

    const newKey = `${target.productId}::${newVariant}`
    const { price, mrp } = getVariantPricing(product, newVariant)
    const existing = bag.find((item) => item.key === newKey)

    let nextBag
    if (existing) {
      const mergedQty = Math.min(MAX_QTY, existing.qty + target.qty)
      nextBag = bag
        .filter((item) => item.key !== oldKey)
        .map((item) => (item.key === newKey ? { ...item, qty: mergedQty, price, mrp } : item))
    } else {
      nextBag = bag.map((item) =>
        item.key === oldKey ? { ...item, key: newKey, variant: newVariant, price, mrp } : item
      )
    }

    setBag(nextBag)
    reconcileCoupon(nextBag)
    showToast(`Updated to ${newVariant}.`)
  }

  const removeFromBag = (key) => {
    const removed = bag.find((item) => item.key === key)
    const removedIndex = bag.findIndex((item) => item.key === key)
    if (!removed) return

    const nextBag = bag.filter((item) => item.key !== key)
    setBag(nextBag)
    reconcileCoupon(nextBag)

    showToast(`Removed ${removed.name} from bag.`, {
      label: 'Undo',
      onClick: () => {
        setBag((prev) => {
          if (prev.some((i) => i.key === removed.key)) return prev
          const copy = [...prev]
          copy.splice(Math.min(removedIndex, copy.length), 0, removed)
          return copy
        })
        dismissToast()
      },
    })
  }

  const moveToWishlist = (key) => {
    const item = bag.find((i) => i.key === key)
    if (!item) return
    const nextBag = bag.filter((i) => i.key !== key)
    setWishlist((prev) => (prev.includes(item.productId) ? prev : [...prev, item.productId]))
    setBag(nextBag)
    reconcileCoupon(nextBag)
    showToast(`Moved ${item.name} to wishlist.`)
  }

  const toggleWishlist = (productId) => {
    const product = PRODUCTS.find((p) => p.id === productId)
    setWishlist((prev) => {
      const exists = prev.includes(productId)
      if (product) {
        showToast(
          exists ? `Removed ${product.name} from wishlist.` : `Saved ${product.name} to wishlist.`
        )
      }
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    })
  }

  const applyCouponByCode = (rawCode) => {
    const code = (rawCode || '').trim().toUpperCase()
    if (!code) return { ok: false, error: 'Please enter a coupon code.' }
    const coupon = COUPONS.find((c) => c.code === code)
    if (!coupon) {
      return { ok: false, error: `“${code}” is not a valid coupon code.` }
    }
    if (appliedCouponCode === coupon.code) {
      return { ok: false, error: `${coupon.code} is already applied.` }
    }
    const check = evaluateCoupon(coupon, bag)
    if (!check.eligible) {
      return { ok: false, error: `${coupon.code} cannot be applied: ${check.reason}.` }
    }
    setAppliedCouponCode(coupon.code)
    showToast(`Applied ${coupon.code} — saving ₹${check.discount.toLocaleString('en-IN')}.`)
    return { ok: true, coupon, discount: check.discount }
  }

  const removeCoupon = () => {
    if (!appliedCouponCode) return
    const code = appliedCouponCode
    setAppliedCouponCode(null)
    showToast(`Removed coupon ${code}.`)
  }

  const addAddress = (addr) => {
    const created = { ...addr, id: `addr-${Date.now()}` }
    setAddresses((prev) => [created, ...prev])
    setSelectedAddressId(created.id)
    showToast(`Saved address “${created.label}”.`)
    return created
  }

  const completeOrder = (order) => {
    setLastOrder(order)
  }

  const finishAndContinueShopping = () => {
    setBag([])
    setAppliedCouponCode(null)
  }

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null
  const selectedSlot =
    DELIVERY_SLOTS.find((s) => s.id === selectedSlotId) || DELIVERY_SLOTS[0]

  const value = {
    products: PRODUCTS,
    coupons: COUPONS,
    bag,
    appliedCoupon,
    totals,
    wishlist,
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
    lastOrder,
    completeOrder,
    finishAndContinueShopping,
    addToBag,
    updateQty,
    changeVariant,
    removeFromBag,
    moveToWishlist,
    toggleWishlist,
    applyCouponByCode,
    removeCoupon,
    toast,
    showToast,
    dismissToast,
    bagPulseKey,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    MAX_QTY,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
