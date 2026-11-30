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
import { compose } from "@/lib/utils"

export type ForgotPasswordValues = {
  email: string
}

export type ForgotPasswordFormProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  title?: string
  description?: string
  footer?: React.ReactNode
  onSubmit?: (values: ForgotPasswordValues) => void | Promise<void>
}

const ForgotPasswordFormCard = compose.div<{ className?: string }>(() => ["w-full"])

const ForgotPasswordFormBody = compose.form(() => ["flex flex-col gap-6"])

export function ForgotPasswordForm({
  title = "Forgot your password?",
  description = "Enter your email and we will send you a reset link.",
  footer,
  onSubmit,
  className,
  ...props
}: ForgotPasswordFormProps) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [sent, setSent] = React.useState(false)
  const [sentTo, setSentTo] = React.useState("")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get("email") ?? "")
    setPending(true)
    setError(null)
    try {
      await onSubmit?.({ email })
      setSentTo(email)
      setSent(true)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Card data-slot="forgot-password-form" className={ForgotPasswordFormCard.toClass({ className })}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {sent ? (
          <FieldDescription>
            If an account exists for {sentTo}, a reset link is on its way. Check your inbox and
            spam folder.
          </FieldDescription>
        ) : (
          <ForgotPasswordFormBody onSubmit={handleSubmit} {...props}>
            <FieldGroup>
              {error !== null ? <FieldError errors={[{ message: error }]} /> : null}
              <Field data-invalid={error !== null}>
                <FieldLabel htmlFor="forgot-password-email">Email</FieldLabel>
                <Input
                  id="forgot-password-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={error !== null}
                  required
                />
              </Field>
            </FieldGroup>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Sending…" : "Send reset link"}
            </Button>
          </ForgotPasswordFormBody>
        )}
      </CardContent>
      {footer !== undefined ? <CardFooter>{footer}</CardFooter> : null}
    </Card>
  )
}
