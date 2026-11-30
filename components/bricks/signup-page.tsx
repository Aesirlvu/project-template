"use client"

import Link from "next/link"

import { AuthShell } from "@/components/bricks/auth-shell"
import { SignupForm, type SignupValues } from "@/components/bricks/signup-form"

export type SignupPageProps = {
  onSubmit?: (values: SignupValues) => void | Promise<void>
  loginHref?: string
}

export function SignupPage({ onSubmit, loginHref = "/login" }: SignupPageProps) {
  return (
    <AuthShell>
      <SignupForm
        onSubmit={onSubmit}
        footer={
          <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link
              href={loginHref}
              className="touch-manipulation underline underline-offset-4 hover:text-foreground"
            >
              Already have an account? Sign in
            </Link>
          </span>
        }
      />
    </AuthShell>
  )
}
