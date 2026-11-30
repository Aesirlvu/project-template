"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { compose } from "@/lib/utils"

export type LoginValues = {
  email: string
  password: string
  rememberMe: boolean
}

export type LoginFormProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  title?: string
  description?: string
  footer?: React.ReactNode
  onSubmit?: (values: LoginValues) => void | Promise<void>
}

const LoginFormCard = compose.div<{ className?: string }>(() => ["w-full"])

const LoginFormBody = compose.form(() => ["flex flex-col gap-6"])

export function LoginForm({
  title = "Sign in",
  description = "Enter your credentials to continue.",
  footer,
  onSubmit,
  className,
  ...props
}: LoginFormProps) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    try {
      await onSubmit?.({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
        rememberMe: Boolean(data.get("rememberMe")),
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Card data-slot="login-form" className={LoginFormCard.toClass({ className })}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <LoginFormBody onSubmit={handleSubmit} {...props}>
          <FieldGroup>
            {error !== null ? <FieldError errors={[{ message: error }]} /> : null}
            <Field data-invalid={error !== null}>
              <FieldLabel htmlFor="login-email">Email</FieldLabel>
              <Input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={error !== null}
                required
              />
            </Field>
            <Field data-invalid={error !== null}>
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <Input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                minLength={8}
                aria-invalid={error !== null}
                required
              />
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="login-remember" name="rememberMe" defaultChecked />
              <FieldLabel htmlFor="login-remember">Remember me</FieldLabel>
            </Field>
          </FieldGroup>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </LoginFormBody>
      </CardContent>
      {footer !== undefined ? <CardFooter>{footer}</CardFooter> : null}
    </Card>
  )
}
