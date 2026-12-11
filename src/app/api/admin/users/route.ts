export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { listUsers, createUser } from "@/lib/cms/users";
export async function GET() {
  await bootstrapCms(); const auth = await requireAdminApi("users"); if (auth.error) return NextResponse.json({error:auth.error},{status:auth.status});
  return NextResponse.json({ items: await listUsers() });
}
export async function POST(req: Request) {
  await bootstrapCms(); const auth = await requireAdminApi("users"); if (auth.error) return NextResponse.json({error:auth.error},{status:auth.status});
  const b = await req.json();
  try { const item = await createUser(b); await logActivity(auth.session!.user,"create","users","user",(item as any).id,{email:item.email}); return NextResponse.json({item}); }
  catch(e:any){ return NextResponse.json({error:e.message||"Failed"},{status:400}); }
}
