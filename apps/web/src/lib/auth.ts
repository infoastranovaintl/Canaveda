import "server-only";

import { can, type Permission } from "@canaveda/auth";
import { getAuth } from "@canaveda/auth/server";
import { isRole } from "@canaveda/domain";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

export async function getSession() {
  return getAuth().api.getSession({ headers: await headers() });
}

export async function requireSession() {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  return session;
}

export async function requirePermission(permission: Permission) {
  const session = await requireSession();
  const role = session.user.role;

  if (!isRole(role) || !can(role, permission)) {
    notFound();
  }

  return session;
}

/**
 * Use this in route handlers and server actions, where a page redirect is not valid.
 */
export async function getAuthorizedSession(permission: Permission) {
  const session = await getSession();

  if (!session) {
    throw new Error("Sign in to continue.");
  }

  if (!isRole(session.user.role) || !can(session.user.role, permission)) {
    throw new Error("You do not have permission to do that.");
  }

  return session;
}
