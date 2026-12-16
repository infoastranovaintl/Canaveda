"use client";

import { Alert, AlertDescription, Button, Field, Input } from "@canaveda/ui";
import { signUpSchema } from "@canaveda/validation";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authClient } from "@/lib/auth-client";

type FieldErrors = { name?: string; email?: string; password?: string };

export function SignUpForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const parsed = signUpSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        name: errors.name?.[0],
        email: errors.email?.[0],
        password: errors.password?.[0],
      });
      setError(null);
      return;
    }

    setFieldErrors({});
    setError(null);
    setPending(true);

    try {
      const result = await authClient.signUp.email({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      if (result.error) {
        setError(result.error.message || "Could not create account. Try again.");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Could not create account. Check the connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[28rem]">
      <div className="text-center">
        <h1 className="mt-3 font-display text-4xl leading-tight text-foreground">Create account</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Create an account to place your order.
        </p>
      </div>

      {error ? (
        <Alert variant="danger" className="mt-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-8 rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-7">
        <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
          <Field id="name" label="Name" error={fieldErrors.name} required>
            <Input
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              disabled={pending}
              className="h-11 rounded-xl"
            />
          </Field>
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
              autoComplete="new-password"
              disabled={pending}
              className="h-11 rounded-xl"
            />
          </Field>
          <Button type="submit" loading={pending} className="mt-1 h-11 w-full rounded-full">
            Create account
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
