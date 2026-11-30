"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import {
  ForgotPasswordForm,
  type ForgotPasswordValues,
} from "@/components/bricks/forgot-password-form"

export type ForgotPasswordPageProps = {
  onSubmit?: (values: ForgotPasswordValues) => void | Promise<void>
  loginHref?: string
}

export function ForgotPasswordPage({ onSubmit, loginHref = "/login" }: ForgotPasswordPageProps) {
  return (
    <AuthShell>
      <ForgotPasswordForm
        onSubmit={onSubmit}
        footer={
          <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link
              href={loginHref}
              className="touch-manipulation underline underline-offset-4 hover:text-foreground"
            >
              Back to sign in
            </Link>
          </span>
        }
      />
    </AuthShell>
  )
}
