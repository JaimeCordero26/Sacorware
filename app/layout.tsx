import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SacorWare — Productos Rena Ware',
  description: 'Descubre las mejores ofertas en productos Rena Ware. Cocina, hogar y más.',
  openGraph: {
    title: 'SacorWare — Productos Rena Ware',
    description: 'Las mejores ofertas en productos Rena Ware',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${geist.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  )
}
