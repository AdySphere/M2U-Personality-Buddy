import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { setMessageStatusAction } from "../actions";
import { AdminTitle } from "../ui";

export const metadata = { title: "Contact messages" };

export default async function AdminMessagesPage() {
  await requireAdmin();
  const messages = await (await getDb()).list("contact_messages", { order: { column: "created_at", ascending: false }, limit: 200 });
  return (
    <>
      <AdminTitle title="Contact messages">Reply from your support mailbox. Mark messages handled when done.</AdminTitle>
      <ul className="space-y-3">
        {messages.map((m) => (
          <li key={m.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy-900">{m.name} <span className="font-normal text-slate-text">· {m.email}</span></p>
              <div className="flex items-center gap-2"><Badge tone="navy">{m.topic}</Badge>{m.status === "new" ? <Badge tone="maroon">New</Badge> : <Badge tone="teal">Handled</Badge>}</div>
            </div>
            <p className="mt-1 text-xs text-slate-text">{formatDate(m.created_at, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
            <p className="mt-3 whitespace-pre-wrap text-sm">{m.message}</p>
            <form action={setMessageStatusAction} className="mt-3">
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="status" value={m.status === "new" ? "handled" : "new"} />
              <Button size="sm" variant="outline">{m.status === "new" ? "Mark handled" : "Mark as new"}</Button>
            </form>
          </li>
        ))}
        {messages.length === 0 && <li className="text-slate-text">No messages yet.</li>}
      </ul>
    </>
  );
}
