import { useEffect, useState, type AnchorHTMLAttributes } from 'react'

// Minimal hash router: #/lesson/1/grammar → ['lesson', '1', 'grammar'];
// an optional ?query is exposed separately.
const read = () => {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [path, q = ''] = raw.split('?')
  return { segs: path.split('/').filter(Boolean), query: new URLSearchParams(q) }
}

export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => setRoute(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const navigate = (to: string) => {
  window.location.hash = to.startsWith('/') ? to : `/${to}`
}

export function Link({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href={`#${to.startsWith('/') ? to : `/${to}`}`} {...rest} />
}
