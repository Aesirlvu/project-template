"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

export type AuthProvider = {
  id: string
  label: string
  icon?: React.ReactNode
}

export type AuthProvidersProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  providers: AuthProvider[]
  onSelect: (id: string) => void | Promise<void>
  label?: string
  disabled?: boolean
}

export function AuthProviders({
  providers,
  onSelect,
  label = "Or continue with",
  disabled = false,
  className,
  ...props
}: AuthProvidersProps) {
  const [pendingId, setPendingId] = React.useState<string | null>(null)

  async function handleSelect(id: string) {
    setPendingId(id)
    try {
      await onSelect(id)
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div data-slot="auth-providers" className={cn("flex flex-col gap-4", className)} {...props}>
      {label !== "" ? (
        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">{label}</span>
          <Separator className="flex-1" />
        </div>
      ) : null}
      <div className="grid gap-2">
        {providers.map((provider) => (
          <Button
            key={provider.id}
            type="button"
            variant="outline"
            className="w-full"
            disabled={disabled || pendingId !== null}
            onClick={() => {
              void handleSelect(provider.id)
            }}
          >
            {provider.icon !== undefined ? (
              <span aria-hidden="true" className="contents">
                {provider.icon}
              </span>
            ) : null}
            {pendingId === provider.id ? `${provider.label}…` : provider.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
