import { Inter } from 'next/font/google'
import './globals.css'
import NewsTicker from '@/components/NewsTicker'
import InfoBar from '@/components/InfoBar'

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
        <div className="absolute bottom-0 max-w-full">
          <NewsTicker />
          <InfoBar />
        </div>
      </body>
    </html>
  )
}
