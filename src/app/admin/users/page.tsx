import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { TIER_LABEL } from "@/content/plans";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { effectiveTier } from "@/lib/entitlements";
import { formatDate } from "@/lib/utils";
import { setAdminRoleAction, setUserPlanAction } from "../actions";
import { AdminTitle, Table, Td, Th } from "../ui";

export const metadata = { title: "Users" };

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  await requireAdmin("admin");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const db = await getDb();
  const [profiles, memberships, admins] = await Promise.all([
    db.list("profiles", { order: { column: "created_at", ascending: false }, limit: 500 }),
    db.list("memberships"),
    db.list("admin_users"),
  ]);
  const rows = profiles.filter((p) => !q || p.email.toLowerCase().includes(q) || (p.display_name ?? "").toLowerCase().includes(q)).slice(0, 100);
  return (
    <>
      <AdminTitle title="Users">Manage memberships and admin roles. Every change is recorded in the audit log.</AdminTitle>
      {sp.self && <Notice tone="warning" className="mb-4">You can't change your own admin role.</Notice>}
      <form className="mb-4 flex max-w-md gap-2" role="search">
        <label htmlFor="q" className="sr-only">Search by email or name</label>
        <Input id="q" name="q" defaultValue={q} placeholder="Search by email or name" />
        <Button variant="outline">Search</Button>
      </form>
      <Table caption="Users">
        <thead><tr><Th>Member</Th><Th>Joined</Th><Th>Plan</Th><Th>Grant plan</Th><Th>Role</Th></tr></thead>
        <tbody>
          {rows.map((p) => {
            const m = memberships.find((x) => x.user_id === p.id) ?? null;
            const role = admins.find((a) => a.user_id === p.id)?.role ?? "none";
            return (
              <tr key={p.id}>
                <Td><p className="font-semibold text-navy-900">{p.display_name ?? "—"}</p><p className="text-xs text-slate-text">{p.email}</p></Td>
                <Td className="whitespace-nowrap text-slate-text">{formatDate(p.created_at)}</Td>
                <Td>
                  <Badge tone={effectiveTier(m) === "explorer" ? "neutral" : "teal"}>{TIER_LABEL[effectiveTier(m)]}</Badge>
                  {m && m.status !== "active" && <p className="mt-1 text-xs text-slate-text">{m.status}</p>}
                  {m?.current_period_end && <p className="mt-1 text-xs text-slate-text">until {formatDate(m.current_period_end)}</p>}
                </Td>
                <Td>
                  <form action={setUserPlanAction} className="flex flex-wrap gap-1.5">
                    <input type="hidden" name="userId" value={p.id} />
                    <label className="sr-only" htmlFor={`plan-${p.id}`}>Plan</label>
                    <Select id={`plan-${p.id}`} name="plan" defaultValue={m?.plan_id ?? "explorer"} className="h-9 w-32 text-sm">
                      <option value="explorer">Explorer</option><option value="growth">Growth</option><option value="opportunity">Opportunity</option>
                    </Select>
                    <label className="sr-only" htmlFor={`months-${p.id}`}>Months</label>
                    <Select id={`months-${p.id}`} name="months" defaultValue="1" className="h-9 w-24 text-sm">
                      {[1, 3, 6, 12].map((n) => <option key={n} value={n}>{n} mo</option>)}
                    </Select>
                    <Button size="sm" variant="outline">Apply</Button>
                  </form>
                </Td>
                <Td>
                  <form action={setAdminRoleAction} className="flex gap-1.5">
                    <input type="hidden" name="userId" value={p.id} />
                    <label className="sr-only" htmlFor={`role-${p.id}`}>Role</label>
                    <Select id={`role-${p.id}`} name="role" defaultValue={role} className="h-9 w-28 text-sm">
                      <option value="none">Member</option><option value="editor">Editor</option><option value="admin">Admin</option>
                    </Select>
                    <Button size="sm" variant="outline">Set</Button>
                  </form>
                </Td>
              </tr>
            );
          })}
          {rows.length === 0 && <tr><Td className="text-slate-text">No users found.</Td></tr>}
        </tbody>
      </Table>
    </>
  );
}
