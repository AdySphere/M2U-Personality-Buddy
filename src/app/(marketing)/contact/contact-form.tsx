"use client";

import { useActionState } from "react";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { idle } from "@/lib/validation/forms";
import { contactAction } from "./actions";

export function ContactForm() {
  const [state, action] = useActionState(contactAction, idle);
  const fe = state.fieldErrors ?? {};
  if (state.status === "success") return <Notice tone="success" title="Message sent">{state.message}</Notice>;
  return (
    <form action={action} className="space-y-5" noValidate>
      {state.message && <Notice tone="error">{state.message}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" autoComplete="name" aria-invalid={!!fe.name} />
          <FieldError messages={fe.name} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!fe.email} />
          <FieldError messages={fe.email} />
        </div>
      </div>
      <div>
        <Label htmlFor="topic">Topic</Label>
        <Select id="topic" name="topic" defaultValue="general">
          <option value="general">General question</option>
          <option value="account">My account</option>
          <option value="membership">Membership</option>
          <option value="privacy">Privacy or data request</option>
          <option value="perspectives">Contributing to Perspectives</option>
          <option value="partnership">Partnerships</option>
        </Select>
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" rows={6} aria-invalid={!!fe.message} />
        <FieldError messages={fe.message} />
      </div>
      <div aria-hidden className="hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="text-xs text-slate-text">We use your details only to reply to you. See our Privacy Policy.</p>
      <SubmitButton size="lg" pendingLabel="Sending…">Send message</SubmitButton>
    </form>
  );
}
