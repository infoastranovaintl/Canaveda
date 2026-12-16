import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignInForm } from "@/components/auth/sign-in-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your CANAVEDA account.",
};

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const session = await getSession();

  if (session) {
    redirect("/account");
  }

  return <SignInForm />;
}
