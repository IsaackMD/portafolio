/**
 * Resolves a static asset path from `public/` against Vite's configured `BASE_URL`.
 * Leaves external URLs and inline data/blob URIs untouched.
 */
export function assetUrl(path) {
  if (!path || /^(https?:|data:|blob:)/.test(path)) {
    return path
  }
  const base = import.meta.env.BASE_URL.endsWith("/")
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`
  return `${base}${path.replace(/^\/+/, "")}`
}
