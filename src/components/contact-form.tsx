"use client";

import { CheckCircle2, Loader2, RotateCcw, Send } from "lucide-react";
import { useState } from "react";

interface ContactFormProps {
  heading: string;
  submitLabel: string;
  successMessage: string;
  privacyNotice: string;
  onSuccess: () => void;
}

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
  botcheck: string;
}

type FieldErrors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
  botcheck: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUEST_TIMEOUT_MS = 15_000;
const MESSAGE_MAX_LENGTH = 3000;
const MESSAGE_COUNTER_THRESHOLD = 2500;

function validateForm(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = "Please enter your name.";
  } else if (name.length > 100) {
    errors.name = "Name must be 100 characters or fewer.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (email.length > 160 || !EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!subject) {
    errors.subject = "Please enter a subject.";
  } else if (subject.length > 150) {
    errors.subject = "Subject must be 150 characters or fewer.";
  }

  if (!message) {
    errors.message = "Please enter a message.";
  } else if (message.length < 10) {
    errors.message = "Message must be at least 10 characters.";
  } else if (message.length > 3000) {
    errors.message = "Message must be 3000 characters or fewer.";
  }

  return errors;
}

export function ContactForm({
  heading,
  submitLabel,
  successMessage,
  privacyNotice,
  onSuccess,
}: ContactFormProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [serverError, setServerError] = useState<string>("");

  const handleChange =
    (field: keyof FormValues) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const nextValue = event.target.value;
      setValues((prev) => ({ ...prev, [field]: nextValue }));
      if (field !== "botcheck" && errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
      if (status === "error") {
        setStatus("idle");
        setServerError("");
      }
    };

  const submitForm = async () => {
    if (status === "submitting") return;

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setServerError("");
    setStatus("submitting");

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          botcheck: values.botcheck,
        }),
      });

      const data = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        setStatus("error");
        setServerError(
          data.error || "Unable to send your message right now. Please try again.",
        );
        return;
      }

      setValues(INITIAL_VALUES);
      setStatus("success");
      onSuccess();
    } catch (error) {
      setStatus("error");
      if (error instanceof DOMException && error.name === "AbortError") {
        setServerError(
          "Request timed out. Your input has been preserved—please try again.",
        );
      } else {
        setServerError(
          "Network error while sending your message. Your input has been preserved—please try again.",
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitForm();
  };

  const inputBase =
    "mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring";

  return (
    <div className="rounded-2xl border border-border bg-background p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
        {heading}
      </h2>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {/* Honeypot field for spam protection */}
        <input
          type="text"
          name="botcheck"
          value={values.botcheck}
          onChange={handleChange("botcheck")}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-xs font-medium text-foreground"
            >
              Name <span className="text-accent">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              maxLength={100}
              placeholder="Your name"
              value={values.name}
              onChange={handleChange("name")}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              className={`${inputBase} ${
                errors.name ? "border-red-500" : "border-border hover:border-foreground/30"
              }`}
            />
            {errors.name && (
              <p
                id="contact-name-error"
                className="mt-1 text-xs text-red-600"
              >
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-medium text-foreground"
            >
              Email address <span className="text-accent">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              maxLength={160}
              placeholder="you@example.com"
              value={values.email}
              onChange={handleChange("email")}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "contact-email-error" : undefined
              }
              className={`${inputBase} ${
                errors.email
                  ? "border-red-500"
                  : "border-border hover:border-foreground/30"
              }`}
            />
            {errors.email && (
              <p
                id="contact-email-error"
                className="mt-1 text-xs text-red-600"
              >
                {errors.email}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-xs font-medium text-foreground"
          >
            Subject <span className="text-accent">*</span>
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            maxLength={150}
            placeholder="What is this about?"
            value={values.subject}
            onChange={handleChange("subject")}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={
              errors.subject ? "contact-subject-error" : undefined
            }
            className={`${inputBase} ${
              errors.subject
                ? "border-red-500"
                : "border-border hover:border-foreground/30"
            }`}
          />
          {errors.subject && (
            <p
              id="contact-subject-error"
              className="mt-1 text-xs text-red-600"
            >
              {errors.subject}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-medium text-foreground"
          >
            Message <span className="text-accent">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={5}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder="Tell me about your idea, opportunity, or question..."
            value={values.message}
            onChange={handleChange("message")}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={
              errors.message ? "contact-message-error" : undefined
            }
            className={`${inputBase} resize-y ${
              errors.message
                ? "border-red-500"
                : "border-border hover:border-foreground/30"
            }`}
          />
          {(errors.message ||
            values.message.length >= MESSAGE_COUNTER_THRESHOLD) && (
            <div className="mt-1 flex items-center justify-between gap-2">
              {errors.message ? (
                <p
                  id="contact-message-error"
                  className="text-xs text-red-600"
                >
                  {errors.message}
                </p>
              ) : (
                <span />
              )}
              {values.message.length >= MESSAGE_COUNTER_THRESHOLD && (
                <span
                  aria-live="polite"
                  className={`text-[11px] tabular-nums ${
                    values.message.length >= MESSAGE_MAX_LENGTH
                      ? "text-red-600"
                      : "text-muted-foreground"
                  }`}
                >
                  {values.message.length}/{MESSAGE_MAX_LENGTH}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Submission Status Announcements */}
        {status === "success" && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
          >
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {status === "error" && serverError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900"
          >
            <span>{serverError}</span>
            <button
              type="button"
              onClick={() => void submitForm()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-900 hover:bg-red-100"
            >
              <RotateCcw aria-hidden="true" className="h-3 w-3" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={status === "submitting"}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {status === "submitting" ? (
              <>
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send aria-hidden="true" className="h-4 w-4" />
                <span>{submitLabel}</span>
              </>
            )}
          </button>

          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {privacyNotice}
          </p>
        </div>
      </form>
    </div>
  );
}
