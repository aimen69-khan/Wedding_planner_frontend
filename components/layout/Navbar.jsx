'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { CalendarCheck, LogOut, User, Menu, X, Building2, ImagePlus, Home, Heart, Search, UtensilsCrossed } from 'lucide-react'
import { useAuthStore, useBookingStore } from '@/lib/store/useAuthStore'
import { isVendorRole, isHallOwner } from '@/lib/utils/format'
import toast from 'react-hot-toast'

export default function Navbar({ onLoginClick, onRegisterClick }) {
  const { user, logout } = useAuthStore()
  const bookings = useBookingStore(s => s.bookings)
  const router = useRouter()
  const navigate = router.push
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  // Hydration guard: the auth store reads from localStorage, which only
  // exists on the client. On the server (and the client's first paint)
  // `user` is null, but Zustand hydrates it from localStorage before
  // React hydrates — so the navbar would render logged-in links (<svg>
  // icons inside <a>) on the client while the server rendered logged-out
  // links, causing "Hydration failed: expected matching <svg> in <a>".
  // We render the logged-out state until the component has mounted, so
  // the first client render matches the server, then flip to logged-in.
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  const showUser = mounted && user

  const bookingCount = Object.keys(bookings).length
  const initials = showUser ? showUser.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : ''
  const showPortfolioLink = showUser && isVendorRole(showUser.role)
  const showHallsLink = showUser && isHallOwner(showUser.role)
  const showMenuLink = showUser && showUser.role === 'caterer'

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  return (
    <>
      <nav className="nav-glass border-b border-gold/20 relative z-40">
        {/* gold shimmer line */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-gold to-transparent animate-gradient bg-[length:200%_100%]" />

        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 font-playfair text-gold text-lg sm:text-xl font-bold hover:text-gold-light transition-colors">
            <span className="text-2xl animate-float inline-block">💍</span>
            <span>Mehfil Bithao</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/" className="text-gold/70 hover:text-gold text-sm font-medium transition-colors px-2">Home</Link>
            <Link href="/halls" className="text-gold/70 hover:text-gold text-sm font-medium transition-colors px-2">Venues</Link>
            {showUser ? (
              <>
                {showHallsLink && (
                  <Link href="/my-halls" className="flex items-center gap-2 bg-gold/15 border border-gold/35 text-gold px-3.5 py-2 rounded-xl text-sm font-medium hover:bg-gold/25 transition-all">
                    <Building2 size={16} /> My Halls
                  </Link>
                )}
                {showPortfolioLink && (
                  <Link href="/my-portfolio" className="flex items-center gap-2 bg-gold/15 border border-gold/35 text-gold px-3.5 py-2 rounded-xl text-sm font-medium hover:bg-gold/25 transition-all">
                    <ImagePlus size={16} /> My Portfolio
                  </Link>
                )}
                {showMenuLink && (
                  <Link href="/my-menu" className="flex items-center gap-2 bg-gold/15 border border-gold/35 text-gold px-3.5 py-2 rounded-xl text-sm font-medium hover:bg-gold/25 transition-all">
                    <UtensilsCrossed size={16} /> My Menu
                  </Link>
                )}
                <Link href="/bookings" className="flex items-center gap-2 bg-gold/15 border border-gold/35 text-gold px-3.5 py-2 rounded-xl text-sm font-medium hover:bg-gold/25 transition-all">
                  <CalendarCheck size={16} />
                  Bookings
                  {bookingCount > 0 && (
                    <span className="bg-gold text-burg text-xs font-black rounded-full w-5 h-5 flex items-center justify-center">{bookingCount}</span>
                  )}
                </Link>
                <Link href="/profile" className="flex items-center gap-2 text-gold text-sm hover:text-gold-light transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gold text-burg flex items-center justify-center font-bold text-sm animate-glow">{initials}</div>
                  <span>{showUser.fullName.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="text-gold/70 border border-gold/25 px-3.5 py-2 rounded-xl text-sm hover:bg-red-900/20 hover:text-red-300 hover:border-red-500/30 transition-all">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-outline text-sm py-2 px-5">Login</Link>
                <Link href="/signup" className="btn-gold text-sm py-2 px-5">Sign Up Free</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden text-gold p-2 -mr-2" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile slide-down menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="md:hidden bg-burg-dark border-t border-gold/20 px-5 py-4 flex flex-col gap-1"
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            >
              <MobileLink to="/" icon={<Home size={16} />} label="Home" onClick={() => setMenuOpen(false)} />
              <MobileLink to="/halls" icon={<Search size={16} />} label="Find Venues" onClick={() => setMenuOpen(false)} />
              {showUser ? (
                <>
                  {showHallsLink && <MobileLink to="/my-halls" icon={<Building2 size={16} />} label="My Halls" onClick={() => setMenuOpen(false)} />}
                  {showPortfolioLink && <MobileLink to="/my-portfolio" icon={<ImagePlus size={16} />} label="My Portfolio" onClick={() => setMenuOpen(false)} />}
                  {showMenuLink && <MobileLink to="/my-menu" icon={<UtensilsCrossed size={16} />} label="My Menu" onClick={() => setMenuOpen(false)} />}
                  <MobileLink to="/bookings" icon={<CalendarCheck size={16} />} label={`My Bookings ${bookingCount > 0 ? `(${bookingCount})` : ''}`} onClick={() => setMenuOpen(false)} />
                  <MobileLink to="/profile" icon={<User size={16} />} label="My Profile" onClick={() => setMenuOpen(false)} />
                  <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="text-red-300 text-sm text-left flex items-center gap-2 py-2.5 px-3 rounded-xl hover:bg-red-900/20">
                    <LogOut size={16} /> Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-outline text-sm py-2.5 flex-1 text-center">Login</Link>
                  <Link href="/signup" onClick={() => setMenuOpen(false)} className="btn-gold text-sm py-2.5 flex-1 text-center">Sign Up Free</Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Mobile bottom navigation — always visible on phones for
          one-tap access to the four most-used destinations. Hidden
          on desktop where the top bar already carries everything. */}
      <MobileBottomNav user={showUser} pathname={pathname} bookingCount={bookingCount} onLoginClick={onLoginClick} />
    </>
  )
}

function MobileLink({ to, icon, label, onClick }) {
  return (
    <Link href={to} onClick={onClick} className="text-gold text-sm font-medium flex items-center gap-2.5 py-2.5 px-3 rounded-xl hover:bg-gold/10 transition-colors">
      {icon} {label}
    </Link>
  )
}

function MobileBottomNav({ user, pathname, bookingCount, onLoginClick }) {
  const tabs = [
    { to: '/',            label: 'Home',     icon: Home,         match: (p) => p === '/' },
    { to: '/halls',       label: 'Venues',   icon: Search,      match: (p) => p.startsWith('/halls') || p.startsWith('/vendors') },
    { to: '/bookings',   label: 'Bookings', icon: CalendarCheck, match: (p) => p.startsWith('/bookings'), badge: bookingCount },
    { to: '/profile',     label: 'Account',  icon: User,         match: (p) => p.startsWith('/profile') || p.startsWith('/my-halls') || p.startsWith('/my-portfolio') },
  ]

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-burg-dark/95 backdrop-blur-md border-t border-gold/25 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-stretch max-w-md mx-auto">
        {tabs.map((t) => {
          const active = user || t.to === '/' || t.to === '/halls' ? t.match(pathname) : false
          const Icon = t.icon
          const needsAuth = t.to === '/bookings' || t.to === '/profile'
          return (
            <Link
              key={t.to}
              href={needsAuth && !user ? '/login' : t.to}
              onClick={(e) => { if (needsAuth && !user) { /* let the Link navigate to /login */ } }}
              className="mobile-tab"
              data-active={active}
            >
              <span className="relative">
                <Icon size={20} />
                {t.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-gold text-burg text-[9px] font-black rounded-full min-w-[15px] h-[15px] px-1 flex items-center justify-center">
                    {t.badge}
                  </span>
                )}
              </span>
              {t.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
