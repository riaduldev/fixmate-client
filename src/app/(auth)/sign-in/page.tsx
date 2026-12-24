"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { normalizeRole, ROLE_DASHBOARD } from "@/lib/roles";
import { getSafeRedirectTarget } from "@/lib/auth-redirect";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PasswordField from "@/components/auth/PasswordField";
import GoogleButton from "@/components/auth/GoogleButton";

interface FormErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Check every field before anything is sent to the server. */
function validateSignInForm(values: {
  email: string;
  password: string;
}): FormErrors {
  const errors: FormErrors = {};

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return errors;
}

export default function SignInPage() {
  // useSearchParams() must sit inside a <Suspense> boundary in Next.js,
  // otherwise the page cannot be prerendered. The inner form below is a
  // Client Component, so this wrapper is enough — the skeleton shows
  // for a split second while the URL is read.
  return (
    <Suspense fallback={<SignInCardSkeleton />}>
      <SignInForm />
    </Suspense>
  );
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  // Already signed in? Send the visitor straight to their own dashboard
  // (case 4). The `!loading` guard keeps this from overriding the
  // callbackUrl target right after a successful sign-in.
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const currentUser = session?.user;
  useEffect(() => {
    if (sessionPending || !currentUser || loading) return;
    router.replace(ROLE_DASHBOARD[normalizeRole(currentUser)]);
  }, [sessionPending, currentUser, loading, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Client-side validation first — never submit an invalid form.
    const validationErrors = validateSignInForm({ email, password });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        // Friendly message only — never show raw server error details.
        const code = error.code?.toLowerCase() ?? "";
        const message = error.message?.toLowerCase() ?? "";
        if (code.includes("invalid") || message.includes("invalid")) {
          toast.error("Invalid email or password.");
        } else {
          toast.error("Could not sign in. Please try again.");
        }
        return;
      }

      // Work out the role from the signed-in user (never from the form),
      // then honour a safe ?callbackUrl= or fall back to the role dashboard.
      // (data.user is normally present; getSession() is a safety net.)
      const signedInUser =
        data?.user ?? (await authClient.getSession()).data?.user;
      const role = normalizeRole(signedInUser);
      const target = getSafeRedirectTarget(callbackUrl, role);

      toast.success("Welcome back!");
      // A full navigation guarantees the new session cookie is picked up by
      // every layout and never leaves the form stuck in its loading state.
      window.location.assign(target);
    } catch {
      toast.error("Could not sign in. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="sr-only">Sign In</h1>
      <Card className="shadow-lg shadow-slate-900/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>Sign in to your FixMate account.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="signin-email">Email</Label>
              <Input
                id="signin-email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                autoComplete="email"
                placeholder="you@example.com"
                disabled={loading}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "signin-email-error" : undefined}
                className="h-10"
              />
              <FieldError id="signin-email-error" message={errors.email} />
            </div>

            {/* Password (shared component with show/hide toggle) */}
            <PasswordField
              id="signin-password"
              value={password}
              onChange={(value) => {
                setPassword(value);
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={errors.password}
              autoComplete="current-password"
              placeholder="Your password"
              disabled={loading}
            />

            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-muted" />
            <span className="text-xs font-medium tracking-wide text-muted-foreground/70 uppercase">
              or continue with
            </span>
            <span className="h-px flex-1 bg-muted" />
          </div>

          {/* Google: honour a safe intended destination if there is one,
              otherwise land on the customer dashboard (Google users are
              always created as customers by the server-side role clamp). */}
          <GoogleButton callbackURL={getSafeRedirectTarget(callbackUrl, "customer")} />
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Don’t have an account?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-primary hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </>
  );
}

/** Small red validation message shown under a field. */
function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-300">
      <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

/** Shown for a split second while the URL search params are read. */
function SignInCardSkeleton() {
  return (
    <div
      className="rounded-xl bg-card p-6 shadow-lg shadow-slate-900/5 ring-1 ring-foreground/10"
      aria-hidden="true"
    >
      <div className="mx-auto h-7 w-40 animate-pulse rounded bg-muted" />
      <div className="mt-3 mx-auto h-4 w-56 animate-pulse rounded bg-muted" />
      <div className="mt-6 space-y-4">
        <div className="h-10 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 animate-pulse rounded-lg bg-muted" />
        <div className="h-11 animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}
