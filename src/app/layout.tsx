import type { ReactNode } from 'react'
import './globals.css'

// Bare root layout shared by the site and the embedded Studio.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
