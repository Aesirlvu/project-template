"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import {
  ResetPasswordForm,
  type ResetPasswordValues,
} from "@/components/bricks/reset-password-form"

export type ResetPasswordPageProps = {
  onSubmit?: (values: ResetPasswordValues) => void | Promise<void>
  loginHref?: string
}

export function ResetPasswordPage({ onSubmit, loginHref = "/login" }: ResetPasswordPageProps) {
  return (
    <AuthShell>
      <ResetPasswordForm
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
