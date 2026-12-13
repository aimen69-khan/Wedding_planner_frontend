'use client'
import { forwardRef } from 'react'

// IMPORTANT: these inputs MUST use forwardRef. react-hook-form's
// register() returns a { ref, onChange, onBlur, name } object, and
// the ref has to actually attach to the underlying <input>/<select>
// for the field to be tracked. Plain function components drop the
// ref silently — which breaks validation, setValue, watch, and the
// live-format onChange handlers in SignupClient.
const Input = forwardRef(function Input({ label, error, className = '', ...props }, ref) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</label>}
      <input ref={ref} className={`input-field ${error ? 'border-red-400' : ''} ${className}`} {...props} />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
})

export default Input

export const Select = forwardRef(function Select({ label, error, children, className = '', ...props }, ref) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</label>}
      <select ref={ref} className={`input-field ${error ? 'border-red-400' : ''} ${className}`} {...props}>{children}</select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
})

export const Textarea = forwardRef(function Textarea({ label, error, className = '', ...props }, ref) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">{label}</label>}
      <textarea ref={ref} className={`input-field resize-none ${error ? 'border-red-400' : ''} ${className}`} {...props} />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
})
