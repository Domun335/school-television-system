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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import ThemeToggle from '@/components/ThemeToggle'

import { useActionState, useState } from 'react'
import { signup } from '@/app/auth/auth'

export default function FirstSignup() {
  const [state, action, isPending] = useActionState(signup, undefined)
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
            <p className="text-sm text-muted-foreground">Pierwsza konfiguracja serwera</p>
          </div>
        </div>

        <Card className="w-full shadow-sm">
          <CardHeader>
            <CardTitle>Utwórz konto administratora</CardTitle>
            <CardDescription>
              To konto ma pełne uprawnienia. Konto dla sekretariatu dodasz później w panelu.
            </CardDescription>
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
                    placeholder="np. admin"
                    autoComplete="username"
                    aria-invalid={!!state?.errors?.name}
                  />
                  {state?.errors?.name && (
                    <FieldError>
                      {state.errors.name.map((item, i) => (
                        <p key={i}>{item}</p>
                      ))}
                    </FieldError>
                  )}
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
                      placeholder="Ustaw silne hasło"
                      autoComplete="new-password"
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
                  <FieldDescription className="text-xs">
                    Min. 8 znaków, co najmniej jedna litera i jedna cyfra.
                  </FieldDescription>
                  {state?.errors?.password && (
                    <FieldError>
                      {state.errors.password.map((item, i) => (
                        <p key={i}>{item}</p>
                      ))}
                    </FieldError>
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
                  {isPending ? 'Tworzenie użytkownika...' : 'Utwórz konto administratora'}
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
