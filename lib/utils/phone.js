// Phone + CNIC normalization for Pakistani formats.
//
// The backend's /auth/register validates phone against
// ^03\d{2}-?\d{7}$ and CNIC against ^\d{5}-\d{7}-\d{1}$. Users type
// these in many shapes (spaces, +92, no dash, parentheses), so we
// normalize before sending — instead of rejecting with a confusing
// "Phone must be in format 0300-1234567" message.

// ── normalizePhone ──────────────────────────────────────────────
// Accepts:
//   "+92 300 1234567"  → "0300-1234567"
//   "+923001234567"    → "0300-1234567"
//   "03001234567"      → "0300-1234567"
//   "0300-1234567"     → "0300-1234567"
//   "0300 1234567"     → "0300-1234567"
//   "0092-300-1234567" → "0300-1234567"
// Returns the normalized "03XX-XXXXXXX" string, or the trimmed
// original if it can't be parsed (so the backend's own validation
// surfaces a clear error for genuinely bad input).
export function normalizePhone(raw) {
  if (!raw) return ''
  let s = String(raw).trim()

  // Strip spaces, parentheses, dots, dashes (we'll re-add one dash).
  s = s.replace(/[\s().-]/g, '')

  // +92 or 0092 country code → drop it, we want the 0 prefix.
  if (s.startsWith('+92')) s = '0' + s.slice(3)
  else if (s.startsWith('0092')) s = '0' + s.slice(4)
  else if (s.startsWith('92') && s.length === 12) s = '0' + s.slice(2) // 92300...

  // Now we expect 03XXXXXXXXX (11 digits starting with 03).
  if (/^03\d{9}$/.test(s)) {
    return `${s.slice(0, 4)}-${s.slice(4)}`
  }
  // Fallback: return whatever's left trimmed; the backend will reject
  // with a clear message if it still doesn't match.
  return s
}

// ── normalizeCnic ───────────────────────────────────────────────
// Accepts:
//   "12345 1234567 1"   → "12345-1234567-1"
//   "1234512345671"     → "12345-1234567-1"
//   "12345-1234567-1"   → "12345-1234567-1"
// Returns the normalized "XXXXX-XXXXXXX-X" string, or the trimmed
// original if it can't be parsed.
export function normalizeCnic(raw) {
  if (!raw) return ''
  let s = String(raw).trim().replace(/[\s.-]/g, '')
  if (/^\d{13}$/.test(s)) {
    return `${s.slice(0, 5)}-${s.slice(5, 12)}-${s.slice(12)}`
  }
  return s
}

// ── formatPhoneLive ─────────────────────────────────────────────
// Live formatter for the phone input as the user types — inserts
// the dash after the 4th digit (0300|1234567) so the field always
// shows the canonical shape. Returns {value} ready for the input.
export function formatPhoneLive(raw) {
  if (!raw) return ''
  // Keep digits + leading +
  let s = String(raw).replace(/[^\d+]/g, '')
  // Strip existing dashes we may have inserted
  s = s.replace(/-/g, '')
  // If user typed +92…, convert to 0… live for display
  if (s.startsWith('+92')) s = '0' + s.slice(3)
  else if (s.startsWith('0092')) s = '0' + s.slice(4)
  // Cap at 11 digits (03XX XXXXXXX)
  s = s.slice(0, 11)
  // Insert dash after position 4 once we have 5+ digits
  if (s.length > 4) return `${s.slice(0, 4)}-${s.slice(4)}`
  return s
}

// ── formatCnicLive ───────────────────────────────────────────────
// Live formatter for the CNIC input: "12345-1234567-1" as you type.
export function formatCnicLive(raw) {
  if (!raw) return ''
  let s = String(raw).replace(/\D/g, '').slice(0, 13)
  if (s.length > 12) return `${s.slice(0, 5)}-${s.slice(5, 12)}-${s.slice(12)}`
  if (s.length > 5) return `${s.slice(0, 5)}-${s.slice(5)}`
  return s
}
