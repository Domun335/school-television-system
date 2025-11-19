import { Inter } from 'next/font/google'
import './globals.css'
import SubstitutionsList from '@/components/SubstitutionsList'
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
      <body
        className={`${inter.className} antialiased bg-linear-to-br from-gray-900 via-black to-gray-800`}
      >
        <div className="w-full h-[calc(100vh-166px)] flex gap-2">
          <SubstitutionsList />
          {children}
        </div>

        <div className="max-w-full">
          <NewsTicker />
          <InfoBar />
        </div>
      </body>
    </html>
  )
}
