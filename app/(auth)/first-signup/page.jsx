'use client'

import { Eye, EyeOff } from 'lucide-react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldContent, FieldLabel, FieldError } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { useActionState, useState } from 'react'
import { signup } from '@/app/auth/auth'

export default function FirstSignup() {
  const [state, action, isPending] = useActionState(signup, undefined)
  const [showPassword, setShowPassword] = useState(false)

  console.log(state)

  return (
    <main className="w-full h-screen flex items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Stwórz pierwszego użytkownika</CardTitle>
          <CardDescription>Podaj dane, aby stworzyć użytkownika</CardDescription>
        </CardHeader>

        <CardContent>
          <form action={action}>
            <div className="flex flex-col gap-6">
              <Field data-invalid={!!state?.errors?.name}>
                <FieldContent>
                  <FieldLabel htmlFor="name">Podaj nazwę</FieldLabel>
                </FieldContent>
                <Input
                  name="name"
                  id="name"
                  type="text"
                  placeholder="Nazwa"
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
                  <FieldLabel htmlFor="password">Podaj hasło</FieldLabel>
                </FieldContent>
                <div className="relative">
                  <Input
                    name="password"
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Hasło"
                    className="pr-8"
                    aria-invalid={!!state?.errors?.password}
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
                {state?.errors?.password && (
                  <FieldError>
                    {state.errors.password.map((item, i) => (
                      <p key={i}>{item}</p>
                    ))}
                  </FieldError>
                )}
              </Field>

              <div className="flex flex-col gap-3">
                <Button disabled={isPending} type="submit" className="w-full">
                  {isPending && <Spinner />}
                  {isPending ? 'Tworzenie użytkowika...' : 'Stwórz użytkownika'}
                </Button>
              </div>

              {state?.message && <p className="text-sm text-red-500">{state.message}</p>}
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
