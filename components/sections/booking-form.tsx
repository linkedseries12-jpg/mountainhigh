"use client";

import { useState } from "react";
import Link from "next/link";
import { enquirySchema, experienceLevels } from "@/lib/validation";
import { Button } from "@/components/ui/primitives";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { clsx } from "clsx";

type FieldErrors = Partial<Record<string, string[]>>;
type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "pending-integration"; message: string }
  | { kind: "error"; message: string };

const experienceLabels: Record<(typeof experienceLevels)[number], string> = {
  "first-trek": "This is my first trek",
  "some-treks": "A handful of treks",
  experienced: "Experienced trekker",
  "very-experienced": "Very experienced (high altitude)",
};

/** The select options come from the published destinations and treks. */
export function BookingForm({ destinationNames, trekNames }: { destinationNames: string[]; trekNames: string[] }) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setStatus({ kind: "submitting" });

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    const parsed = enquirySchema.safeParse(data);
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      setStatus({ kind: "idle" });
      const firstErrorField = Object.keys(parsed.error.flatten().fieldErrors)[0];
      if (firstErrorField) {
        const el = form.querySelector<HTMLElement>(`[name="${firstErrorField}"]`);
        el?.focus();
      }
      return;
    }

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setStatus({ kind: "success" });
        form.reset();
      } else if (res.status === 503 && json.pendingIntegration) {
        setStatus({ kind: "pending-integration", message: json.message });
      } else if (res.status === 422 && json.issues) {
        setErrors(json.issues);
        setStatus({ kind: "idle" });
      } else {
        setStatus({
          kind: "error",
          message: json.error || "Something went wrong. Please try again.",
        });
      }
    } catch {
      setStatus({
        kind: "error",
        message:
          "We couldn't reach the server. Check your connection and try again.",
      });
    }
  }

  if (status.kind === "success") {
    return <SuccessPanel onReset={() => setStatus({ kind: "idle" })} />;
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <Field
          label="Full name"
          name="fullName"
          required
          error={errors.fullName?.[0]}
          autoComplete="name"
        />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          error={errors.email?.[0]}
          autoComplete="email"
        />
        <Field
          label="Phone / WhatsApp"
          name="phone"
          type="tel"
          required
          error={errors.phone?.[0]}
          autoComplete="tel"
          hint="Include the country code where you can."
        />
        <Field
          label="Tentative travel date"
          name="travelDate"
          type="text"
          placeholder="e.g. Mid-October 2026"
          error={errors.travelDate?.[0]}
        />
        <SelectField
          label="Preferred destination"
          name="destination"
          required
          error={errors.destination?.[0]}
          options={[
            { value: "", label: "Choose a destination" },
            ...destinationNames.map((name) => ({ value: name, label: name })),
            { value: "Not sure yet", label: "Not sure yet" },
          ]}
        />
        <SelectField
          label="Preferred trek (optional)"
          name="trek"
          error={errors.trek?.[0]}
          options={[
            { value: "", label: "Any / undecided" },
            ...trekNames.map((name) => ({ value: name, label: name })),
          ]}
        />
        <Field
          label="Number of travellers"
          name="travellers"
          type="number"
          min={1}
          max={50}
          defaultValue={2}
          required
          error={errors.travellers?.[0]}
        />
        <SelectField
          label="Experience level"
          name="experience"
          required
          error={errors.experience?.[0]}
          options={[
            { value: "", label: "Choose one" },
            ...experienceLevels.map((v) => ({
              value: v,
              label: experienceLabels[v],
            })),
          ]}
        />
      </div>

      <Textarea
        label="Special requests"
        name="requests"
        rows={3}
        error={errors.requests?.[0]}
        hint="Dietary needs, accessibility requirements, anything else we should plan around."
      />
      <Textarea
        label="Additional message"
        name="message"
        rows={4}
        error={errors.message?.[0]}
      />

      {/* Honeypot — visually hidden, accessible to bots, invisible to users */}
      <div aria-hidden className="hidden">
        <label>
          Website (leave blank)
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex items-start gap-3 rounded-[26px] bg-stone/50 p-5">
        <input
          type="checkbox"
          id="consent"
          name="consent"
          className="mt-1 h-4 w-4 accent-forest"
          required
        />
        <label htmlFor="consent" className="text-sm text-charcoal/80">
          I&rsquo;ve read the{" "}
          <Link href="/privacy" className="underline hover:text-ember">
            privacy note
          </Link>{" "}
          and understand how Mountain High will use this information to
          respond to my enquiry.
        </label>
      </div>
      {errors.consent?.[0] && (
        <p className="-mt-6 text-sm text-danger">{errors.consent[0]}</p>
      )}

      {status.kind === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[26px] border border-danger/30 bg-danger/[0.06] p-4 text-sm text-danger-dark"
        >
          <AlertCircle className="h-5 w-5 mt-0.5" aria-hidden />
          <p>{status.message}</p>
        </div>
      )}

      {status.kind === "pending-integration" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[26px] border border-charcoal/20 bg-stone/40 p-4 text-sm text-charcoal/80"
        >
          <AlertCircle className="h-5 w-5 mt-0.5 text-forest" aria-hidden />
          <div>
            <p className="font-display text-base text-charcoal">
              Form received — but delivery is still being set up.
            </p>
            <p className="mt-1">{status.message}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <Button
          type="submit"
          variant="secondary"
          size="lg"
          disabled={status.kind === "submitting"}
          className={clsx(status.kind === "submitting" && "opacity-70")}
        >
          {status.kind === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending
            </>
          ) : (
            "Send enquiry"
          )}
        </Button>
        <p className="text-xs text-charcoal/60">
          We reply to every enquiry personally, usually within two working
          days.
        </p>
      </div>
    </form>
  );
}

function SuccessPanel({ onReset }: { onReset: () => void }) {
  return (
    <div
      role="status"
      className="rounded-[26px] border border-sage/40 bg-sage/15 p-8 md:p-10"
    >
      <CheckCircle2 className="h-8 w-8 text-forest" aria-hidden />
      <h3 className="mt-5 font-display text-3xl">Enquiry sent.</h3>
      <p className="mt-3 text-charcoal/80 leading-relaxed">
        Thank you. We&rsquo;ll be in touch directly, usually within two working
        days, with a tailored response.
      </p>
      <button
        onClick={onReset}
        className="mt-6 text-sm text-forest underline hover:text-ember-dark"
      >
        Send another enquiry
      </button>
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  type?: string;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
  min?: number;
  max?: number;
  defaultValue?: string | number;
};

function Field({
  label,
  name,
  required,
  error,
  type = "text",
  placeholder,
  hint,
  autoComplete,
  min,
  max,
  defaultValue,
}: FieldProps) {
  const describedBy = [
    hint ? `${name}-hint` : null,
    error ? `${name}-error` : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-xs uppercase tracking-[0.08em] text-charcoal/70"
      >
        {label}
        {required && <span className="ml-1 text-ember">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        min={min}
        max={max}
        defaultValue={defaultValue}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={clsx(
          "mt-2 block w-full rounded-2xl border bg-bone px-4 py-3 text-base text-charcoal placeholder:text-charcoal/40 focus:outline-none transition-colors",
          error
            ? "border-danger focus:border-danger"
            : "border-charcoal/20 focus:border-forest"
        )}
      />
      {hint && !error && (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-charcoal/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

type SelectFieldProps = Omit<FieldProps, "type" | "placeholder"> & {
  options: { value: string; label: string }[];
};

function SelectField({
  label,
  name,
  required,
  error,
  hint,
  options,
}: SelectFieldProps) {
  const describedBy = [
    hint ? `${name}-hint` : null,
    error ? `${name}-error` : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-xs uppercase tracking-[0.08em] text-charcoal/70"
      >
        {label}
        {required && <span className="ml-1 text-ember">*</span>}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        defaultValue=""
        className={clsx(
          "mt-2 block w-full rounded-2xl border bg-bone px-4 py-3 text-base text-charcoal focus:outline-none transition-colors",
          error
            ? "border-danger focus:border-danger"
            : "border-charcoal/20 focus:border-forest"
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && !error && (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-charcoal/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function Textarea({
  label,
  name,
  rows = 4,
  error,
  hint,
}: {
  label: string;
  name: string;
  rows?: number;
  error?: string;
  hint?: string;
}) {
  const describedBy = [
    hint ? `${name}-hint` : null,
    error ? `${name}-error` : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-xs uppercase tracking-[0.08em] text-charcoal/70"
      >
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={clsx(
          "mt-2 block w-full rounded-2xl border bg-bone px-4 py-3 text-base text-charcoal placeholder:text-charcoal/40 focus:outline-none transition-colors",
          error
            ? "border-danger focus:border-danger"
            : "border-charcoal/20 focus:border-forest"
        )}
      />
      {hint && !error && (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-charcoal/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
