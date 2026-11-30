"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import { LoginForm, type LoginValues } from "@/components/bricks/login-form"

export type LoginPageProps = {
  onSubmit?: (values: LoginValues) => void | Promise<void>
  forgotPasswordHref?: string
  signUpHref?: string
}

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
          <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link
              href={forgotPasswordHref}
              className="touch-manipulation underline underline-offset-4 hover:text-foreground"
            >
              Forgot your password?
            </Link>
            <Link
              href={signUpHref}
              className="touch-manipulation underline underline-offset-4 hover:text-foreground"
            >
              Create an account
            </Link>
          </span>
        }
      />
    </AuthShell>
  )
}
