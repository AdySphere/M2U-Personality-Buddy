"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FieldError, Hint, Input, Label } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { idle } from "@/lib/validation/forms";
import { resetPasswordAction, signInAction, signUpAction } from "./actions";

export function SignInForm({ next, demo }: { next?: string; demo: boolean }) {
  const [state, action] = useActionState(signInAction, idle);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      {state.message && <Notice tone={state.status === "error" ? "error" : "success"}>{state.message}</Notice>}
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!fe.email} aria-describedby="email-error" />
        <FieldError id="email-error" messages={fe.email} />
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="password">Password</Label>
          {!demo && <Link href="/reset-password" className="text-sm font-semibold text-teal-700 hover:underline">Forgot password?</Link>}
        </div>
        <Input id="password" name="password" type="password" autoComplete="current-password" required aria-invalid={!!fe.password} aria-describedby="password-error" />
        <FieldError id="password-error" messages={fe.password} />
      </div>
      <SubmitButton className="w-full" size="lg" pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}

export function SignUpForm() {
  const [state, action] = useActionState(signUpAction, idle);
  const fe = state.fieldErrors ?? {};
  if (state.status === "success") return <Notice tone="success" title="Almost there">{state.message}</Notice>;
  return (
    <form action={action} className="space-y-5" noValidate>
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <div>
        <Label htmlFor="displayName">What should we call you?</Label>
        <Input id="displayName" name="displayName" autoComplete="given-name" required aria-invalid={!!fe.displayName} aria-describedby="displayName-error" />
        <FieldError id="displayName-error" messages={fe.displayName} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!fe.email} aria-describedby="email-error" />
        <FieldError id="email-error" messages={fe.email} />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required aria-invalid={!!fe.password} aria-describedby="password-hint password-error" />
        <Hint id="password-hint">At least 10 characters. A short phrase works well.</Hint>
        <FieldError id="password-error" messages={fe.password} />
      </div>
      <fieldset className="space-y-3 rounded-2xl bg-mist p-4">
        <legend className="sr-only">Confirmations</legend>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="ageConfirmed" className="mt-0.5 h-4 w-4 accent-teal-700" aria-describedby="ageConfirmed-error" />
          <span>I confirm I am 18 or older.</span>
        </label>
        <FieldError id="ageConfirmed-error" messages={fe.ageConfirmed} />
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="termsAccepted" className="mt-0.5 h-4 w-4 accent-teal-700" aria-describedby="termsAccepted-error" />
          <span>
            I agree to the <Link href="/legal/terms" className="font-semibold text-teal-700 underline">Terms of Use</Link> and have read the{" "}
            <Link href="/legal/privacy" className="font-semibold text-teal-700 underline">Privacy Policy</Link> and{" "}
            <Link href="/legal/ai-disclaimer" className="font-semibold text-teal-700 underline">AI Use Disclaimer</Link>.
          </span>
        </label>
        <FieldError id="termsAccepted-error" messages={fe.termsAccepted} />
      </fieldset>
      <SubmitButton className="w-full" size="lg" pendingLabel="Creating your space…">Create account</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPasswordAction, idle);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      {state.message && <Notice tone={state.status === "error" ? "error" : "success"}>{state.message}</Notice>}
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!fe.email} />
        <FieldError messages={fe.email} />
      </div>
      <SubmitButton className="w-full" size="lg" pendingLabel="Sending…">Send reset link</SubmitButton>
    </form>
  );
}
