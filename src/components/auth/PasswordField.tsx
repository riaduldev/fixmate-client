"use client";

import { useState } from "react";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PasswordFieldProps {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  /** One message, or several (e.g. every failed password rule). */
  error?: string | string[];
  autoComplete?: string;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Labelled password input with a show/hide eye toggle and an error
 * message slot. Shared by the sign-in and sign-up pages so both forms
 * behave (and validate) identically.
 */
export default function PasswordField({
  id,
  label = "Password",
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
  disabled,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;
  const errors = error ? (Array.isArray(error) ? error : [error]) : [];

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={errors.length > 0}
          aria-describedby={errors.length > 0 ? errorId : undefined}
          className="h-10 pr-10"
        />
        <button
          type="button"
          onClick={() => setVisible((show) => !show)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          disabled={disabled}
          className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground/70 transition-colors hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {errors.length > 0 && (
        <div id={errorId} className="space-y-1">
          {errors.map((message) => (
            <p
              key={message}
              className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-300"
            >
              <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
              {message}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
