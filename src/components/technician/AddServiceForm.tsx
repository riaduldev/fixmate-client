"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, Info, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { CATEGORIES } from "@/constants/categories";
import { SERVICE_MODES } from "@/constants/service-filters";
import { ApiError, authFetch } from "@/lib/auth-fetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FormErrors {
  title?: string;
  description?: string;
  startingPrice?: string;
  serviceArea?: string;
}

const IMAGE_URL_PATTERN = /^https?:\/\/\S+$/;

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
 * "Add Service" form. Validates locally, then POSTs the service to the
 * backend where it is stored as "pending" until an admin approves it.
 */
export default function AddServiceForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]?.label ?? "");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [serviceMode, setServiceMode] = useState<string>(SERVICE_MODES[0]);
  const [serviceArea, setServiceArea] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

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

    if (image.trim() && !IMAGE_URL_PATTERN.test(image.trim())) {
      toast.error("The image URL must start with http:// or https://.");
      return;
    }

    setLoading(true);
    try {
      await authFetch("/api/services", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          category,
          description: description.trim(),
          image: image.trim(),
          startingPrice: Number(startingPrice),
          serviceMode,
          serviceArea: serviceArea.trim(),
        }),
      });
      toast.success("Service submitted for approval.");
      router.push("/dashboard/technician/my-services");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not submit the service. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const selectClassName =
    "h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-slate-800 outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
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
            disabled={loading}
            aria-invalid={Boolean(errors.title)}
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
            disabled={loading}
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
            disabled={loading}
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
            disabled={loading}
            aria-invalid={Boolean(errors.startingPrice)}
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
            disabled={loading}
            aria-invalid={Boolean(errors.serviceArea)}
            className="h-10"
          />
          <FieldError id="service-area-error" message={errors.serviceArea} />
        </div>

        {/* Image */}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="service-image">Image URL (optional)</Label>
          <Input
            id="service-image"
            type="url"
            value={image}
            onChange={(event) => setImage(event.target.value)}
            placeholder="https://…"
            disabled={loading}
            className="h-10"
          />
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
            disabled={loading}
            aria-invalid={Boolean(errors.description)}
            className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
          />
          <FieldError id="service-description-error" message={errors.description} />
        </div>
      </div>

      <p className="mt-5 flex items-start gap-1.5 text-xs text-slate-400">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        New services are reviewed by an admin before they appear in the public
        services list.
      </p>

      <Button
        type="submit"
        disabled={loading}
        className="mt-5 h-11 w-full rounded-full bg-[#4F46E5] text-white hover:bg-[#4338CA] sm:w-auto sm:px-8"
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Submitting…
          </>
        ) : (
          "Submit Service"
        )}
      </Button>
    </form>
  );
}

/** Small red validation message shown under a field. */
function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="flex items-center gap-1.5 text-xs font-medium text-red-600">
      <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
