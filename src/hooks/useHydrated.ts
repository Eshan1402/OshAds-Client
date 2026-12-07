import { useSyncExternalStore } from 'react'

const noop = () => () => {}
/** False on the server and while the browser hydrates server HTML, true after. Gate browser-only values with it so both renders match. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false)
