"use client";

import { Alert, AlertDescription, Button, Field, Input } from "@canaveda/ui";
import { signInSchema, signUpSchema } from "@canaveda/validation";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { authClient } from "@/lib/auth-client";

type Mode = "sign-in" | "sign-up";

export function AuthDialog({
  open,
  onOpenChange,
  defaultMode = "sign-in",
  nextPath,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: Mode;
  nextPath?: string;
  onSuccess?: () => void | Promise<void>;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    if (open) {
      setMode(defaultMode);
      setError(null);
      setFieldErrors({});
      setPending(false);
    }
  }, [open, defaultMode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  async function afterAuth() {
    onOpenChange(false);
    if (onSuccess) {
      await onSuccess();
    } else {
      router.push(nextPath ?? "/account");
      router.refresh();
    }
  }

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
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
      await afterAuth();
    } catch {
      setError("Sign in failed. Check the connection and try again.");
    } finally {
      setPending(false);
    }
  }

  async function handleSignUp(event: FormEvent<HTMLFormElement>) {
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
      await afterAuth();
    } catch {
      setError("Could not create account. Check the connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "sign-in" ? "Sign in" : "Create account"}
    >
      <button
        type="button"
        className="absolute inset-0 bg-overlay/60 backdrop-blur-[3px]"
        aria-label="Close"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-10 w-full max-w-[28rem] rounded-3xl border border-border bg-background p-6 shadow-lifted sm:p-8">
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="absolute top-4 right-4 inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
          aria-label="Close"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <div className="pr-8 text-center">
          <h2 className="mt-3 font-display text-3xl leading-tight text-foreground sm:text-4xl">
            {mode === "sign-in" ? "Welcome back" : "Create account"}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {mode === "sign-in"
              ? "Sign in to continue your purchase."
              : "Create an account to place your order."}
          </p>
        </div>

        {error ? (
          <Alert variant="danger" className="mt-5">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="mt-6">
          {mode === "sign-in" ? (
            <form className="grid gap-4" noValidate onSubmit={handleSignIn}>
              <Field id="auth-email" label="Email" error={fieldErrors.email} required>
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  disabled={pending}
                  className="h-11 rounded-xl"
                />
              </Field>
              <Field id="auth-password" label="Password" error={fieldErrors.password} required>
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
          ) : (
            <form className="grid gap-4" noValidate onSubmit={handleSignUp}>
              <Field id="auth-name" label="Name" error={fieldErrors.name} required>
                <Input
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  disabled={pending}
                  className="h-11 rounded-xl"
                />
              </Field>
              <Field id="auth-email" label="Email" error={fieldErrors.email} required>
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  disabled={pending}
                  className="h-11 rounded-xl"
                />
              </Field>
              <Field id="auth-password" label="Password" error={fieldErrors.password} required>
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
          )}
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {mode === "sign-in" ? (
            <>
              New to CANAVEDA?{" "}
              <button
                type="button"
                className="font-medium text-foreground underline underline-offset-4"
                onClick={() => {
                  setMode("sign-up");
                  setError(null);
                  setFieldErrors({});
                }}
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                className="font-medium text-foreground underline underline-offset-4"
                onClick={() => {
                  setMode("sign-in");
                  setError(null);
                  setFieldErrors({});
                }}
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
