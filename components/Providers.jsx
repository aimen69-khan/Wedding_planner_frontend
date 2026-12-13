'use client'

// Client-side providers wrapper, mounted once by the root server
// layout. Holds everything that needs React context or browser-only
// state:
//   • QueryClientProvider (TanStack Query — same client setup as the
//     Vite version, one shared QueryClient via useState so it
//     survives re-renders but is not shared across requests).
//   • Toaster (react-hot-toast) — themed to match the burgundy/gold
//     brand exactly like the original.
//   • Navbar + Footer — both read auth state from the zustand store,
//     so they must live in the client tree.
//   • Login + Register modals — controlled by local state here so
//     any client component (Navbar, HallCard, HallDetailPage) can
//     open them through the useAuthModals hook below.
//
// The auth-modal open/close state is exposed via a tiny zustand
// store so deep components (e.g. HallDetailPage's "login to save
// favourites" button) can trigger the modal without prop-drilling
// through the server-component page boundary.

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { create } from 'zustand'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

// Lazy-load the auth modals client-side only. They use react-hook-form
// whose useForm() runs hooks at the top of the component; if statically
// prerendered into the server bundle (which it would be, since the
// modals are always mounted in Providers) it crashes the build.
// ssr: false keeps them out of the server render entirely.
const LoginModal = dynamic(() => import('@/components/auth/LoginModal'), { ssr: false })
const RegisterModal = dynamic(() => import('@/components/auth/RegisterModal'), { ssr: false })

// Tiny store so any client component can open the auth modals.
export const useAuthModals = create((set) => ({
  loginOpen: false,
  registerOpen: false,
  openLogin:    () => set({ registerOpen: false, loginOpen: true }),
  openRegister: () => set({ loginOpen: false, registerOpen: true }),
  closeLogin:    () => set({ loginOpen: false }),
  closeRegister: () => set({ registerOpen: false }),
}))

export default function Providers({ children }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { retry: 1, staleTime: 1000 * 60 * 5 } },
  }))

  const { loginOpen, registerOpen, openLogin, openRegister, closeLogin, closeRegister } = useAuthModals()

  return (
    <QueryClientProvider client={queryClient}>
      <Navbar onLoginClick={openLogin} onRegisterClick={openRegister} />
      <main className="min-h-screen">{children}</main>
      <Footer />

      <LoginModal
        open={loginOpen}
        onClose={closeLogin}
        onSwitchRegister={openRegister}
      />
      <RegisterModal
        open={registerOpen}
        onClose={closeRegister}
        onSwitchLogin={openLogin}
      />

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { background: '#4A0E1E', color: '#C9A84C', fontWeight: 600, border: '1px solid rgba(201,168,76,0.3)' },
          success: { iconTheme: { primary: '#C9A84C', secondary: '#4A0E1E' } },
        }}
      />
    </QueryClientProvider>
  )
}
