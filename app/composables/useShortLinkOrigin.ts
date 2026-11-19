// MIK: the origin and host short links are shown and copied with. The dashboard runs on
// links.mik.archi, but links resolve on mik.archi (NUXT_PUBLIC_SHORT_ORIGIN).
export function useShortLinkOrigin() {
  const { shortOrigin } = useRuntimeConfig().public
  const request = useRequestURL()
  const url = shortOrigin ? new URL(shortOrigin) : request
  return { origin: url.origin, host: url.host }
}
