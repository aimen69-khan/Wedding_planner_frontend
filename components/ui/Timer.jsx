'use client'
import { useState, useEffect } from 'react'
import { timeLeft } from '@/lib/utils/format'

export default function Timer({ expiresAt, className = '', onExpire }) {
  const [tl, setTl] = useState(timeLeft(expiresAt))

  useEffect(() => {
    const interval = setInterval(() => {
      const t = timeLeft(expiresAt)
      setTl(t)
      if (!t && onExpire) onExpire()
    }, 1000)
    return () => clearInterval(interval)
  }, [expiresAt, onExpire])

  if (!tl) return <span className={className}>Expired</span>
  return <span className={className}>{tl}</span>
}
