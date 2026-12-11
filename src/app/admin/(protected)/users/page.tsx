import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdmin } from "@/lib/cms/auth";
import { listUsers } from "@/lib/cms/users";
import UsersAdminClient from "@/components/admin/UsersAdminClient";
export const runtime = "nodejs";
export default async function AdminUsers(){ await bootstrapCms(); await requireAdmin("users"); return <UsersAdminClient users={(await listUsers()) as any} />; }
