# QUICKFIT — 5-Screen Fashion, Makeup & Perfume Shopping Flow

A responsive, frontend-only shopping flow built for the **Quickeee Software Development Intern** engineering assignment — inspired by **Myntra's** shopping clarity, **COS / Uniqlo's** editorial restraint, and a subtle **winter-editorial palette** (soft charcoal header, warm stone-taupe hero & footer, alabaster ground, winter burgundy, evergreen pine).

**Live demo:** https://quickfit-store.vercel.app/  
**Demo video (1m 56s):** https://drive.google.com/file/d/1Ju89DX6aCBCtBiHxA0enbiVcvbvNb6PW/view?usp=sharing

---

## Screenshots

| Screen | Desktop (`1440px`) | Mobile (`360px`) |
| :--- | :---: | :---: |
| **01 · Product listing** | ![Listing desktop](./screenshots/desktop-01-listing.png) | ![Listing mobile](./screenshots/mobile-01-listing.png) |
| **02 · Bag** | ![Bag desktop](./screenshots/desktop-02-bag.png) | ![Bag mobile](./screenshots/mobile-02-bag.png) |
| **03 · Coupons** | ![Coupons desktop](./screenshots/desktop-03-coupons.png) | ![Coupons mobile](./screenshots/mobile-03-coupons.png) |
| **04 · Checkout & payment** | ![Checkout desktop](./screenshots/desktop-04-checkout.png) | ![Checkout mobile](./screenshots/mobile-04-checkout.png) |
| **05 · Payment success** | ![Success desktop](./screenshots/desktop-05-success.png) | ![Success mobile](./screenshots/mobile-05-success.png) |

---

## Tech Stack (Simple on Purpose)

| Layer | Choice | Why |
| :--- | :--- | :--- |
| Framework | **React 19 + Vite 8** | Fast dev/build, minimal boilerplate, easy to explain line-by-line in a review call. |
| Styling | **Tailwind CSS v4** | Clean utility tokens in `src/index.css` (`@theme`), zero box-shadow bloat. |
| Routing | **React Router v7 (`HashRouter`)** | Works cleanly on Vercel, Netlify, and GitHub Pages subpaths without rewrite rules. |
| Icons | **Lucide React** | Crisp minimalist line icons. |
| State & Storage | **React Context + `localStorage`** | Single key (`quickfit_store_v1`), no Redux/Zustand overhead; persists bag, coupons, wishlist, addresses, and last order across refreshes. |
| Backend | **None (mocked)** | All products, coupons, and payments are mocked locally — card details are never stored or sent. |

---

## Setup & Run Locally

```bash
git clone https://github.com/prasunkrishna/quickfit-store.git
cd quickfit-store
npm install
npm run dev
```

```bash
npm run build     # Production build -> dist/
npm run preview   # Serve dist/ locally
npm run lint      # oxlint (0 warnings, 0 errors)
```

---

## What’s Implemented

### 01 · Product Listing (`#/`)
- **14 products** across **Clothing (8)** *(t-shirts, shirts, pants, skirt, top)*, **Makeup (4)** *(with hex shade swatches)*, and **Perfumes (2)** *(with tiered bottle-size pricing: `30 ml` / `50 ml` / `100 ml`)*.
- **Myntra-inspired layout:** Sticky left filter rail on desktop (`Category`, `Type`, `Price`, `Discount`, `Wishlist`), **2-column `3:4` portrait grid** on mobile with sticky bottom `SORT | FILTER` bar opening a 2-pane filter sheet.
- **Hover Quick-Add** size/shade/volume strip on desktop cards + slide-up/right-side **`VariantDrawer`** (`Escape` to close).
- Sort by Recommended, Price (Low → High / High → Low), and Better Discount. Loading skeletons and empty state with clear reset.

### 02 · Bag (`#/bag`)
- Distraction-free funnel header: **`BAG ···· COUPONS ···· PAYMENT`**.
- Hairline-separated horizontal items with inline Size/Shade/Volume switcher (**updates tiered perfume price dynamically**, **merges duplicate rows**, and **re-evaluates active coupons**), qty stepper (`1–10`), Remove with **5-second Undo toast**, and Move to wishlist.
- Free delivery strictly **above ₹999** (`₹1,000+`), otherwise `₹49`, with live *"Add ₹X more for free delivery"* bar.
- Single-source-of-truth price breakdown + applied coupon chip + empty bag state.

### 03 · Coupons (`#/coupons`)
- **5 total coupons** — **4 active** (`WEAR15` Clothing only, `GLOW150` Makeup only, `SCENT20` Perfumes only, `ALL250` Overall bag) + **1 expired archive code** (`WINTER15`, expired 30 Nov 2026) to exercise expiry validation.
- Category coupons validate **only against items in that category** (e.g., a Shirt does not unlock `GLOW150`).
- Split into **Available** (`Best offer` tag on highest `₹` saving) and **Not eligible** (exact shortfall or expiry reason). Includes manual code input with validation, copy code, and expandable T&C.

### 04 · Checkout & Payment (`#/checkout`)
- Saved Mumbai default addresses + switcher + validated **Add new address** modal + delivery slot picker.
- **Vertical payment-mode tab rail** (desktop) / stacked tabs (mobile):
  - **UPI:** `Google Pay`, `PhonePe`, `Paytm`, regex validation, quick-test `prasun@okaxis` & **`fail@upi`** (simulates decline + auto-scroll retry while preserving bag).
  - **Credit / Debit Card:** Masked saved demo card (`Visa •••• 4242`), 4-digit auto-grouping, future `MM/YY`, CVV, name, **Visa / Mastercard / RuPay detection**, **Luhn checksum**, and valid test-card chips.
  - **Net Banking:** 5 quick picks + 12-bank dropdown.
  - **Cash on Delivery:** Enabled strictly **under ₹5,000**; disabled at `₹5,000+` (and falls back automatically if bag grows past the limit).
- Sticky bottom expandable summary bar on mobile + sticky side panel on desktop. `1.4s` processing overlay guarded with a ref against double-taps.

### 05 · Payment Success (`#/success`)
- Calm pine checkmark animation (`prefers-reduced-motion` aware), Order ID (`QF-XXXX-XXXX`), amount paid, method, `en-IN` date/time, address & ETA, portrait items summary, breakdown matching Checkout to the rupee, **Download `.txt` receipt**, **Print**, and **`Continue shopping`** (clears bag + coupon and returns to `#/`).

---

## Project Structure

```text
src/
├── data/
│   ├── products.js        # 14 SKUs, subtypes, swatches, getVariantPricing()
│   └── coupons.js         # 4 active scoped coupons + 1 expired, banks, slots, addresses
├── utils/
│   ├── pricing.js         # Pure getEligibleSubtotal(), evaluateCoupon(), calculateTotals()
│   └── format.js          # formatINR(), UPI/expiry/Luhn/network validators, Order ID
├── context/
│   ├── useStore.js        # StoreContext + useStore() hook (clean Fast Refresh)
│   └── StoreContext.jsx   # Provider + quickfit_store_v1 persistence + undo toast
├── components/            # Header, Footer, ProductCard, VariantDrawer, OrderSummary,
│                          # AddressModal, SkeletonGrid, EmptyState, Toast
├── pages/                 # ListingPage, BagPage, CouponsPage, CheckoutPage, SuccessPage
├── App.jsx                # HashRouter routes + shell
├── index.css              # Tailwind v4 winter-editorial tokens
└── main.jsx
```

## Notes for Reviewers
- Try adding **Smoked Oud & Amber EDP** (`100 ml`, `₹5,299`) to see **COD disabled**, then switch it to **`50 ml` (`₹3,499`) inside the Bag** to watch the price, `SCENT20` coupon discount, and COD availability update instantly.
- Use **`fail@upi`** on Checkout to verify the simulated decline and recovery flow.
- All product visuals are stored locally in `public/images/` (`720×960` `3:4` studio portraits) so nothing breaks offline or on slow connections.
