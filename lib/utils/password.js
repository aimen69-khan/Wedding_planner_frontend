// Password strength scoring — used by the signup page's strength
// meter. Returns a 0–4 score plus a label and Tailwind colour classes.
//
// Scoring is deliberately simple and visible (the user sees the bar
// move as they type), not a security audit. It rewards length, mixed
// character classes, and a couple of common-sense penalties.

export function scorePassword(pw) {
  if (!pw) return { score: 0, label: '—', color: 'bg-gray-200', text: 'text-gray-400' }

  let score = 0
  if (pw.length >= 8)  score += 1
  if (pw.length >= 12) score += 1
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1
  if (/\d/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1
  // cap at 4
  if (score > 4) score = 4
  if (pw.length < 8) score = Math.min(score, 1)

  const map = [
    { label: 'Too short',  color: 'bg-red-400',    text: 'text-red-500' },
    { label: 'Weak',       color: 'bg-orange-400',  text: 'text-orange-500' },
    { label: 'Fair',       color: 'bg-yellow-400',  text: 'text-yellow-600' },
    { label: 'Good',       color: 'bg-lime-500',    text: 'text-lime-600' },
    { label: 'Strong',      color: 'bg-green-500',  text: 'text-green-600' },
  ]
  return { score, ...map[score] }
}
