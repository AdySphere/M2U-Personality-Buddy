"use client";

import { useActionState } from "react";
import { FieldError, Input, Label } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { idle } from "@/lib/validation/forms";
import { deleteAccountAction, savePreferencesAction, saveProfileAction } from "./actions";

export function ProfileForm({ displayName, email }: { displayName: string; email: string }) {
  const [state, action] = useActionState(saveProfileAction, idle);
  return (
    <form action={action} className="space-y-4">
      {state.message && <Notice tone={state.status === "error" ? "error" : "success"}>{state.message}</Notice>}
      <div>
        <Label htmlFor="displayName">Name</Label>
        <Input id="displayName" name="displayName" defaultValue={displayName} maxLength={60} />
        <FieldError messages={state.fieldErrors?.displayName} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={email} disabled readOnly />
      </div>
      <SubmitButton size="sm">Save profile</SubmitButton>
    </form>
  );
}

export function PreferencesForm({ soraSave, emails, soraPersonality }: { soraSave: boolean; emails: boolean; soraPersonality: boolean }) {
  const [state, action] = useActionState(savePreferencesAction, idle);
  return (
    <form action={action} className="space-y-4">
      {state.message && <Notice tone="success">{state.message}</Notice>}
      <label className="flex items-start gap-3">
        <input type="checkbox" name="sora_save_history" defaultChecked={soraSave} className="mt-1 h-4 w-4 accent-teal-700" />
        <span><span className="font-semibold text-navy-900">Save SORA conversations</span><span className="block text-sm text-slate-text">When off, new conversations aren't stored and disappear when you leave the page.</span></span>
      </label>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="sora_use_personality" defaultChecked={soraPersonality} className="mt-1 h-4 w-4 accent-teal-700" />
        <span><span className="font-semibold text-navy-900">Let SORA use my Discover yourself snapshot</span><span className="block text-sm text-slate-text">SORA sees only your latest tendencies and any descriptions you rewrote, never your answers. Off by default.</span></span>
      </label>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="product_emails" defaultChecked={emails} className="mt-1 h-4 w-4 accent-teal-700" />
        <span><span className="font-semibold text-navy-900">Product updates by email</span><span className="block text-sm text-slate-text">Occasional news about new features. Off by default.</span></span>
      </label>
      <SubmitButton size="sm">Save preferences</SubmitButton>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action] = useActionState(deleteAccountAction, idle);
  return (
    <form action={action} className="space-y-3">
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <Label htmlFor="confirm">Type DELETE to permanently delete your account and all your data</Label>
      <Input id="confirm" name="confirm" autoComplete="off" className="max-w-xs" />
      <SubmitButton variant="danger" size="sm" pendingLabel="Deleting…">Delete my account</SubmitButton>
    </form>
  );
}
