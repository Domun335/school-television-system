'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

const ROUTE_LABELS = {
  '/adminpanel': 'Pulpit',
  '/adminpanel/centerContent': 'Treść centralna',
  '/adminpanel/announcement': 'Ogłoszenia',
  '/adminpanel/substitutions': 'Zastępstwa',
  '/adminpanel/gallery': 'Galeria',
  '/adminpanel/newsticker': 'Pasek wiadomości',
  '/adminpanel/luckynumber': 'Szczęśliwy numerek',
  '/adminpanel/iframe': 'Osadzona strona',
  '/adminpanel/users': 'Użytkownicy',
  '/adminpanel/audit': 'Dziennik aktywności',
}

export default function AdminBreadcrumb() {
  const pathname = usePathname()
  const isRoot = pathname === '/adminpanel'
  const currentLabel = ROUTE_LABELS[pathname] || 'Panel'

  return (
    <Breadcrumb className="hidden sm:block">
      <BreadcrumbList>
        <BreadcrumbItem>
          {isRoot ? (
            <BreadcrumbPage>Pulpit</BreadcrumbPage>
          ) : (
            <BreadcrumbLink asChild>
              <Link href="/adminpanel">Panel</Link>
            </BreadcrumbLink>
          )}
        </BreadcrumbItem>

        {!isRoot && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{currentLabel}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
