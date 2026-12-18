"use client";

import {
  ExternalLink,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PORTFOLIO_EASE } from "@/lib/motion";
import type { CertificateItem } from "@/types/portfolio";

interface CertificateViewerProps {
  certificate: CertificateItem | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CertificateViewer({
  certificate,
  onClose,
}: CertificateViewerProps) {
  const [zoom, setZoom] = useState(1);
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!certificate) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        previousFocusRef.current?.focus();
        previousFocusRef.current = null;
      }
      return;
    }

    if (!wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      wasOpenRef.current = true;
    }

    const frame = window.requestAnimationFrame(() => {
      setZoom(1);
      closeBtnRef.current?.focus();
    });

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const dialogEl = dialogRef.current;
      if (!dialogEl) return;

      const focusables = Array.from(
        dialogEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !dialogEl.contains(active)) {
          event.preventDefault();
          last?.focus();
        }
      } else if (active === last || !dialogEl.contains(active)) {
        event.preventDefault();
        first?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [certificate, onClose]);

  useEffect(() => {
    return () => {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        previousFocusRef.current?.focus();
        previousFocusRef.current = null;
      }
    };
  }, []);

  const previewSrc = certificate
    ? certificate.documentType === "pdf"
      ? certificate.thumbnailUrl
      : certificate.documentUrl
    : "";

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          key="certificate-viewer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-viewer-title"
          onClick={onClose}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.18,
            ease: PORTFOLIO_EASE,
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-2 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            onClick={(event) => event.stopPropagation()}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.97, y: 8 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.97, y: 6 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.18,
              ease: PORTFOLIO_EASE,
            }}
            className="flex h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
          >
            {/* Viewer Header */}
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 border-b border-border px-3 py-2.5 sm:px-6 sm:py-3 md:flex md:items-center md:justify-between md:gap-3">
              <div className="min-w-0">
                <h2
                  id="cert-viewer-title"
                  className="font-display truncate text-sm font-bold text-foreground sm:text-base"
                >
                  {certificate.title}
                </h2>
                <p className="truncate text-xs text-muted-foreground">
                  {certificate.issuer}
                  {certificate.issueDate ? ` · ${certificate.issueDate}` : ""}
                  {certificate.credentialId
                    ? ` · ID: ${certificate.credentialId}`
                    : ""}
                </p>
              </div>

              <div className="col-span-2 flex items-center justify-between gap-1.5 sm:justify-end sm:gap-2 md:order-2 md:col-span-1">
                {/* Zoom Controls */}
                <div className="inline-flex items-center rounded-lg border border-border bg-surface/60 p-0.5">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    disabled={zoom <= 0.75}
                    onClick={() =>
                      setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))
                    }
                    className="inline-flex min-h-[44px] min-w-[36px] cursor-pointer items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-0 sm:min-w-0"
                  >
                    <ZoomOut aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[38px] text-center text-[11px] font-medium text-foreground sm:min-w-[44px]">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    disabled={zoom >= 2}
                    onClick={() =>
                      setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))
                    }
                    className="inline-flex min-h-[44px] min-w-[36px] cursor-pointer items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-0 sm:min-w-0"
                  >
                    <ZoomIn aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Reset zoom"
                    disabled={zoom === 1}
                    onClick={() => setZoom(1)}
                    className="hidden cursor-pointer items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex"
                  >
                    <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  {certificate.verificationUrl && (
                    <a
                      href={certificate.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 sm:min-h-0 sm:px-3"
                    >
                      <span>Verify</span>
                      <ExternalLink aria-hidden="true" className="h-3 w-3" />
                    </a>
                  )}

                  <a
                    href={certificate.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface sm:min-h-0 sm:px-3"
                  >
                    <span>
                      {certificate.documentType === "pdf"
                        ? "Open PDF"
                        : "Open File"}
                    </span>
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close certificate viewer"
                onClick={onClose}
                className="col-start-2 row-start-1 inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-surface hover:text-foreground sm:min-h-0 sm:min-w-0 sm:p-1.5 md:order-3"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {/* Document Viewport */}
            <div className="relative min-h-0 flex-1 overflow-auto bg-surface/40 p-3 sm:p-6">
              {zoom <= 1 ? (
                <div className="flex h-full w-full items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewSrc}
                    alt={certificate.title}
                    style={{
                      maxWidth: `${zoom * 100}%`,
                      maxHeight: `${zoom * 100}%`,
                    }}
                    className="rounded-xl border border-border bg-white object-contain shadow-sm"
                  />
                </div>
              ) : (
                <div className="flex min-h-full min-w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewSrc}
                    alt={certificate.title}
                    style={{
                      width: `${zoom * 100}%`,
                      maxWidth: "none",
                    }}
                    className="m-auto block h-auto rounded-xl border border-border bg-white shadow-sm"
                  />
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
