"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { compose } from "@/lib/utils"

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

const AuthProvidersRoot = compose.div<{ className?: string }>(() => ["flex flex-col gap-4"])

const AuthProvidersLabel = compose.div(() => ["flex items-center gap-3"])

const AuthProvidersLabelText = compose.span(() => ["text-xs text-muted-foreground"])

const AuthProvidersList = compose.div(() => ["grid gap-2"])

const AuthProvidersIcon = compose.span(() => ["contents"])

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
    <AuthProvidersRoot data-slot="auth-providers" className={className} {...props}>
      {label !== "" ? (
        <AuthProvidersLabel>
          <Separator className="flex-1" />
          <AuthProvidersLabelText>{label}</AuthProvidersLabelText>
          <Separator className="flex-1" />
        </AuthProvidersLabel>
      ) : null}
      <AuthProvidersList>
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
              <AuthProvidersIcon aria-hidden="true">
                {provider.icon}
              </AuthProvidersIcon>
            ) : null}
            {pendingId === provider.id ? `${provider.label}…` : provider.label}
          </Button>
        ))}
      </AuthProvidersList>
    </AuthProvidersRoot>
  )
}
