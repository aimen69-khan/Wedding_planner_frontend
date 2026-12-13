'use client'
import { useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Facebook, Instagram, Youtube, Mail, MapPin } from 'lucide-react'
import { PAKISTANI_CITIES } from '@/lib/utils/format'

export default function Footer() {
  const [email, setEmail] = useState('')

  const subscribe = (e) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      toast.error('Enter a valid email address.')
      return
    }
    toast.success('Subscribed! Watch your inbox for wedding deals.')
    setEmail('')
  }

  return (
    <footer className="bg-burg-ink text-white/70 mt-auto">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="md:col-span-1">
          <Link href="/" className="flex items-center gap-2 font-playfair text-gold text-xl font-bold mb-3">
            <span className="text-2xl">💍</span> Mehfil Bithao
          </Link>
          <p className="text-sm leading-relaxed text-white/50 mb-4">
            Wedding halls, vendors, reviews and advice — across Islamabad, Karachi, Lahore and more. Pakistan's all-in-one wedding platform.
          </p>
          <div className="flex gap-2.5">
            <SocialIcon href="#"><Facebook size={16} /></SocialIcon>
            <SocialIcon href="#"><Instagram size={16} /></SocialIcon>
            <SocialIcon href="#"><Youtube size={16} /></SocialIcon>
          </div>
        </div>

        {/* Newsletter */}
        <div>
          <h3 className="font-playfair text-lg font-bold text-white mb-1">Newsletter</h3>
          <p className="text-xs text-white/50 mb-3">Enter your e-mail address</p>
          <form onSubmit={subscribe} className="flex flex-col gap-2 max-w-xs">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder-white/30 outline-none focus:border-gold"
            />
            <p className="text-[11px] text-white/35">*We never send spam</p>
            <button type="submit" className="self-start bg-gold text-burg-ink font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-gold-light transition-colors">
              Subscribe
            </button>
          </form>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="font-playfair text-lg font-bold text-white mb-3">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/" className="hover:text-gold transition-colors">Home</Link></li>
            <li><Link href="/halls" className="hover:text-gold transition-colors">Wedding Venues</Link></li>
            <li><Link href="/vendors/caterer" className="hover:text-gold transition-colors">Catering</Link></li>
            <li><Link href="/vendors/makeup_artist" className="hover:text-gold transition-colors">Bridal Makeup</Link></li>
            <li><Link href="/vendors/photographer" className="hover:text-gold transition-colors">Photography</Link></li>
            <li><Link href="/bookings" className="hover:text-gold transition-colors">My Bookings</Link></li>
          </ul>
        </div>

        {/* Cities + Contact */}
        <div>
          <h3 className="font-playfair text-lg font-bold text-white mb-3">Have Questions?</h3>
          <a href="mailto:support@mehfilbithao.pk" className="text-gold text-sm hover:underline inline-flex items-center gap-1.5">
            <Mail size={13} /> support@mehfilbithao.pk
          </a>
          <p className="text-xs text-white/50 mt-2 mb-4">24/7 Dedicated Customer Support</p>
          <div className="flex items-center gap-1.5 text-xs text-white/50 mb-2">
            <MapPin size={12} className="text-gold" /> Now serving:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PAKISTANI_CITIES.slice(0, 8).map((c) => (
              <Link key={c} href={`/halls?city=${c}`} className="text-[11px] px-2 py-1 rounded-full bg-white/10 hover:bg-gold hover:text-burg-ink transition-colors">{c}</Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 sm:px-6 text-center text-xs text-white/40">
        © {new Date().getFullYear()} <span className="text-gold font-semibold">Mehfil Bithao</span> · All-in-One Wedding Platform · Islamabad · Karachi · Lahore
      </div>
    </footer>
  )
}

function SocialIcon({ href, children }) {
  return (
    <a
      href={href}
      className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:bg-gold hover:text-burg-ink transition-colors"
    >
      {children}
    </a>
  )
}
