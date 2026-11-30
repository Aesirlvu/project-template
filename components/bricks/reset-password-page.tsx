"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import {
  ResetPasswordForm,
  type ResetPasswordValues,
} from "@/components/bricks/reset-password-form"
import { compose } from "@/lib/utils"

export type ResetPasswordPageProps = {
  onSubmit?: (values: ResetPasswordValues) => void | Promise<void>
  loginHref?: string
}

const PageFooter = compose.span(() => [
  "flex flex-wrap items-center justify-center gap-x-4 gap-y-2",
])

const PageFooterLink = compose.a(() => [
  "touch-manipulation underline underline-offset-4 hover:text-foreground",
])

export function ResetPasswordPage({ onSubmit, loginHref = "/login" }: ResetPasswordPageProps) {
  return (
    <AuthShell>
      <ResetPasswordForm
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
