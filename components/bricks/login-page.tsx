"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import { LoginForm, type LoginValues } from "@/components/bricks/login-form"
import { compose } from "@/lib/utils"

export type LoginPageProps = {
  onSubmit?: (values: LoginValues) => void | Promise<void>
  forgotPasswordHref?: string
  signUpHref?: string
}

const PageFooter = compose.span(() => [
  "flex flex-wrap items-center justify-center gap-x-4 gap-y-2",
])

const PageFooterLink = compose.a(() => [
  "touch-manipulation underline underline-offset-4 hover:text-foreground",
])

export function LoginPage({
  onSubmit,
  forgotPasswordHref = "/forgot-password",
  signUpHref = "/signup",
}: LoginPageProps) {
  return (
    <AuthShell>
      <LoginForm
        onSubmit={onSubmit}
        footer={
          <PageFooter>
            <PageFooterLink as={Link} href={forgotPasswordHref}>
              Forgot your password?
            </PageFooterLink>
            <PageFooterLink as={Link} href={signUpHref}>
              Create an account
            </PageFooterLink>
          </PageFooter>
        }
      />
    </AuthShell>
  )
}
