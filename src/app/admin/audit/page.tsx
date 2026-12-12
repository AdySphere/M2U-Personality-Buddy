import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { AdminTitle, Table, Td, Th } from "../ui";

export const metadata = { title: "Audit log" };

export default async function AdminAuditPage() {
  await requireAdmin("admin");
  const db = await getDb();
  const [logs, profiles] = await Promise.all([db.list("audit_logs", { order: { column: "created_at", ascending: false }, limit: 300 }), db.list("profiles")]);
  const who = (id: string | null) => profiles.find((p) => p.id === id)?.email ?? id ?? "system";
  return (
    <>
      <AdminTitle title="Audit log">Administrative actions, newest first. Entries can't be edited or deleted from the app.</AdminTitle>
      <Table caption="Audit log">
        <thead><tr><Th>When</Th><Th>Who</Th><Th>Action</Th><Th>Target</Th><Th>Details</Th></tr></thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l.id}>
              <Td className="whitespace-nowrap">{formatDate(l.created_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</Td>
              <Td>{who(l.actor_id)}</Td>
              <Td className="font-semibold">{l.action}</Td>
              <Td className="text-xs">{l.target_type}{l.target_id && ` · ${l.target_id.slice(0, 18)}`}</Td>
              <Td><code className="text-xs text-slate-text">{JSON.stringify(l.metadata)}</code></Td>
            </tr>
          ))}
          {logs.length === 0 && <tr><Td className="text-slate-text">No entries yet.</Td></tr>}
        </tbody>
      </Table>
    </>
  );
}
