'use client'

import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export default function AdminErrorState({
  title = 'Nie udało się pobrać danych',
  description = 'Sprawdź połączenie z serwerem lokalnym i spróbuj ponownie.',
  onRetry,
}) {
  return (
    <div className="py-12 flex items-center justify-center">
      <div className="w-full max-w-lg flex flex-col gap-4">
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{description}</AlertDescription>
        </Alert>
        {onRetry && (
          <div className="flex justify-center">
            <Button variant="outline" size="sm" onClick={onRetry} className="cursor-pointer">
              <RefreshCw data-icon="inline-start" />
              Odśwież
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
