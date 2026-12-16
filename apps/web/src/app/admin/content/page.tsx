import { can } from "@canaveda/auth";
import { isRole } from "@canaveda/domain";
import {
  Badge,
  Button,
  Container,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { requirePermission } from "@/lib/auth";
import { getContentPages } from "@/lib/content";

export const metadata: Metadata = {
  title: "Content",
};

export const dynamic = "force-dynamic";

export default async function ContentAdminPage() {
  const session = await requirePermission("content:read");
  const role = isRole(session.user.role) ? session.user.role : null;
  const canCreate = role ? can(role, "content:create") : false;
  const pages = await getContentPages();

  return (
    <Container className="py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Pages</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Shipping, returns, privacy and other text pages. Only published pages are public.
          </p>
        </div>
        {canCreate ? (
          <Button asChild>
            <Link href="/admin/content/new">New page</Link>
          </Button>
        ) : null}
      </div>

      {pages.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
          <p className="font-display text-2xl">No pages yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Add approved policy text only. Do not publish placeholder legal terms.
          </p>
        </div>
      ) : (
        <div className="mt-8">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages.map((page) => (
                <TableRow key={page.id}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Link
                        href={`/admin/content/${page.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {page.title}
                      </Link>
                      <span className="text-xs text-muted-foreground">/pages/{page.slug}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        page.status === "published"
                          ? "success"
                          : page.status === "archived"
                            ? "neutral"
                            : "warning"
                      }
                    >
                      {page.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                      new Date(page.updatedAt),
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/admin/content/${page.id}`}>Edit</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Container>
  );
}
