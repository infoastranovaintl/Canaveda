import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignUpForm } from "@/components/auth/sign-up-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a CANAVEDA account to place an order.",
};

export const dynamic = "force-dynamic";

export default async function SignUpPage() {
  const session = await getSession();

  if (session) {
    redirect("/account");
  }

  return <SignUpForm />;
}
