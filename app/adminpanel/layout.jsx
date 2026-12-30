import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import AppSidebar from '@/components/AppSidebar'
import ThemeToggle from '@/components/ThemeToggle'
import AdminThemeWrapper from '@/components/AdminThemeWrapper'
import AdminBreadcrumb from '@/components/admin/AdminBreadcrumb'
import { Tv, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const metadata = {
  title: 'School TV System | Panel Administracyjny',
}

export default function AdminPanelLayout({ children }) {
  return (
    <AdminThemeWrapper>
      <SidebarProvider
        style={{
          '--sidebar-width': '19rem',
        }}
      >
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 justify-between items-center gap-3 px-6 border-b bg-background/80 backdrop-blur-xs sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="-ml-1 cursor-pointer" />
              <Separator orientation="vertical" className="h-4 hidden sm:block" />
              <AdminBreadcrumb />
            </div>

            <div className="flex items-center gap-3">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="gap-2 text-xs font-medium cursor-pointer"
              >
                <Link href="/" target="_blank">
                  <Tv data-icon="inline-start" className="text-brand" />
                  <span>Otwórz ekran TV</span>
                  <ExternalLink data-icon="inline-end" className="text-muted-foreground" />
                </Link>
              </Button>
              <ThemeToggle />
            </div>
          </header>

          <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full [&:has(>[data-dashboard])]:py-4">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AdminThemeWrapper>
  )
}
