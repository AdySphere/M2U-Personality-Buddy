import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { TIER_LABEL } from "@/content/plans";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { cn } from "@/lib/utils";
import { AdminTitle, Table, Td, Th } from "../ui";

export const metadata = { title: "Activities" };

export default async function AdminActivitiesPage({ searchParams }: PageProps<"/admin/activities">) {
  await requireAdmin();
  const sp = await searchParams;
  const db = await getDb();
  const [activities, worlds] = await Promise.all([db.list("activities", { order: { column: "sort_order" } }), db.list("growth_worlds", { order: { column: "sort_order" } })]);
  return (
    <>
      <AdminTitle title="Activities" actions={<Link href="/admin/activities/new" className={cn(buttonVariants({ size: "sm" }))}>New activity</Link>}>Exercises and tools inside each growth world.</AdminTitle>
      {sp.saved && <Notice tone="success" className="mb-4">Activity saved.</Notice>}
      {sp.error && <Notice tone="error" className="mb-4">Please choose a valid world.</Notice>}
      {worlds.map((w) => (
        <section key={w.id} className="mb-6">
          <h2 className="mb-2 font-bold">{w.title}</h2>
          <Table caption={`Activities in ${w.title}`}>
            <thead><tr><Th>Title</Th><Th>Type</Th><Th>Plan</Th><Th>Status</Th><Th /></tr></thead>
            <tbody>
              {activities.filter((a) => a.world_id === w.id).map((a) => (
                <tr key={a.id}>
                  <Td className="font-semibold text-navy-900">{a.title}</Td>
                  <Td className="capitalize">{a.kind}</Td>
                  <Td>{TIER_LABEL[a.min_tier]}</Td>
                  <Td>{a.is_published ? <Badge tone="teal">Published</Badge> : <Badge>Draft</Badge>}</Td>
                  <Td className="text-right"><Link href={`/admin/activities/${a.id}`} className="font-semibold text-teal-700 hover:underline">Edit</Link></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </section>
      ))}
    </>
  );
}
