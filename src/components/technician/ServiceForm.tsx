"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CircleAlert, ImageUp, Info, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { uploadImage } from "@/lib/image-upload";
import { CATEGORIES } from "@/constants/categories";
import { SERVICE_MODES } from "@/constants/service-filters";
import type { Service } from "@/types/service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FormErrors {
  title?: string;
  description?: string;
  startingPrice?: string;
  serviceArea?: string;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function validate(values: {
  title: string;
  description: string;
  startingPrice: string;
  serviceArea: string;
}): FormErrors {
  const errors: FormErrors = {};

  if (!values.title.trim()) {
    errors.title = "A service title is required.";
  } else if (values.title.trim().length < 5) {
    errors.title = "Please use at least 5 characters.";
  }

  if (!values.description.trim()) {
    errors.description = "Please describe the service.";
  } else if (values.description.trim().length < 20) {
    errors.description = "Please add more detail (at least 20 characters).";
  }

  const price = Number(values.startingPrice);
  if (!values.startingPrice.trim()) {
    errors.startingPrice = "A starting price is required.";
  } else if (!Number.isFinite(price) || price <= 0) {
    errors.startingPrice = "Enter a price greater than 0.";
  }

  if (!values.serviceArea.trim()) {
    errors.serviceArea = "Please enter the area you serve.";
  }

  return errors;
}

/**
 * Reusable service form used both to add a new service and to edit an
 * existing one. The image is uploaded to ImgBB through the backend first,
 * and only the returned URL is saved with the service.
 */
export default function ServiceForm({
  service,
  onSuccess,
  onCancel,
}: {
  /** Pass the service to edit it; leave it out to create a new one. */
  service?: Service;
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const isEdit = Boolean(service);
  const { data: session } = authClient.useSession();

  const [title, setTitle] = useState(service?.title ?? "");
  const [category, setCategory] = useState(
    service?.category ?? CATEGORIES[0]?.label ?? ""
  );
  const [description, setDescription] = useState(service?.description ?? "");
  const [image, setImage] = useState(service?.image ?? "");
  const [startingPrice, setStartingPrice] = useState(
    service?.startingPrice !== undefined ? String(service.startingPrice) : ""
  );
  const [serviceMode, setServiceMode] = useState<string>(
    service?.serviceMode ?? SERVICE_MODES[0]
  );
  const [serviceArea, setServiceArea] = useState(service?.serviceArea ?? "");
  const [estimatedDuration, setEstimatedDuration] = useState(
    service?.estimatedDuration ?? ""
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImage(url);
      toast.success("Image uploaded.");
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

    const validationErrors = validate({
      title,
      description,
      startingPrice,
      serviceArea,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const body = JSON.stringify({
        title: title.trim(),
        category,
        description: description.trim(),
        image: image.trim(),
        startingPrice: Number(startingPrice),
        serviceMode,
        serviceArea: serviceArea.trim(),
        estimatedDuration: estimatedDuration.trim(),
      });

      if (service) {
        await authFetch(`/api/services/${service.id}`, { method: "PATCH", body });
        toast.success("Service updated. It needs admin approval again.");
        onSuccess?.();
      } else {
        await authFetch("/api/services", { method: "POST", body });
        toast.success(
          "Your service has been submitted and is waiting for admin approval."
        );
        router.push("/dashboard/technician/my-services");
      }
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not save the service. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const selectClassName =
    "h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";
  const busy = loading || uploading;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {/* Identity of the signed-in technician (session values, read-only). */}
        {!isEdit && session?.user && (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="service-technician-name">Technician name</Label>
              <Input
                id="service-technician-name"
                value={session.user.name ?? ""}
                readOnly
                aria-readonly="true"
                className="h-10 bg-muted text-muted-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="service-technician-email">Technician email</Label>
              <Input
                id="service-technician-email"
                value={session.user.email}
                readOnly
                aria-readonly="true"
                className="h-10 bg-muted text-muted-foreground"
              />
            </div>
          </>
        )}

        {/* Title */}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="service-title">Service title</Label>
          <Input
            id="service-title"
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g. iPhone screen replacement"
            disabled={busy}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "service-title-error" : undefined}
            className="h-10"
          />
          <FieldError id="service-title-error" message={errors.title} />
        </div>

        {/* Category + mode */}
        <div className="space-y-1.5">
          <Label htmlFor="service-category">Category</Label>
          <select
            id="service-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            disabled={busy}
            className={selectClassName}
          >
            {CATEGORIES.map((item) => (
              <option key={item.label} value={item.label}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="service-mode">Service mode</Label>
          <select
            id="service-mode"
            value={serviceMode}
            onChange={(event) => setServiceMode(event.target.value)}
            disabled={busy}
            className={selectClassName}
          >
            {SERVICE_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </div>

        {/* Price + area */}
        <div className="space-y-1.5">
          <Label htmlFor="service-price">Starting price</Label>
          <Input
            id="service-price"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            value={startingPrice}
            onChange={(event) => {
              setStartingPrice(event.target.value);
              setErrors((prev) => ({ ...prev, startingPrice: undefined }));
            }}
            placeholder="e.g. 4500"
            disabled={busy}
            aria-invalid={Boolean(errors.startingPrice)}
            aria-describedby={errors.startingPrice ? "service-price-error" : undefined}
            className="h-10"
          />
          <FieldError id="service-price-error" message={errors.startingPrice} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="service-area">Service area</Label>
          <Input
            id="service-area"
            type="text"
            value={serviceArea}
            onChange={(event) => {
              setServiceArea(event.target.value);
              setErrors((prev) => ({ ...prev, serviceArea: undefined }));
            }}
            placeholder="e.g. Mirpur, Dhaka"
            disabled={busy}
            aria-invalid={Boolean(errors.serviceArea)}
            aria-describedby={errors.serviceArea ? "service-area-error" : undefined}
            className="h-10"
          />
          <FieldError id="service-area-error" message={errors.serviceArea} />
        </div>

        {/* Duration */}
        <div className="space-y-1.5">
          <Label htmlFor="service-duration">Estimated duration (optional)</Label>
          <Input
            id="service-duration"
            type="text"
            value={estimatedDuration}
            onChange={(event) => setEstimatedDuration(event.target.value)}
            placeholder="e.g. 1-2 hours"
            disabled={busy}
            className="h-10"
          />
        </div>

        {/* Image upload + preview */}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="service-image">Service image (optional)</Label>
          <label
            htmlFor="service-image"
            className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-muted px-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImageUp className="size-4" aria-hidden="true" />
            )}
            {uploading ? "Uploading…" : "Choose an image (max 5 MB)"}
          </label>
          <input
            id="service-image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            disabled={busy}
            className="sr-only"
          />
          {image && (
            <div className="relative mt-2 aspect-video w-full max-w-sm overflow-hidden rounded-xl border border-border bg-muted">
              <Image
                src={image}
                alt="Service image preview"
                fill
                sizes="384px"
                className="object-cover"
              />
            </div>
          )}
        </div>

        {/* Description */}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="service-description">Description</Label>
          <textarea
            id="service-description"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            placeholder="What does this service include? What devices do you repair?"
            rows={5}
            disabled={busy}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "service-description-error" : undefined
            }
            className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
          />
          <FieldError id="service-description-error" message={errors.description} />
        </div>
      </div>

      <p className="mt-5 flex items-start gap-1.5 text-xs text-muted-foreground/70">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        {isEdit
          ? "Saving changes sends the service back to review, so an admin approves it again."
          : "New services are reviewed by an admin before they appear in the public services list."}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          type="submit"
          disabled={busy}
          className="h-11 rounded-full bg-primary px-8 text-primary-foreground hover:bg-primary/90"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : isEdit ? (
            "Save Changes"
          ) : (
            "Submit Service"
          )}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={busy}
            className="h-11 rounded-full px-6 text-muted-foreground"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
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
