import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Toast } from './components/Toast'
import { StoreProvider } from './context/StoreContext.jsx'
import { BagPage } from './pages/BagPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { CouponsPage } from './pages/CouponsPage'
import { ListingPage } from './pages/ListingPage'
import { SuccessPage } from './pages/SuccessPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function AppShell() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <ScrollToTop />
      <Header />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<ListingPage />} />
          <Route path="/bag" element={<BagPage />} />
          <Route path="/coupons" element={<CouponsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <AppShell />
      </HashRouter>
    </StoreProvider>
  )
}
