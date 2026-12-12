import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { AdminTitle, Table, Td, Th } from "../ui";

export const metadata = { title: "Subscription events" };

export default async function AdminSubscriptionsPage() {
  await requireAdmin("admin");
  const db = await getDb();
  const [events, profiles] = await Promise.all([db.list("subscription_events", { order: { column: "created_at", ascending: false }, limit: 200 }), db.list("profiles")]);
  const email = (id: string | null) => profiles.find((p) => p.id === id)?.email ?? "—";
  return (
    <>
      <AdminTitle title="Subscription events">Every membership change, from payment webhooks, the sandbox or manual grants.</AdminTitle>
      <Table caption="Subscription events">
        <thead><tr><Th>When</Th><Th>Member</Th><Th>Event</Th><Th>Provider</Th><Th>Details</Th></tr></thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id}>
              <Td className="whitespace-nowrap">{formatDate(e.created_at, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</Td>
              <Td>{email(e.user_id)}</Td>
              <Td className="font-semibold">{e.type}</Td>
              <Td>{e.provider}</Td>
              <Td><code className="text-xs text-slate-text">{JSON.stringify(e.payload)}</code></Td>
            </tr>
          ))}
          {events.length === 0 && <tr><Td className="text-slate-text">No events yet.</Td></tr>}
        </tbody>
      </Table>
    </>
  );
}
