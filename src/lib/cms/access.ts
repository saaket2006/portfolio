export function adminEmail(email: unknown, allowlist = process.env.ADMIN_EMAIL) {
  if (typeof email !== "string" || !allowlist) return null;
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(normalized)) return null;
  return allowlist.split(",").some(entry => entry.trim().toLowerCase() === normalized) ? normalized : null;
}

export function verifiedGoogleEmail(provider: unknown, verified: unknown, email: unknown) {
  return provider === "google" && verified === true ? adminEmail(email) : null;
}
