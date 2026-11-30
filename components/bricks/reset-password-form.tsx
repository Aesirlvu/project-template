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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { compose } from "@/lib/utils"

export type ResetPasswordValues = {
  password: string
  confirmPassword: string
}

export type ResetPasswordFormProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  title?: string
  description?: string
  footer?: React.ReactNode
  onSubmit?: (values: ResetPasswordValues) => void | Promise<void>
}

const ResetPasswordFormCard = compose.div<{ className?: string }>(() => ["w-full"])

const ResetPasswordFormBody = compose.form(() => ["flex flex-col gap-6"])

export function ResetPasswordForm({
  title = "Reset password",
  description = "Choose a new password for your account.",
  footer,
  onSubmit,
  className,
  ...props
}: ResetPasswordFormProps) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const password = String(data.get("password") ?? "")
    const confirmPassword = String(data.get("confirmPassword") ?? "")
    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    setPending(true)
    setError(null)
    try {
      await onSubmit?.({ password, confirmPassword })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Card data-slot="reset-password-form" className={ResetPasswordFormCard.toClass({ className })}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ResetPasswordFormBody onSubmit={handleSubmit} {...props}>
          <FieldGroup>
            {error !== null ? <FieldError errors={[{ message: error }]} /> : null}
            <Field data-invalid={error !== null}>
              <FieldLabel htmlFor="reset-password-password">New password</FieldLabel>
              <Input
                id="reset-password-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                aria-invalid={error !== null}
                required
              />
            </Field>
            <Field data-invalid={error !== null}>
              <FieldLabel htmlFor="reset-password-confirm">Confirm password</FieldLabel>
              <Input
                id="reset-password-confirm"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                aria-invalid={error !== null}
                required
              />
            </Field>
          </FieldGroup>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Resetting…" : "Reset password"}
          </Button>
        </ResetPasswordFormBody>
      </CardContent>
      {footer !== undefined ? <CardFooter>{footer}</CardFooter> : null}
    </Card>
  )
}
