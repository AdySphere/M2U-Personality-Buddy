import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { cn, formatDate } from "@/lib/utils";
import { AdminTitle, Table, Td, Th } from "../ui";

export const metadata = { title: "Perspectives" };

export default async function AdminPerspectivesPage({ searchParams }: PageProps<"/admin/perspectives">) {
  await requireAdmin();
  const sp = await searchParams;
  const items = await (await getDb()).list("perspectives", { order: { column: "created_at", ascending: false } });
  return (
    <>
      <AdminTitle title="Perspectives" actions={<Link href="/admin/perspectives/new" className={cn(buttonVariants({ size: "sm" }))}>New perspective</Link>}>
        Articles, stories, interviews and conversations. Guest contributions need recorded consent before publishing.
      </AdminTitle>
      {sp.saved && <Notice tone="success" className="mb-4">Saved.</Notice>}
      {sp.deleted && <Notice tone="success" className="mb-4">Deleted.</Notice>}
      <Table caption="Perspectives">
        <thead><tr><Th>Title</Th><Th>Type</Th><Th>Contributor</Th><Th>Status</Th><Th>Updated</Th><Th /></tr></thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id}>
              <Td><span className="font-semibold text-navy-900">{p.title}</span>{p.is_sample && <Badge tone="warning" className="ml-2">Sample</Badge>}</Td>
              <Td className="capitalize">{p.kind}</Td>
              <Td>{p.contributor_name ?? "—"}{p.contributor_name && (p.contributor_consent ? <Badge tone="teal" className="ml-2">Consent</Badge> : <Badge tone="maroon" className="ml-2">No consent</Badge>)}</Td>
              <Td>{p.status === "published" ? <Badge tone="teal">Published</Badge> : <Badge>Draft</Badge>}</Td>
              <Td className="whitespace-nowrap text-slate-text">{formatDate(p.updated_at)}</Td>
              <Td className="text-right"><Link href={`/admin/perspectives/${p.id}`} className="font-semibold text-teal-700 hover:underline">Edit</Link></Td>
            </tr>
          ))}
          {items.length === 0 && <tr><Td className="text-slate-text">Nothing yet.</Td></tr>}
        </tbody>
      </Table>
    </>
  );
}
