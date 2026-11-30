"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import { VerifyEmailForm, type VerifyEmailValues } from "@/components/bricks/verify-email-form"

export type VerifyEmailPageProps = {
  email?: string
  onSubmit?: (values: VerifyEmailValues) => void | Promise<void>
  loginHref?: string
}

export function VerifyEmailPage({ email, onSubmit, loginHref = "/login" }: VerifyEmailPageProps) {
  return (
    <AuthShell>
      <VerifyEmailForm
        email={email}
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
