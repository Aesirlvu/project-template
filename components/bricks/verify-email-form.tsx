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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export type VerifyEmailValues = {
  email: string
}

export type VerifyEmailFormProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  title?: string
  description?: string
  email?: string
  footer?: React.ReactNode
  onSubmit?: (values: VerifyEmailValues) => void | Promise<void>
}

export function VerifyEmailForm({
  title = "Verify your email",
  description = "We sent you a verification link. Open it to activate your account.",
  email,
  footer,
  onSubmit,
  className,
  ...props
}: VerifyEmailFormProps) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [sent, setSent] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = email ?? String(data.get("email") ?? "")
    setPending(true)
    setError(null)
    try {
      await onSubmit?.({ email: value })
      setSent(true)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Card data-slot="verify-email-form" className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-6" onSubmit={handleSubmit} {...props}>
          <FieldGroup>
            {email !== undefined ? (
              <FieldDescription>Sent to {email}.</FieldDescription>
            ) : (
              <Field data-invalid={error !== null}>
                <FieldLabel htmlFor="verify-email-email">Email</FieldLabel>
                <Input
                  id="verify-email-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={error !== null}
                  required
                />
              </Field>
            )}
            {sent ? (
              <FieldDescription>
                A new verification link is on its way. Check your inbox and spam folder.
              </FieldDescription>
            ) : null}
            {error !== null ? <FieldError errors={[{ message: error }]} /> : null}
          </FieldGroup>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Sending…" : "Resend verification email"}
          </Button>
        </form>
      </CardContent>
      {footer !== undefined ? <CardFooter>{footer}</CardFooter> : null}
    </Card>
  )
}
