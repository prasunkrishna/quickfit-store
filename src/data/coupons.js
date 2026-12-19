export const COUPONS = [
  {
    code: 'WEAR15',
    category: 'Clothing',
    title: '15% off on Clothing',
    description: 'Save up to ₹400 on t-shirts, shirts, pants, skirts, and tops.',
    type: 'percent',
    value: 15,
    maxDiscount: 400,
    minOrder: 1299,
    expiry: '2027-03-31',
    expiryLabel: '31 Mar 2027',
    terms: [
      'Valid only on Clothing items totalling ₹1,299 or more.',
      'Discount calculated strictly on Clothing subtotal, capped at ₹400.',
      'One coupon per order.',
    ],
  },
  {
    code: 'GLOW150',
    category: 'Makeup',
    title: 'Flat ₹150 off on Makeup',
    description: 'Instant ₹150 off lipsticks, blush, foundation, and mascara.',
    type: 'flat',
    value: 150,
    maxDiscount: 150,
    minOrder: 699,
    expiry: '2027-03-31',
    expiryLabel: '31 Mar 2027',
    terms: [
      'Requires at least ₹699 worth of Makeup items in your bag.',
      'Cannot be combined with other offers.',
      'Applies before delivery fee calculation.',
    ],
  },
  {
    code: 'SCENT20',
    category: 'Perfumes',
    title: '20% off on Perfumes',
    description: 'Save up to ₹600 on 50 ml and 100 ml Eau de Parfum bottles.',
    type: 'percent',
    value: 20,
    maxDiscount: 600,
    minOrder: 1999,
    expiry: '2027-03-31',
    expiryLabel: '31 Mar 2027',
    terms: [
      'Valid strictly on Perfumes subtotal of ₹1,999 or more.',
      '20% discount capped at ₹600 per order.',
      'Adjusting bottle size in bag updates eligibility automatically.',
    ],
  },
  {
    code: 'ALL250',
    category: 'All',
    title: 'Flat ₹250 off overall bag',
    description: 'Works across any mix of Clothing, Makeup, and Perfumes.',
    type: 'flat',
    value: 250,
    maxDiscount: 250,
    minOrder: 2499,
    expiry: '2027-06-30',
    expiryLabel: '30 Jun 2027',
    terms: [
      'Minimum combined bag subtotal of ₹2,499 required.',
      'Applicable across all categories.',
      'Valid on prepaid and eligible Cash on Delivery orders.',
    ],
  },
  {
    code: 'WINTER15',
    category: 'All',
    title: '15% off Winter Preview',
    description: 'Early-season archive code — expired, kept to show expiry checks.',
    type: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 999,
    expiry: '2026-11-30',
    expiryLabel: '30 Nov 2026',
    terms: [
      'Expired on 30 Nov 2026.',
      'No longer eligible at checkout.',
    ],
  },
]

export const POPULAR_BANKS = [
  { id: 'HDFC', label: 'HDFC Bank' },
  { id: 'ICICI', label: 'ICICI Bank' },
  { id: 'SBI', label: 'State Bank of India' },
  { id: 'AXIS', label: 'Axis Bank' },
  { id: 'KOTAK', label: 'Kotak Mahindra' },
]

export const ALL_BANKS = [
  ...POPULAR_BANKS,
  { id: 'BOB', label: 'Bank of Baroda' },
  { id: 'PNB', label: 'Punjab National Bank' },
  { id: 'INDUS', label: 'IndusInd Bank' },
  { id: 'YES', label: 'YES Bank' },
  { id: 'IDFC', label: 'IDFC FIRST Bank' },
  { id: 'CANARA', label: 'Canara Bank' },
  { id: 'FEDERAL', label: 'Federal Bank' },
]

export const DELIVERY_SLOTS = [
  {
    id: 'express-60',
    label: '60-min Express',
    detail: 'Arrives in ~55 mins from Bandra store',
    etaText: 'Within 60 minutes today',
  },
  {
    id: 'today-eve',
    label: 'Today, 6–8 PM',
    detail: 'Scheduled evening delivery',
    etaText: 'Today between 6:00 PM – 8:00 PM',
  },
  {
    id: 'tomorrow-am',
    label: 'Tomorrow, 10 AM–12 PM',
    detail: 'Morning doorstep hand-off',
    etaText: 'Tomorrow between 10:00 AM – 12:00 PM',
  },
]

export const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home',
    name: 'Prasun Krishna',
    phone: '9876543210',
    line1: '14B Pali Hill Road, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
  },
  {
    id: 'addr-2',
    label: 'Office',
    name: 'Prasun Krishna',
    phone: '9876543210',
    line1: '3rd Floor, Trade View Annex, Lower Parel',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400013',
  },
]
