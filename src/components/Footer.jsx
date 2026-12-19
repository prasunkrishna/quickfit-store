import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="mt-14 border-t border-taupe-border bg-taupe">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#514A41]">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-1 uppercase tracking-wider text-[11px] font-medium">
          <Link to="/" className="hover:text-charcoal transition-colors">
            Shop
          </Link>
          <Link to="/bag" className="hover:text-charcoal transition-colors">
            Bag
          </Link>
          <Link to="/coupons" className="hover:text-charcoal transition-colors">
            Coupons
          </Link>
          <Link to="/checkout" className="hover:text-charcoal transition-colors">
            Checkout
          </Link>
          <span className="hidden sm:inline text-taupe-border">|</span>
          <span className="normal-case tracking-normal font-normal">
            Demo storefront · Payments simulated
          </span>
        </div>

        <p className="text-sm font-semibold text-charcoal text-center">
          Made with <span aria-label="love">❤️</span> by Prasun Krishna
        </p>
      </div>
    </footer>
  )
}
