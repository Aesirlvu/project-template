"use client"

import { IconBrandApple, IconBrandGithub, IconBrandGoogle } from "@tabler/icons-react"

import { AuthProviders } from "@/components/bricks/auth-providers"
import { ForgotPasswordForm } from "@/components/bricks/forgot-password-form"
import { LoginForm } from "@/components/bricks/login-form"
import { ResetPasswordForm } from "@/components/bricks/reset-password-form"
import { SignupForm } from "@/components/bricks/signup-form"
import { VerifyEmailForm } from "@/components/bricks/verify-email-form"

import { ShowcaseDemo, ShowcaseSection } from "../_components/showcase-section"

async function resolveAfter(delay: number) {
  await new Promise((resolve) => setTimeout(resolve, delay))
}

async function stubSubmit() {
  await resolveAfter(700)
}

async function stubSelect() {
  await resolveAfter(700)
}

async function failingSubmit() {
  await resolveAfter(500)
  throw new Error("Invalid email or password.")
}

export default function ShowcaseBricksPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      <ShowcaseSection
        id="login-form"
        title="Login form"
        description="Email, password and remember me. Owns its pending and error state and calls the async onSubmit prop."
      >
        <ShowcaseDemo label="login-form">
          <div className="w-full max-w-sm">
            <LoginForm onSubmit={stubSubmit} />
          </div>
        </ShowcaseDemo>
        <ShowcaseDemo label="error state">
          <div className="w-full max-w-sm">
            <LoginForm onSubmit={failingSubmit} />
          </div>
        </ShowcaseDemo>
      </ShowcaseSection>

      <ShowcaseSection
        id="signup-form"
        title="Signup form"
        description="Name, email, password and a terms checkbox."
      >
        <ShowcaseDemo label="signup-form">
          <div className="w-full max-w-sm">
            <SignupForm onSubmit={stubSubmit} />
          </div>
        </ShowcaseDemo>
      </ShowcaseSection>

      <ShowcaseSection
        id="forgot-password-form"
        title="Forgot password form"
        description="Asks for the email and then shows a confirmation state instead of the form."
      >
        <ShowcaseDemo label="forgot-password-form">
          <div className="w-full max-w-sm">
            <ForgotPasswordForm onSubmit={stubSubmit} />
          </div>
        </ShowcaseDemo>
      </ShowcaseSection>

      <ShowcaseSection
        id="reset-password-form"
        title="Reset password form"
        description="New password and confirmation, validated client-side before the onSubmit call."
      >
        <ShowcaseDemo label="reset-password-form">
          <div className="w-full max-w-sm">
            <ResetPasswordForm onSubmit={stubSubmit} />
          </div>
        </ShowcaseDemo>
      </ShowcaseSection>

      <ShowcaseSection
        id="auth-providers"
        title="Auth providers"
        description="Social sign-in buttons. Pass the providers with optional icons and an async onSelect; the row disables itself while one is pending."
      >
        <ShowcaseDemo label="auth-providers">
          <div className="w-full max-w-sm">
            <AuthProviders
              providers={[
                { id: "google", label: "Google", icon: <IconBrandGoogle /> },
                { id: "github", label: "GitHub", icon: <IconBrandGithub /> },
                { id: "apple", label: "Apple", icon: <IconBrandApple /> },
              ]}
              onSelect={stubSelect}
            />
          </div>
        </ShowcaseDemo>
      </ShowcaseSection>

      <ShowcaseSection
        id="verify-email-form"
        title="Verify email form"
        description="Resends the verification link. When no email is provided it asks for one first."
      >
        <ShowcaseDemo label="known email">
          <div className="w-full max-w-sm">
            <VerifyEmailForm email="you@example.com" onSubmit={stubSubmit} />
          </div>
        </ShowcaseDemo>
        <ShowcaseDemo label="no email provided">
          <div className="w-full max-w-sm">
            <VerifyEmailForm onSubmit={stubSubmit} />
          </div>
        </ShowcaseDemo>
      </ShowcaseSection>

      <ShowcaseSection
        id="pages"
        title="Pages"
        description="Each page wraps auth-shell around the matching form and adds cross-links. Compose them at any route:"
      >
        <ShowcaseDemo label="app/login/page.tsx">
          <pre className="w-full overflow-x-auto text-xs">
            <code>{`import { LoginPage } from "@/components/bricks/login-page"

export default function Page() {
  return <LoginPage />
}`}</code>
          </pre>
        </ShowcaseDemo>
      </ShowcaseSection>
    </div>
  )
}
