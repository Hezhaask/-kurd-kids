import { useSyncExternalStore } from 'react'

const sub = (f: () => void) => {
  addEventListener('hashchange', f)
  return () => removeEventListener('hashchange', f)
}
const get = () => location.hash.replace(/^#\/?/, '')

/** Hash routing works on GitHub Pages and offline without any server rules. */
export const useRoute = () => useSyncExternalStore(sub, get).split('/')
export const go = (path: string) => {
  location.hash = '/' + path
}
