"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import { SignupForm, type SignupValues } from "@/components/bricks/signup-form"
import { compose } from "@/lib/utils"

export type SignupPageProps = {
  onSubmit?: (values: SignupValues) => void | Promise<void>
  loginHref?: string
}

const PageFooter = compose.span(() => [
  "flex flex-wrap items-center justify-center gap-x-4 gap-y-2",
])

const PageFooterLink = compose.a(() => [
  "touch-manipulation underline underline-offset-4 hover:text-foreground",
])

export function SignupPage({ onSubmit, loginHref = "/login" }: SignupPageProps) {
  return (
    <AuthShell>
      <SignupForm
        onSubmit={onSubmit}
        footer={
          <PageFooter>
            <PageFooterLink as={Link} href={loginHref}>
              Already have an account? Sign in
            </PageFooterLink>
          </PageFooter>
        }
      />
    </AuthShell>
  )
}
