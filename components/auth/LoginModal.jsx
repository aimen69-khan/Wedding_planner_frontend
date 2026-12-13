'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Modal, { ModalHeader } from '../ui/Modal'
import Input from '../ui/Input'
import { authApi } from '@/lib/api/auth'
import { useAuthStore, useBookingStore, useFavStore } from '@/lib/store/useAuthStore'

export default function LoginModal({ open, onClose, onSwitchRegister }) {
  const { setAuth } = useAuthStore()
  const { loadBookings } = useBookingStore()
  const { loadFavs } = useFavStore()
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors }, setError } = useForm()

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await authApi.login({ email: data.email, password: data.password })
      setAuth(res.data.user, res.data.accessToken)
      loadBookings(res.data.user._id)
      loadFavs(res.data.user._id)
      onClose()
      toast.success(`Welcome back, ${res.data.user.fullName.split(' ')[0]}! 💍`)
    } catch(e) {
      setError('password', { message: e.response?.data?.message || 'Invalid email or password' })
    }
    setLoading(false)
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md">
      <ModalHeader title="Welcome Back 💍" subtitle="Login to book halls and manage your wedding" onClose={onClose} />
      <form onSubmit={handleSubmit(onSubmit)} className="p-7 flex flex-col gap-4">
        <Input label="Email" type="email" placeholder="fatima@email.com"
          {...register('email', { required: 'Email is required' })} error={errors.email?.message} />
        <Input label="Password" type="password" placeholder="••••••••"
          {...register('password', { required: 'Password is required' })} error={errors.password?.message} />
        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base mt-1">
          {loading ? 'Logging in…' : '🔓 Login to My Account'}
        </button>
        <p className="text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <button type="button" onClick={onSwitchRegister} className="text-burg font-bold underline">Sign up free →</button>
        </p>
      </form>
    </Modal>
  )
}
