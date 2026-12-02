/**
 * What went wrong, in the words of whoever said it.
 *
 * The provider SDKs put the provider's own message in `.error`, and the
 * daemon's proxy answers its own failures -- no key, the daily cap, a provider
 * that cannot be reached -- in that same shape so the SDK raises them alike.
 */
export function mensajeDe(causa: unknown): string {
  const cuerpo = (causa as { error?: { error?: { message?: string }; message?: string } } | null)
    ?.error
  return (
    cuerpo?.error?.message ??
    cuerpo?.message ??
    (causa instanceof Error ? causa.message : String(causa))
  )
}
