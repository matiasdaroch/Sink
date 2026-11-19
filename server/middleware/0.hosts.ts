// MIK: split hosts. The dashboard is served from NUXT_PUBLIC_DASHBOARD_ORIGIN (links.mik.archi)
// and short links from NUXT_PUBLIC_SHORT_ORIGIN (mik.archi).
//   mik.archi/dashboard/...  -> links.mik.archi/dashboard/...
//   links.mik.archi/         -> links.mik.archi/dashboard
// Everything else (short links, /api, assets) is served on either host as before.
export default eventHandler((event) => {
  const { shortOrigin, dashboardOrigin } = useRuntimeConfig(event).public
  if (!shortOrigin || !dashboardOrigin)
    return

  const url = getRequestURL(event)
  const dashboard = new URL(dashboardOrigin)
  const short = new URL(shortOrigin)
  const isDashboardPath = url.pathname === '/dashboard' || url.pathname.startsWith('/dashboard/') || url.pathname === '/admin'

  if (url.host === short.host && isDashboardPath)
    return sendRedirect(event, `${dashboard.origin}${url.pathname === '/admin' ? '/dashboard' : url.pathname}${url.search}`, 302)

  if (url.host === dashboard.host && url.pathname === '/')
    return sendRedirect(event, '/dashboard', 302)
})
