# Thought Process & Design Decisions — QUICKFIT

## 1. Visual Direction: Moving Past the "AI Template" Look

My first draft used a neo-brutalist vinyl store (cream dot-grid, heavy black borders, `4px` offset shadows, `Space Grotesk`, loud orange accents). Stepping back, that exact combination has become the default AI-generated template in 2026 — it didn't fit a real Indian fashion and beauty quick-commerce experience.

For **QUICKFIT**, I studied **Myntra**, **Tira Beauty**, **Westside**, and **Uniqlo India**, and combined:
- **Myntra's conversion usability:** 2-column `3:4` portrait grid on mobile (`360px`), sticky left filter rail on desktop + 2-pane `SORT | FILTER` bottom sheet on mobile, desktop hover Quick-Add sizes, distraction-free `BAG ···· COUPONS ···· PAYMENT` funnel header, horizontal Bag rows (`REMOVE | MOVE TO WISHLIST`), and a vertical left payment-mode tab rail.
- **COS / Uniqlo restraint:** Borderless studio photography on a uniform cool frost-grey backdrop (`#F1F3F5`), `1px` structural hairlines (`#E3E5E9`), zero box shadows, generous whitespace.
- **Subtle winter-editorial palette (color only, zero gimmicks):** Soft charcoal header (`#26282C`, `#1C1E22` top bar) with warm ivory type and muted rosewood active underlines (`#D89AA4`), warm stone-taupe hero and footer (`#EAE3D9`), soft alabaster page ground (`#F9F7F4`) with crisp `#FFFFFF` cards/inputs, restrained winter burgundy (`#6A1B29`) for discounts and accents, and evergreen pine (`#1F3A2E` on `#EEF4F1`) for savings and confirmations. Paired `Cormorant Garamond` (wordmark & display headings) with `DM Sans` (`tabular-nums` for `₹` alignment).

## 2. Architecture & Key Engineering Decisions

### Single source of truth for totals & category-scoped coupons (`src/utils/pricing.js`)
Every screen calls `calculateTotals(bagItems, appliedCoupon)`. Instead of applying every coupon blindly to the whole cart, `getEligibleSubtotal(coupon, bagItems)` isolates the exact category subtotal for `WEAR15` (Clothing), `GLOW150` (Makeup), and `SCENT20` (Perfumes), while `ALL250` applies to the combined bag. This prevents a classic e-commerce bug where a Shirt falsely unlocks a Makeup coupon.

### Tiered perfume pricing without state drift (`getVariantPricing`)
Only the 2 perfume SKUs carry `variantPrices` (`30 ml` / `50 ml` / `100 ml`). One 5-line helper handles price/MRP lookups across `ProductCard`, `VariantDrawer`, `StoreContext` hydration, and `changeVariant()`. Switching a perfume bottle size inside the Bag updates its price/MRP immediately, merges duplicate lines if the target size already exists, reconciles coupon eligibility, and re-evaluates the `< ₹5,000` COD rule on the next render without cascading `useEffect` calls.

### Free delivery & COD boundaries
- **Free delivery (`> ₹999`, i.e., `₹1,000+`)** is evaluated on `itemSubtotal` (before coupon discount), so applying a coupon like `GLOW150` on a `₹1,100` Makeup bag never unexpectedly adds back a `₹49` delivery fee.
- **COD (`< ₹5,000`)** is derived during render (`activeMethod`), so growing the bag past `₹5,000` automatically disables COD and falls back to UPI without stale UI state.

### Safety, simplicity & reviewability
- Kept state in plain React Context (`useStore.js` split from `StoreContext.jsx` so `oxlint` reports `0 warnings, 0 errors`).
- Raw card inputs stay purely in React component state and are never written to `localStorage`.
- Rapid double-taps on `Pay` are blocked by both `isProcessing` state and a synchronous `processingRef`.
- Product images are stored locally at `720×960` (`3:4`) under `public/images/` (uniform studio-backdrop shots with `object-top` for garments and `object-center` for beauty/fragrance) so images never fail or shift layout.

## 3. Honest Trade-offs & Next Steps

- **Simulated backend:** In production, coupon validation, inventory counts, order totals, and payment verification/idempotency must run server-side.
- **Static test coverage:** Business rules (tiered pricing, mixed-category coupon isolation, free-delivery/COD boundaries, Luhn checksums, UPI regex) were verified with Node `assert` checks; with more time I'd add Vitest + Playwright E2E specs in CI.
- **Undo toast + coupon restore:** Removing a qualifying item clears its coupon with a warning toast; clicking Undo restores the item, and a next improvement would snapshot the cleared coupon code for one-click full restoration.
- **Accessibility focus trap:** Drawers/modals support `Escape` close and `aria-modal`; next step would be adding a full focus-trap and return-focus hook.
