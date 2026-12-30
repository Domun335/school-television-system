'use client'

import { AlertCircle, Eye, EyeOff, Tv } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import ThemeToggle from '@/components/ThemeToggle'

import { useActionState, useState } from 'react'
import { login } from '@/app/auth/auth'

export default function Login() {
  const [state, action, isPending] = useActionState(login, undefined)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center bg-muted/30 px-4 py-10">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="size-12 rounded-xl bg-brand text-brand-text flex items-center justify-center shadow-xs">
            <Tv className="size-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">System Telewizji Szkolnej</h1>
            <p className="text-sm text-muted-foreground">Panel zarządzania ekranami</p>
          </div>
        </div>

        <Card className="w-full shadow-sm">
          <CardHeader>
            <CardTitle>Zaloguj się</CardTitle>
            <CardDescription>Podaj nazwę użytkownika i hasło do panelu.</CardDescription>
          </CardHeader>

          <CardContent>
            <form action={action}>
              <FieldGroup className="gap-5">
                <Field data-invalid={!!state?.errors?.name}>
                  <FieldContent>
                    <FieldLabel htmlFor="name">Nazwa użytkownika</FieldLabel>
                  </FieldContent>
                  <Input
                    name="name"
                    id="name"
                    type="text"
                    placeholder="np. sekretariat"
                    autoComplete="username"
                    aria-invalid={!!state?.errors?.name}
                  />
                  {state?.errors?.name && <FieldError>{state.errors.name}</FieldError>}
                </Field>

                <Field data-invalid={!!state?.errors?.password}>
                  <FieldContent>
                    <FieldLabel htmlFor="password">Hasło</FieldLabel>
                  </FieldContent>
                  <div className="relative">
                    <Input
                      name="password"
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Wpisz hasło"
                      autoComplete="current-password"
                      className="pr-10"
                      aria-invalid={!!state?.errors?.password}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={showPassword ? 'Ukryj hasło' : 'Pokaż hasło'}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 size-7 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </Button>
                  </div>
                  {state?.errors?.password && (
                    <FieldError>{state.errors.password}</FieldError>
                  )}
                </Field>

                {state?.message && (
                  <Alert variant="destructive">
                    <AlertCircle />
                    <AlertDescription>{state.message}</AlertDescription>
                  </Alert>
                )}

                <Button disabled={isPending} type="submit" className="w-full cursor-pointer">
                  {isPending && <Spinner data-icon="inline-start" />}
                  {isPending ? 'Logowanie...' : 'Zaloguj się'}
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
