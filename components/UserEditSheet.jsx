'use client'

import { Eye, EyeOff } from 'lucide-react'

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import useSWRMutation from 'swr/mutation'
import { mutator } from '@/lib/helpers'
import { useState } from 'react'
import { toast } from 'sonner'

export default function UserEditSheet({ open, setOpen, data, mutate }) {
  const [name, setName] = useState(data.name)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const { trigger, isMutating } = useSWRMutation('/api/user', mutator)

  const restoreData = () => {
    setName(data.name)
    setPassword('')
    setError(null)
  }

  const handleSubmit = async () => {
    const updateData = { name }
    if (password !== '') updateData.password = password

    const res = await trigger({ id: data.id, data: updateData, method: 'PATCH' })
    const resData = await res.json()

    if (!res.ok) {
      setError(resData?.message)
    } else {
      toast.success(resData?.message)
      restoreData()
      setOpen(false)
    }

    await mutate()
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edytuj użytkownika</SheetTitle>
          <SheetDescription>
            Wprowadź zmiany w odpowiednie pola. Zapisz po dokonanych zmianach.
          </SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-6 px-4">
          <div className="grid gap-3">
            <Label htmlFor="name">Nazwa</Label>
            <Input
              id="name"
              placeholder="Nazwa użytkownika"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isMutating}
              aria-invalid={error}
            />
            {error && (
              <div className="text-sm text-red-500">
                {error?.name?.map((n, i) => (
                  <p key={i}>{n}</p>
                ))}
              </div>
            )}
          </div>
          <div className="grid gap-3">
            <Label htmlFor="password">Hasło</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Ustaw nowe hasło"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isMutating}
                className="pr-8"
                aria-invalid={error}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>
            {error && (
              <div className="text-sm text-red-500">
                {error?.password?.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}
          </div>

          {error && !error.name && !error.password && (
            <p className="text-sm text-red-500 col-span-full">{error}</p>
          )}
        </div>
        <SheetFooter>
          <Button onClick={handleSubmit} disabled={isMutating}>
            {isMutating && <Spinner />}
            {isMutating ? 'Zapisywanie...' : 'Zapisz zmiany'}
          </Button>
          <SheetClose asChild>
            <Button variant="outline" onClick={restoreData} disabled={isMutating}>
              Anuluj
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
