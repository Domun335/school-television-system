'use client'

import { Eye, EyeOff, ShieldAlert, ShieldCheck } from 'lucide-react'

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
import { Field, FieldContent, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import useSWRMutation from 'swr/mutation'
import { mutator } from '@/lib/helpers'
import { useState } from 'react'
import { toast } from 'sonner'

export default function UserCreateSheet({ open, setOpen, mutate }) {
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('editor')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const { trigger, isMutating } = useSWRMutation('/api/user', mutator)

  const restoreData = () => {
    setName('')
    setPassword('')
    setRole('editor')
    setError(null)
  }

  const handleSubmit = async () => {
    const createData = { name, password, role }

    const res = await trigger({ id: undefined, data: createData, method: 'POST' })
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
          <SheetTitle>Stwórz użytkownika</SheetTitle>
          <SheetDescription>
            Wprowadź dane nowego konta oraz wybierz rolę uprawnień w systemie.
          </SheetDescription>
        </SheetHeader>

        <div className="grid flex-1 auto-rows-min gap-6 px-4">
          <Field>
            <FieldLabel>Nazwa</FieldLabel>
            <FieldContent>
              <Input
                id="name"
                placeholder="Nazwa użytkownika"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.name?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Rola w systemie</FieldLabel>
            <FieldContent>
              <Select value={role} onValueChange={setRole} disabled={isMutating}>
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz rolę" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="editor">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="size-4 text-emerald-500" />
                      <span>Edytor (zarządzanie treścią tablicy)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="admin">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="size-4 text-amber-500" />
                      <span>Administrator (pełen dostęp do kont i ustawień)</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Hasło</FieldLabel>
            <FieldContent>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Hasło użytkownika (min. 8 znaków, cyfra i litera)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isMutating}
                  className="pr-8"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
              <FieldError>
                {error?.password?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          {error && typeof error === 'string' && (
            <p className="text-sm text-red-500 col-span-full">{error}</p>
          )}
        </div>

        <SheetFooter>
          <Button onClick={handleSubmit} disabled={isMutating} className="cursor-pointer">
            {isMutating && <Spinner className="size-4 mr-2" />}
            {isMutating ? 'Tworzenie...' : 'Stwórz użytkownika'}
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
