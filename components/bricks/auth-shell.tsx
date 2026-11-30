"use client"

import * as React from "react"

import { compose } from "@/lib/utils"

export type AuthShellProps = React.ComponentProps<"div"> & {
  title?: string
  description?: string
  footer?: React.ReactNode
}

const AuthShellRoot = compose.div<{ className?: string }>(() => [
  "flex min-h-dvh flex-col items-center justify-center bg-background px-6 text-foreground",
  "pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]",
])

const AuthShellContent = compose.div(() => ["flex w-full max-w-sm flex-col gap-6"])

const AuthShellHeader = compose.header(() => ["flex flex-col gap-2 text-center"])

const AuthShellTitle = compose.h1(() => [
  "font-heading text-2xl font-semibold tracking-wider uppercase",
])

const AuthShellDescription = compose.p(() => ["text-sm text-muted-foreground"])

const AuthShellFooter = compose.div(() => [
  "text-center text-sm text-muted-foreground",
])

export function AuthShell({ title, description, footer, className, children, ...props }: AuthShellProps) {
  return (
    <AuthShellRoot data-slot="auth-shell" className={className} {...props}>
      <AuthShellContent>
        {title !== undefined || description !== undefined ? (
          <AuthShellHeader>
            {title !== undefined ? <AuthShellTitle>{title}</AuthShellTitle> : null}
            {description !== undefined ? (
              <AuthShellDescription>{description}</AuthShellDescription>
            ) : null}
          </AuthShellHeader>
        ) : null}
        {children}
        {footer !== undefined ? <AuthShellFooter>{footer}</AuthShellFooter> : null}
      </AuthShellContent>
    </AuthShellRoot>
  )
}
