/** "2.3 MB" / "120 KB" (1 MB = 1 048 576 bytes); '' when unknown. */
export function formatSize(bytes: unknown): string {
  const n = Number(bytes)
  if (!n) return ''
  return n >= 1024 * 1024 ? `${(n / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`
}
