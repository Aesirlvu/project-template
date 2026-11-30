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

export type SignupValues = {
  name: string
  email: string
  password: string
  terms: boolean
}

export type SignupFormProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  title?: string
  description?: string
  footer?: React.ReactNode
  onSubmit?: (values: SignupValues) => void | Promise<void>
}

const SignupFormCard = compose.div<{ className?: string }>(() => ["w-full"])

const SignupFormBody = compose.form(() => ["flex flex-col gap-6"])

export function SignupForm({
  title = "Create account",
  description = "Start by choosing a name and password.",
  footer,
  onSubmit,
  className,
  ...props
}: SignupFormProps) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    try {
      await onSubmit?.({
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
        terms: Boolean(data.get("terms")),
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Card data-slot="signup-form" className={SignupFormCard.toClass({ className })}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <SignupFormBody onSubmit={handleSubmit} {...props}>
          <FieldGroup>
            {error !== null ? <FieldError errors={[{ message: error }]} /> : null}
            <Field data-invalid={error !== null}>
              <FieldLabel htmlFor="signup-name">Name</FieldLabel>
              <Input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Ada Lovelace"
                aria-invalid={error !== null}
                required
              />
            </Field>
            <Field data-invalid={error !== null}>
              <FieldLabel htmlFor="signup-email">Email</FieldLabel>
              <Input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={error !== null}
                required
              />
            </Field>
            <Field data-invalid={error !== null}>
              <FieldLabel htmlFor="signup-password">Password</FieldLabel>
              <Input
                id="signup-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                aria-invalid={error !== null}
                required
              />
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="signup-terms" name="terms" required />
              <FieldLabel htmlFor="signup-terms">I agree to the terms</FieldLabel>
            </Field>
          </FieldGroup>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Creating account…" : "Create account"}
          </Button>
        </SignupFormBody>
      </CardContent>
      {footer !== undefined ? <CardFooter>{footer}</CardFooter> : null}
    </Card>
  )
}
