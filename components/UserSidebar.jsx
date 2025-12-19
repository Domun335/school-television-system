'use client'

import { User2, LogOut, ChevronsUpDown, Sparkles } from 'lucide-react'

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'

import { logout } from '@/app/auth/auth'
import { fetcher } from '@/lib/helpers'
import { useEffect } from 'react'
import { toast } from 'sonner'
import Link from 'next/link'
import useSWR from 'swr'

export default function UserSidebar() {
  const { isMobile } = useSidebar()

  const { data: user, error, isLoading } = useSWR('/api/user', fetcher)

  useEffect(() => {
    if (error) {
      toast.error('Nie udało się załadować profilu użytkownika')
    }
  }, [error])

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger className="cursor-pointer" asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarFallback className="rounded-lg">
                  <User2 size={20} />
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                {isLoading ? (
                  <Skeleton className="h-3.5 mb-1 w-35" />
                ) : (
                  <span className="truncate font-medium">{user?.name}</span>
                )}
                <span className="truncate text-xs text-muted-foreground">
                  Administrator
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? 'top' : 'right'}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarFallback className="rounded-lg">
                    <User2 size={20} />
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">
                    {isLoading ? (
                      <Skeleton className="h-3.5 mb-1 w-25" />
                    ) : (
                      <span className="truncate font-medium">{user?.name}</span>
                    )}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Administrator
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem className="cursor-pointer" asChild>
              <Link href="/adminpanel/users">
                <Sparkles />
                Użytkownicy
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={async () => await logout()}
              className="cursor-pointer"
            >
              <LogOut />
              Wyloguj się
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
