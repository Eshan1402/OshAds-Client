import { MotionConfig } from 'framer-motion'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { ToastProvider } from '@/context/ToastContext'
import type { ReactNode } from 'react'

/** The providers around the router: RouterProvider in the browser (main.tsx), StaticRouterProvider on the server (entry-server.tsx). */
export default function App({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <MotionConfig reducedMotion="user">
            {children}
          </MotionConfig>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
