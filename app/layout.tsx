import './../styles/globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'WrightKit - Free Online Tools',
  description: 'Free online calculators, converters, and utilities for finance, health, text, and more.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children
}
