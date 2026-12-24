"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CircleAlert,
  Loader2,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { normalizeRole, ROLE_DASHBOARD } from "@/lib/roles";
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

/** Roles a visitor may pick at sign-up. Admin is deliberately NOT an option. */
type SignUpRole = "customer" | "technician";

const ROLE_OPTIONS: {
  value: SignUpRole;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: "customer",
    label: "Customer",
    description: "I need repairs for my devices",
    icon: UserRound,
  },
  {
    value: "technician",
    label: "Technician",
    description: "I offer repair services",
    icon: Wrench,
  },
];

interface FormErrors {
  name?: string;
  email?: string;
  password?: string[];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Check every field before anything is sent to the server. */
function validateSignUpForm(values: {
  name: string;
  email: string;
  password: string;
}): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  const passwordErrors: string[] = [];
  if (values.password.length < 6) {
    passwordErrors.push("Password must be at least 6 characters long.");
  }
  if (!/[A-Z]/.test(values.password)) {
    passwordErrors.push("Password must contain at least one uppercase letter.");
  }
  if (!/[a-z]/.test(values.password)) {
    passwordErrors.push("Password must contain at least one lowercase letter.");
  }
  if (passwordErrors.length > 0) {
    errors.password = passwordErrors;
  }

  return errors;
}

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<SignUpRole>("customer");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  // Already signed in? Send the visitor straight to their own dashboard
  // (case 4). The `!loading` guard keeps this from overriding the redirect
  // right after a successful sign-up.
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const currentUser = session?.user;
  useEffect(() => {
    if (sessionPending || !currentUser || loading) return;
    router.replace(ROLE_DASHBOARD[normalizeRole(currentUser)]);
  }, [sessionPending, currentUser, loading, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Client-side validation first — never submit an invalid form.
    const validationErrors = validateSignUpForm({ name, email, password });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      if (error) {
        // Show a friendly message only — never raw server error details.
        const message = error.message?.toLowerCase() ?? "";
        if (message.includes("already")) {
          setErrors({ email: "This email is already registered." });
          toast.error("This email is already registered. Try signing in instead.");
        } else {
          toast.error("Could not create your account. Please try again.");
        }
        return;
      }

      toast.success("Account created. Welcome to FixMate!");
      // Full navigation so the fresh session cookie is used everywhere.
      window.location.assign(ROLE_DASHBOARD[role]);
    } catch {
      toast.error("Could not create your account. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="sr-only">Sign Up</h1>
      <Card className="shadow-lg shadow-slate-900/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Create your account</CardTitle>
          <CardDescription>
            Join FixMate to book trusted repair services.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Full name */}
            <div className="space-y-2">
              <Label htmlFor="signup-name">Full Name</Label>
              <Input
                id="signup-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                autoComplete="name"
                placeholder="Your full name"
                disabled={loading}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "signup-name-error" : undefined}
                className="h-10"
              />
              <FieldError id="signup-name-error" message={errors.name} />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <Input
                id="signup-email"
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
                aria-describedby={errors.email ? "signup-email-error" : undefined}
                className="h-10"
              />
              <FieldError id="signup-email-error" message={errors.email} />
            </div>

            {/* Password (shared component: rules can be several messages) */}
            <PasswordField
              id="signup-password"
              value={password}
              onChange={(value) => {
                setPassword(value);
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={errors.password}
              autoComplete="new-password"
              placeholder="Create a password"
              disabled={loading}
            />

            {/* Role selection — customer or technician only, never admin */}
            <fieldset disabled={loading} className="space-y-2">
              
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
                {ROLE_OPTIONS.map((option) => (
                  <label key={option.value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="role"
                      value={option.value}
                      checked={role === option.value}
                      onChange={() => setRole(option.value)}
                      disabled={loading}
                      className="peer sr-only"
                    />
                    <span className="flex flex-col items-center gap-1.5 rounded-xl border-2 border-border p-4 text-center transition peer-checked:border-primary peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-ring/50 peer-focus-visible:outline-none hover:border-primary/40 peer-disabled:opacity-50">
                      <option.icon className="size-7 text-primary" aria-hidden="true" />
                      <span className="font-semibold text-foreground">{option.label}</span>
                      <span className="text-xs text-muted-foreground">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Creating account…
                </>
              ) : (
                "Create Account"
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

          {/* Google always creates a customer account (server-side clamp). */}
          <GoogleButton callbackURL="/dashboard/customer" />
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-primary hover:underline"
            >
              Sign In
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
