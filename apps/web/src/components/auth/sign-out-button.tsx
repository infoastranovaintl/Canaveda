"use client";

import { Button } from "@canaveda/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/lib/auth-client";

export function SignOutButton({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md";
} = {}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);

    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <Button variant="outline" size={size} loading={pending} onClick={signOut} className={className}>
      Sign out
    </Button>
  );
}
