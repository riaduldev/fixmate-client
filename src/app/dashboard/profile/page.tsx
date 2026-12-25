"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, ImageUp, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { ApiError } from "@/lib/auth-fetch";
import { uploadImage } from "@/lib/image-upload";
import { normalizeRole, ROLE_LABELS } from "@/lib/roles";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** The user fields this page needs (a slice of the session user). */
interface ProfileUser {
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  area?: string | null;
  bio?: string | null;
  // Public technician profile fields (only technicians fill them in).
  specialty?: string | null;
  experience?: number | null;
  skills?: string[] | null;
  serviceAreas?: string[] | null;
}

/** "AC repair, fridge" -> ["AC repair", "fridge"] (comma separated input). */
function toList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Saved list value -> comma-separated text. Tolerates legacy documents
 *  where the field is missing or was stored as a plain string. */
function toTextList(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  return typeof value === "string" ? value : "";
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending, error: sessionError, refetch } =
    authClient.useSession();
  const user = session?.user;

  // Signed-out visitors go to sign-in first (and come back here afterwards).
  // A failed session fetch (sessionError) is NOT proof of sign-out — a
  // transient server error must not bounce a signed-in user to sign-in or
  // blank this page; it gets a retry below instead.
  useEffect(() => {
    if (!isPending && !user && !sessionError) {
      router.replace("/sign-in?callbackUrl=/dashboard/profile");
    }
  }, [isPending, user, router, sessionError]);

  if (isPending) {
    return <ProfileSkeleton />;
  }

  if (sessionError && !user) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
        <div
          role="alert"
          className="rounded-xl border border-border bg-card p-6 text-center shadow-lg shadow-slate-900/5"
        >
          <p className="font-semibold text-foreground">
            We couldn’t load your profile
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Your session could not be verified just now. Please try again — if
            you were signed out, you will be sent to sign-in.
          </p>
          <Button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 h-10 rounded-full px-6"
          >
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // redirecting…
  }

  // The form mounts only once the session user is known, so its inputs can
  // start from the saved values (no effect-based prefill needed).
  return <ProfileForm user={user} />;
}

function ProfileForm({ user }: { user: ProfileUser }) {
  const router = useRouter();
  const role = normalizeRole(user);

  const [name, setName] = useState(user.name ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [area, setArea] = useState(user.area ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  // Technician-only fields, edited as plain text and saved as arrays.
  const [specialty, setSpecialty] = useState(user.specialty ?? "");
  const [experience, setExperience] = useState(
    typeof user.experience === "number" ? String(user.experience) : ""
  );
  const [skills, setSkills] = useState(toTextList(user.skills));
  const [serviceAreas, setServiceAreas] = useState(toTextList(user.serviceAreas));
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const trimmedImage = image.trim();
  const initials = (name.trim() || user.email || "")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const busy = loading || uploading;

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    setUploading(true);
    try {
      // The backend uploads it to ImgBB and returns the hosted URL.
      const url = await uploadImage(file);
      setImage(url);
      toast.success("Photo uploaded. Save to apply it to your profile.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not upload the image. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setNameError("Name is required.");
      return;
    }
    setNameError(undefined);

    setLoading(true);
    // Note: `role` is deliberately NOT sent here. Profile editing can never
    // change a user's role (the server also strips it if it ever arrives).
    const { error } = await authClient.updateUser({
      name: name.trim(),
      image: trimmedImage || undefined,
      phone: phone.trim(),
      area: area.trim(),
      bio: bio.trim(),
      // Public profile fields: only technicians see/edit them.
      ...(role === "technician"
        ? {
            specialty: specialty.trim(),
            experience: Number(experience) || 0,
            skills: toList(skills),
            serviceAreas: toList(serviceAreas),
          }
        : {}),
    });

    if (error) {
      toast.error("Could not update your profile. Please try again.");
      setLoading(false);
      return;
    }

    toast.success("Profile updated successfully.");
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="sr-only">Profile</h1>
      <Card className="shadow-lg shadow-slate-900/5">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Profile</CardTitle>
          <CardDescription>
            Update your name and contact details. Your role is managed by
            FixMate and cannot be changed here.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Avatar preview + identity */}
            <div className="flex items-center gap-4">
              <Avatar size="lg">
                {trimmedImage ? (
                  <AvatarImage src={trimmedImage} alt={name.trim() || user.email} />
                ) : null}
                <AvatarFallback className="bg-accent font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {name.trim() || user.email}
                </p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            {/* Full name */}
            <div className="space-y-2">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameError(undefined);
                }}
                autoComplete="name"
                placeholder="Your full name"
                disabled={loading}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? "profile-name-error" : undefined}
                className="h-10"
              />
              <FieldError id="profile-name-error" message={nameError} />
            </div>

            {/* Profile photo upload (ImgBB through the backend) */}
            <div className="space-y-2">
              <Label htmlFor="profile-image">Profile Photo</Label>
              <label
                htmlFor="profile-image"
                className="flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-muted px-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ImageUp className="size-4" aria-hidden="true" />
                )}
                {uploading ? "Uploading…" : "Choose an image (max 5 MB)"}
              </label>
              <input
                id="profile-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                disabled={busy}
                className="sr-only"
              />
            </div>

            {/* Phone + area */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-phone">Phone</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  autoComplete="tel"
                  placeholder="e.g. 01XXX-XXXXXX"
                  disabled={loading}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-area">Area</Label>
                <Input
                  id="profile-area"
                  type="text"
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                  autoComplete="off"
                  placeholder="e.g. Mirpur, Dhaka"
                  disabled={loading}
                  className="h-10"
                />
              </div>
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="profile-bio">Bio</Label>
              <textarea
                id="profile-bio"
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                autoComplete="off"
                placeholder="A sentence or two about yourself…"
                disabled={loading}
                rows={4}
                className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              />
            </div>

            {/* Technician-only public profile fields */}
            {role === "technician" && (
              <fieldset className="space-y-4 rounded-xl border border-border p-4">
                <legend className="px-1 text-sm font-medium">
                  Public technician profile
                </legend>
                <p className="text-xs text-muted-foreground">
                  These details appear on your public profile page.
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="profile-specialty">Specialty</Label>
                    <Input
                      id="profile-specialty"
                      type="text"
                      value={specialty}
                      onChange={(event) => setSpecialty(event.target.value)}
                      placeholder="e.g. AC & Refrigerator Repair"
                      disabled={loading}
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profile-experience">Experience (years)</Label>
                    <Input
                      id="profile-experience"
                      type="number"
                      min={0}
                      value={experience}
                      onChange={(event) => setExperience(event.target.value)}
                      placeholder="e.g. 5"
                      disabled={loading}
                      className="h-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-skills">Skills</Label>
                  <Input
                    id="profile-skills"
                    type="text"
                    value={skills}
                    onChange={(event) => setSkills(event.target.value)}
                    placeholder="e.g. AC repair, Fridge repair"
                    disabled={loading}
                    className="h-10"
                  />
                  <p className="text-xs text-muted-foreground">
                    Separate each skill with a comma.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-service-areas">Service areas</Label>
                  <Input
                    id="profile-service-areas"
                    type="text"
                    value={serviceAreas}
                    onChange={(event) => setServiceAreas(event.target.value)}
                    placeholder="e.g. Mirpur, Dhanmondi"
                    disabled={loading}
                    className="h-10"
                  />
                  <p className="text-xs text-muted-foreground">
                    Separate each area with a comma.
                  </p>
                </div>
              </fieldset>
            )}

            {/* Role: read-only. Managed by FixMate admins, never editable. */}
            <div className="space-y-2">
              <span className="text-sm leading-none font-medium">Role</span>
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted px-3 py-2.5">
                <span className="inline-flex rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-primary ring-1 ring-primary/20">
                  {ROLE_LABELS[role]}
                </span>
                <span className="text-xs text-muted-foreground">
                  Managed by FixMate — cannot be changed from your profile.
                </span>
              </div>
            </div>

            <Button
              type="submit"
              disabled={busy}
              className="h-11 w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto sm:px-8"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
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

/** Shown while the session is loading (avoids flashing an empty form). */
function ProfileSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-14"
      aria-hidden="true"
    >
      <div className="rounded-xl bg-card p-6 shadow-lg shadow-slate-900/5 ring-1 ring-foreground/10">
        <div className="h-7 w-32 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded bg-muted" />
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="size-10 animate-pulse rounded-full bg-muted" />
            <div className="h-5 w-44 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-10 animate-pulse rounded-lg bg-muted" />
          <div className="h-10 animate-pulse rounded-lg bg-muted" />
          <div className="h-24 animate-pulse rounded-lg bg-muted" />
          <div className="h-11 w-40 animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}
