"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import { VerifyEmailForm, type VerifyEmailValues } from "@/components/bricks/verify-email-form"
import { compose } from "@/lib/utils"

export type VerifyEmailPageProps = {
  email?: string
  onSubmit?: (values: VerifyEmailValues) => void | Promise<void>
  loginHref?: string
}

const PageFooter = compose.span(() => [
  "flex flex-wrap items-center justify-center gap-x-4 gap-y-2",
])

const PageFooterLink = compose.a(() => [
  "touch-manipulation underline underline-offset-4 hover:text-foreground",
])

export function VerifyEmailPage({ email, onSubmit, loginHref = "/login" }: VerifyEmailPageProps) {
  return (
    <AuthShell>
      <VerifyEmailForm
        email={email}
        onSubmit={onSubmit}
        footer={
          <PageFooter>
            <PageFooterLink as={Link} href={loginHref}>
              Back to sign in
            </PageFooterLink>
          </PageFooter>
        }
      />
    </AuthShell>
  )
}
