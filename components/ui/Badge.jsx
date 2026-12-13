export default function Badge({ children, variant = 'burg', className = '' }) {
  const variants = {
    burg:    'bg-blush text-burg',
    gold:    'bg-yellow-100 text-yellow-800',
    green:   'bg-green-100 text-green-800',
    red:     'bg-red-100 text-red-800',
    blue:    'bg-blue-100 text-blue-800',
    dark:    'bg-burg/85 text-gold',
    verified:'bg-gold/90 text-burg',
  }
  return <span className={`badge ${variants[variant] || variants.burg} ${className}`}>{children}</span>
}
