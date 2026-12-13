export default function Spinner({ size = 'md', className = '' }) {
  const s = { sm: 'w-5 h-5 border-2', md: 'w-9 h-9 border-3', lg: 'w-14 h-14 border-4' }[size]
  return <div className={`${s} border-blush-2 border-t-burg rounded-full animate-spin ${className}`} />
}
