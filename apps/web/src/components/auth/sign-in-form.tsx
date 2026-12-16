"use client";

import { Alert, AlertDescription, Button, Field, Input } from "@canaveda/ui";
import { signInSchema } from "@canaveda/validation";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authClient } from "@/lib/auth-client";

type FieldErrors = { email?: string; password?: string };

export function SignInForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const parsed = signInSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFieldErrors({ email: errors.email?.[0], password: errors.password?.[0] });
      setError(null);
      return;
    }

    setFieldErrors({});
    setError(null);
    setPending(true);

    try {
      const result = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
        rememberMe: true,
      });
      if (result.error) {
        setError(
          result.error.status === 401 || result.error.status === 403
            ? "The email or password is not correct."
            : "Sign in failed. Try again.",
        );
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Sign in failed. Check the connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[28rem]">
      <div className="text-center">
        <h1 className="mt-3 font-display text-4xl leading-tight text-foreground">Welcome back</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Sign in to continue your purchase.
        </p>
      </div>

      {error ? (
        <Alert variant="danger" className="mt-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-8 rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-7">
        <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
          <Field id="email" label="Email" error={fieldErrors.email} required>
            <Input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              disabled={pending}
              className="h-11 rounded-xl"
            />
          </Field>
          <Field id="password" label="Password" error={fieldErrors.password} required>
            <Input
              name="password"
              type="password"
              autoComplete="current-password"
              disabled={pending}
              className="h-11 rounded-xl"
            />
          </Field>
          <Button type="submit" loading={pending} className="mt-1 h-11 w-full rounded-full">
            Sign in
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to CANAVEDA?{" "}
        <Link href="/sign-up" className="font-medium text-foreground underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </div>
  );
}
