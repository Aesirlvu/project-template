"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type AuthShellProps = React.ComponentProps<"div"> & {
  title?: string
  description?: string
  footer?: React.ReactNode
}

export function AuthShell({ title, description, footer, className, children, ...props }: AuthShellProps) {
  return (
    <div
      data-slot="auth-shell"
      className={cn(
        "flex min-h-dvh flex-col items-center justify-center bg-background px-6 text-foreground",
        "pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]",
        className
      )}
      {...props}
    >
      <div className="flex w-full max-w-sm flex-col gap-6">
        {title !== undefined || description !== undefined ? (
          <header className="flex flex-col gap-2 text-center">
            {title !== undefined ? (
              <h1 className="font-heading text-2xl font-semibold tracking-wider uppercase">{title}</h1>
            ) : null}
            {description !== undefined ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </header>
        ) : null}
        {children}
        {footer !== undefined ? (
          <div className="text-center text-sm text-muted-foreground">{footer}</div>
        ) : null}
      </div>
    </div>
  )
}
