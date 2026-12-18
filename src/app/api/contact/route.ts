import { NextResponse } from "next/server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_ENTRIES = 1000;
const MAX_REQUEST_BYTES = 16 * 1024;
const RESEND_TIMEOUT_MS = 10_000;
const RECIPIENT_EMAIL = "saaket.hyd@gmail.com";
const DEFAULT_FROM_EMAIL = "Saaket Portfolio <onboarding@resend.dev>";

/**
 * Best-effort in-memory rate limiter for local/single-instance protection.
 * NOTE: On serverless platforms (e.g., Vercel), each function instance has its
 * own memory. Enable Vercel Firewall rate-limiting (or Upstash Redis) in
 * production for distributed enforcement across instances.
 */
const rateLimitMap = new Map<string, number[]>();

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  botcheck?: unknown;
}

function sanitizeHeaderText(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function getClientIp(request: Request): string {
  // On Vercel, edge-injected headers cannot be spoofed by clients.
  // Outside Vercel (e.g. local `next start`), do not trust client-supplied
  // `x-forwarded-for` so callers cannot bypass rate limits with forged headers.
  if (process.env.VERCEL === "1") {
    const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
    if (vercelForwarded) {
      return vercelForwarded.split(",")[0]?.trim() || "unknown";
    }
    const realIp = request.headers.get("x-real-ip")?.trim();
    if (realIp) {
      return realIp;
    }
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0]?.trim() || "unknown";
    }
    return "unknown";
  }

  return request.headers.get("x-real-ip")?.trim() || "local";
}

function pruneRateLimitMap(now: number): void {
  for (const [key, timestamps] of rateLimitMap.entries()) {
    const active = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (active.length === 0) {
      rateLimitMap.delete(key);
    } else {
      rateLimitMap.set(key, active);
    }
  }

  // Bound total tracked keys to prevent unbounded memory growth under IP floods.
  while (rateLimitMap.size >= RATE_LIMIT_MAX_ENTRIES) {
    const oldestKey = rateLimitMap.keys().next().value;
    if (oldestKey === undefined) break;
    rateLimitMap.delete(oldestKey);
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateLimitMap.size >= RATE_LIMIT_MAX_ENTRIES) {
    pruneRateLimitMap(now);
  }

  const timestamps = (rateLimitMap.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }

  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function readBoundedText(
  request: Request,
  maxBytes: number,
): Promise<
  { ok: true; text: string } | { ok: false; status: number; error: string }
> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "Request payload is too large.",
      };
    }
  }

  if (!request.body) {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf8") > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "Request payload is too large.",
      };
    }
    return { ok: true, text };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return {
        ok: false,
        status: 413,
        error: "Request payload is too large.",
      };
    }
    chunks.push(value);
  }

  const decoder = new TextDecoder("utf-8");
  return {
    ok: true,
    text:
      chunks.map((chunk) => decoder.decode(chunk, { stream: true })).join("") +
      decoder.decode(),
  };
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  const mediaType = contentType.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415 },
    );
  }

  let rawBody: string;
  try {
    const bounded = await readBoundedText(request, MAX_REQUEST_BYTES);
    if (!bounded.ok) {
      return NextResponse.json(
        { error: bounded.error },
        { status: bounded.status },
      );
    }
    rawBody = bounded.text;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const body = parsed as ContactPayload;

  // Honeypot check
  if (typeof body.botcheck === "string" && body.botcheck.trim().length > 0) {
    return NextResponse.json(
      { error: "Submission rejected." },
      { status: 400 },
    );
  }

  const name =
    typeof body.name === "string" ? sanitizeHeaderText(body.name) : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject =
    typeof body.subject === "string" ? sanitizeHeaderText(body.subject) : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 100) {
    return NextResponse.json(
      { error: "Please enter your name (up to 100 characters)." },
      { status: 400 },
    );
  }

  if (!email || email.length > 160 || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  if (!subject || subject.length > 150) {
    return NextResponse.json(
      { error: "Please enter a subject (up to 150 characters)." },
      { status: 400 },
    );
  }

  if (!message || message.length < 10 || message.length > 3000) {
    return NextResponse.json(
      { error: "Please enter a message between 10 and 3000 characters." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Contact form delivery is not configured yet. Please email saaket.hyd@gmail.com directly.",
      },
      { status: 503 },
    );
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;

  const textBody = [
    `New portfolio contact message`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    ``,
    message,
  ].join("\n");

  const htmlBody = `
    <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#09090b;max-width:600px;">
      <p style="font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#71717a;margin:0 0 16px;">
        Portfolio Contact Inquiry
      </p>
      <p style="margin:0 0 6px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p style="margin:0 0 16px;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <hr style="border:none;border-top:1px solid #e4e4e7;margin:16px 0;" />
      <p style="white-space:pre-wrap;margin:0;">${escapeHtml(message)}</p>
    </div>
  `.trim();

  // Do not auto-retry upstream Resend requests on timeout or 5xx: if Resend
  // accepted the request before the connection dropped, retrying automatically
  // could send duplicate emails. Surface a safe error for explicit user retry.
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
      body: JSON.stringify({
        from: fromAddress,
        to: [RECIPIENT_EMAIL],
        reply_to: [email],
        subject: `[Portfolio] ${subject}`,
        text: textBody,
        html: htmlBody,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      id?: string;
    };

    if (!response.ok || !data.id) {
      if (response.status === 429) {
        return NextResponse.json(
          {
            error:
              "Mail service is temporarily busy. Please wait a moment and try again.",
          },
          { status: 429 },
        );
      }

      return NextResponse.json(
        {
          error:
            "Unable to deliver your message right now. Please try again later.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      { message: "Message sent! Thanks for reaching out." },
      { status: 200 },
    );
  } catch (error) {
    const isTimeout =
      error instanceof DOMException &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    if (isTimeout) {
      return NextResponse.json(
        {
          error:
            "The mail service took too long to respond. Please try again in a moment.",
        },
        { status: 504 },
      );
    }

    return NextResponse.json(
      {
        error:
          "Network error while contacting the mail service. Please try again.",
      },
      { status: 502 },
    );
  }
}
