import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import AppSidebar from '@/components/AppSidebar'
import ThemeToggle from '@/components/ThemeToggle'

export const metadata = {
  title: 'School TV System | Admin Panel',
}

export default function AdminPanelLayout({ children }) {
  return (
    <SidebarProvider
      style={{
        '--sidebar-width': '19rem',
      }}
    >
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 justify-between items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <ThemeToggle />
        </header>

        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
