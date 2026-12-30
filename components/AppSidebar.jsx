'use client'

import {
  Tv,
  LayoutDashboard,
  MonitorPlay,
  Megaphone,
  CalendarSync,
  Images,
  ScrollText,
  Sparkles,
  Globe,
  ExternalLink,
  Users,
  ShieldAlert,
  Download,
} from 'lucide-react'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarFooter,
} from '@/components/ui/sidebar'

import UserSidebar from '@/components/UserSidebar'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'

const navGroups = [
  {
    title: 'Zarządzanie Treścią',
    items: [
      {
        title: 'Pulpit',
        url: '/adminpanel',
        icon: LayoutDashboard,
      },
      {
        title: 'Treść centralna',
        url: '/adminpanel/centerContent',
        icon: MonitorPlay,
      },
      {
        title: 'Ogłoszenia',
        url: '/adminpanel/announcement',
        icon: Megaphone,
      },
      {
        title: 'Zastępstwa',
        url: '/adminpanel/substitutions',
        icon: CalendarSync,
      },
      {
        title: 'Galeria',
        url: '/adminpanel/gallery',
        icon: Images,
      },
      {
        title: 'Pasek Informacyjny',
        url: '/adminpanel/newsticker',
        icon: ScrollText,
      },
    ],
  },
  {
    title: 'Dodatkowe Opcje',
    items: [
      {
        title: 'Szczęśliwy Numerek',
        url: '/adminpanel/luckynumber',
        icon: Sparkles,
      },
      {
        title: 'Iframe',
        url: '/adminpanel/iframe',
        icon: Globe,
      },
    ],
  },
]

export default function AppSidebar({ ...props }) {
  const pathname = usePathname()
  const { data: user } = useSWR('/api/user', fetcher)
  const isAdmin = user?.role === 'admin'

  return (
    <Sidebar variant="floating" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/adminpanel" className="flex items-center gap-3">
                <div className="bg-brand text-brand-text flex aspect-square size-9 items-center justify-center rounded-xl shadow-xs font-bold">
                  <Tv className="size-5" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-bold text-sm tracking-tight">School TV System</span>
                  <span className="text-xs text-muted-foreground">Panel Administracyjny</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        {navGroups.map((group) => (
          <SidebarGroup key={group.title} className="py-2">
            <SidebarGroupLabel className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground/80">
              {group.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive =
                    item.url === '/adminpanel'
                      ? pathname === '/adminpanel'
                      : pathname.startsWith(item.url)

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className={`transition-colors cursor-pointer ${
                          isActive ? 'bg-brand-muted text-brand font-semibold' : 'hover:bg-accent'
                        }`}
                      >
                        <Link href={item.url} className="flex items-center gap-2.5">
                          <Icon
                            className={`size-4 ${isActive ? 'text-brand' : 'text-muted-foreground'}`}
                          />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {isAdmin && (
          <SidebarGroup className="py-2">
            <SidebarGroupLabel className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground/80">
              Administracja
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith('/adminpanel/users')}
                    className={`transition-colors cursor-pointer ${
                      pathname.startsWith('/adminpanel/users')
                        ? 'bg-brand-muted text-brand font-semibold'
                        : 'hover:bg-accent'
                    }`}
                  >
                    <Link href="/adminpanel/users" className="flex items-center gap-2.5">
                      <Users className="size-4 text-muted-foreground" />
                      <span>Użytkownicy</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith('/adminpanel/audit')}
                    className={`transition-colors cursor-pointer ${
                      pathname.startsWith('/adminpanel/audit')
                        ? 'bg-brand-muted text-brand font-semibold'
                        : 'hover:bg-accent'
                    }`}
                  >
                    <Link href="/adminpanel/audit" className="flex items-center gap-2.5">
                      <ShieldAlert className="size-4 text-muted-foreground" />
                      <span>Dziennik aktywności</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton asChild className="transition-colors cursor-pointer hover:bg-accent">
                    <a href="/api/backup" download className="flex items-center gap-2.5">
                      <Download className="size-4 text-muted-foreground" />
                      <span>Kopia zapasowa (JSON)</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup className="mt-auto py-2">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  className="bg-primary/5 hover:bg-primary/10 text-foreground border border-border/60"
                >
                  <Link href="/" target="_blank" className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-medium">
                      <Tv className="size-3.5 text-brand" />
                      Podgląd tablicy (TV)
                    </span>
                    <ExternalLink className="size-3 text-muted-foreground" />
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <UserSidebar />
        <p className="text-[10px] text-center text-muted-foreground/70 mt-1">Dominik Zwoliński</p>
      </SidebarFooter>
    </Sidebar>
  )
}
