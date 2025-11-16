import { Inter } from 'next/font/google'
import './globals.css'
import InfoBar from '@/components/info-bar'

const inter = Inter({
  subsets: ['latin'],
})

export const metadata = {
  title: 'School TV System',
  description: 'School TV Application',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body className={`${inter.className} antialiased`}>
        {children}
        <InfoBar />
      </body>
    </html>
  )
}
