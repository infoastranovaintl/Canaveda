export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireAdminApi, logActivity } from "@/lib/cms/auth";
import { updateUser } from "@/lib/cms/users";
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await bootstrapCms(); const auth = await requireAdminApi("users"); if (auth.error) return NextResponse.json({error:auth.error},{status:auth.status});
  const { id } = await params; const b = await req.json();
  try { const item = await updateUser(id,b); await logActivity(auth.session!.user,"update","users","user",id); return NextResponse.json({item}); }
  catch(e:any){ return NextResponse.json({error:e.message||"Failed"},{status:400}); }
}
