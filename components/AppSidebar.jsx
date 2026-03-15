import { GalleryVerticalEnd } from 'lucide-react'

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

const data = {
  navMain: [
    {
      title: 'Zarządzanie Trescią',
      items: [
        {
          title: 'Panel główny',
          url: '/adminpanel',
        },
        {
          title: 'Treść centralna',
          url: '/adminpanel/centerContent',
        },
        {
          title: 'Ogłoszenia',
          url: '/adminpanel/announcement',
        },
        {
          title: 'Zastępstwa',
          url: '/adminpanel/substitutions',
        },
        {
          title: 'Galeria',
          url: '/adminpanel/gallery',
        },
        {
          title: 'Pasek Informacyjny',
          url: '/adminpanel/newsticker',
        },
      ],
    },
    {
      title: 'Dodatkowe Opcje',
      items: [
        {
          title: 'Szczęśliwy Numerek',
          url: '/adminpanel/luckynumber',
        },
        {
          title: 'Iframe',
          url: '/adminpanel/iframe',
        },
      ],
    },
  ],
}

export default function AppSidebar({ ...props }) {
  return (
    <Sidebar variant="floating" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <GalleryVerticalEnd className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-medium">School TV System</span>
                  <span className="">v2.0.0 beta</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {data.navMain.map((item) => (
          <SidebarGroup key={item.title}>
            <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {item.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <Link href={item.url}>{item.title}</Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <UserSidebar />

        <Link
          href="https://github.com/Domun335"
          target="_blank"
          className="text-xs text-center mt-2"
        >
          Stworzone przez Dominik Zwolińskiego
        </Link>
      </SidebarFooter>
    </Sidebar>
  )
}
