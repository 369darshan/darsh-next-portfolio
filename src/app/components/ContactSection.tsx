"use client";

import React, { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { IconCheck, IconCopy, IconArrowUpRight } from "./Icons";

interface ContactSectionProps {
  emailAddress: string;
  copiedEmail: boolean;
  onCopyEmail: () => void;
  headline?: string;
  subtext?: string;
  githubUrl?: string;
  githubHandle?: string;
  linkedinUrl?: string;
  showGithub?: boolean;
  showLinkedin?: boolean;
}

function extractErrorDetail(err: unknown): {
  status?: number;
  detail?: string;
} {
  if (err instanceof Error) {
    return { detail: err.message };
  }
  if (typeof err === "object" && err !== null) {
    const record = err as { status?: unknown; text?: unknown; message?: unknown };
    const status =
      typeof record.status === "number" ? record.status : undefined;
    const text =
      typeof record.text === "string" && record.text.trim()
        ? record.text.trim()
        : typeof record.message === "string" && record.message.trim()
        ? record.message.trim()
        : undefined;
    return { status, detail: text };
  }
  return {};
}

export const ContactSection = ({
  emailAddress,
  copiedEmail,
  onCopyEmail,
  headline = "LET'S ENGINEER SOMETHING EXCEPTIONAL.",
  subtext = "Available for full-stack roles, technical consulting, and select freelance builds. Send a message directly or copy my email below.",
  githubUrl = "https://github.com/369darshan",
  githubHandle = "369darshan",
  linkedinUrl = "https://linkedin.com/in/369darshan",
  showGithub = true,
  showLinkedin = true,
}: ContactSectionProps) => {
  const formRef = useRef<HTMLFormElement>(null);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [cooldownActive, setCooldownActive] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_PUBLIC_KEY;
    if (publicKey) {
      emailjs.init(publicKey);
    }
    return () => {
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading || cooldownActive) return;

    const currentForm = formRef.current;
    if (!currentForm) return;

    const formData = new FormData(currentForm);
    const name = String(formData.get("user_name") ?? "").trim();
    const email = String(formData.get("user_email") ?? "").trim();
    const message = String(formData.get("user_message") ?? "").trim();

    if (!name || !email || !message) {
      setStatus("error");
      setErrorMessage("Please complete all fields with non-empty text.");
      return;
    }

    setStatus("idle");
    setErrorMessage("");
    setIsLoading(true);

    try {
      const serviceId = process.env.NEXT_PUBLIC_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_PUBLIC_KEY;

      if (!serviceId || !templateId || !publicKey) {
        throw new Error(
          `Direct form is temporarily unconfigured. Please email ${emailAddress} directly.`
        );
      }

      await emailjs.sendForm(serviceId, templateId, currentForm, { publicKey });
      setStatus("success");
      currentForm.reset();
      setCooldownActive(true);
      cooldownTimerRef.current = setTimeout(() => {
        setCooldownActive(false);
        cooldownTimerRef.current = null;
      }, 5000);
    } catch (err: unknown) {
      setStatus("error");
      const { status: errStatus, detail } = extractErrorDetail(err);
      console.error("EmailJS sendForm failed:", { status: errStatus, detail, err });

      const isDev = process.env.NODE_ENV === "development";
      const message =
        isDev && detail
          ? `${detail}${errStatus ? ` (HTTP ${errStatus})` : ""}. Please email ${emailAddress} directly.`
          : errStatus
          ? `Failed to send message (status ${errStatus}). Please try again or email ${emailAddress} directly.`
          : detail ?? `Failed to send message. Please try again or email ${emailAddress} directly.`;
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-24 border-2 border-neutral-700 bg-black p-6 sm:p-12 lg:p-16 space-y-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* LEFT: DIRECT CONTACT DETAILS */}
        <div className="lg:col-span-6 space-y-8">
          <div className="space-y-3">
            <span className="font-mono text-xs text-[#ccff00] tracking-widest uppercase block">
              [INITIATE CONTACT // 04]
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white leading-[0.98]">
              {headline}
            </h2>
            <p className="text-sm sm:text-base text-neutral-400 font-light leading-relaxed max-w-lg pt-2">
              {subtext}
            </p>
          </div>

          <div className="pt-6 border-t border-neutral-800 space-y-4">
            <div className="font-mono">
              <div className="text-xs text-neutral-500 uppercase mb-1">
                DIRECT EMAIL
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onCopyEmail}
                  className="text-2xl sm:text-3xl font-bold text-white hover:text-[#ccff00] transition-colors text-left flex items-center gap-3"
                >
                  <span>{emailAddress}</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 border border-neutral-700 bg-neutral-900 text-xs font-mono text-neutral-300">
                    {copiedEmail ? (
                      <>
                        <IconCheck className="w-3.5 h-3.5 text-[#ccff00]" />
                        <span className="text-[#ccff00]">COPIED</span>
                      </>
                    ) : (
                      <>
                        <IconCopy className="w-3.5 h-3.5" />
                        <span>COPY</span>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>

            {((showGithub && Boolean(githubUrl)) ||
              (showLinkedin && Boolean(linkedinUrl))) && (
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs pt-2">
                {showGithub && githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 border border-neutral-800 bg-neutral-900 hover:border-[#ccff00] text-white hover:text-[#ccff00] transition-colors flex items-center gap-1.5"
                  >
                    <span>
                      {githubHandle ? `GITHUB // ${githubHandle}` : "GITHUB"}
                    </span>
                    <IconArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {showLinkedin && linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 border border-neutral-800 bg-neutral-900 hover:border-[#ccff00] text-white hover:text-[#ccff00] transition-colors flex items-center gap-1.5"
                  >
                    <span>LINKEDIN</span>
                    <IconArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: EMAILJS TRANSMISSION FORM */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="lg:col-span-6 border border-neutral-800 bg-neutral-950 p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3 font-mono text-xs text-neutral-400">
            <span>DIRECT MESSAGE TRANSMISSION</span>
            <span className="text-[#ccff00]">ENCRYPTED // EMAILJS</span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-name"
              className="block font-mono text-xs uppercase text-neutral-400"
            >
              Your Name
            </label>
            <input
              id="contact-name"
              name="user_name"
              type="text"
              required
              maxLength={100}
              placeholder="Jane Doe"
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-4 py-3 text-sm text-white placeholder:text-neutral-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-email"
              className="block font-mono text-xs uppercase text-neutral-400"
            >
              Your Email
            </label>
            <input
              id="contact-email"
              name="user_email"
              type="email"
              required
              maxLength={254}
              placeholder="jane@company.com"
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-4 py-3 text-sm text-white placeholder:text-neutral-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-message"
              className="block font-mono text-xs uppercase text-neutral-400"
            >
              Project Brief / Message
            </label>
            <textarea
              id="contact-message"
              name="user_message"
              rows={4}
              required
              maxLength={3000}
              placeholder="Tell me about the system, timeline, or role..."
              className="w-full bg-black border border-neutral-800 focus:border-[#ccff00] outline-none px-4 py-3 text-sm text-white placeholder:text-neutral-600 resize-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || cooldownActive}
            className={`w-full py-4 font-mono text-sm font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 ${
              isLoading || cooldownActive
                ? "bg-neutral-800 text-neutral-400 cursor-not-allowed"
                : "bg-[#ccff00] text-black hover:bg-white"
            }`}
          >
            {isLoading
              ? "TRANSMITTING..."
              : cooldownActive
              ? "SENT (PLEASE WAIT)"
              : "SEND TRANSMISSION"}
            {!isLoading && !cooldownActive && (
              <IconArrowUpRight className="w-4 h-4" />
            )}
          </button>

          {status === "success" && (
            <div
              role="status"
              className="p-3 border border-[#ccff00]/40 bg-[#ccff00]/10 font-mono text-xs text-[#ccff00]"
            >
              [OK] Message delivered successfully. I&apos;ll respond shortly.
            </div>
          )}

          {status === "error" && (
            <div
              role="alert"
              className="p-3 border border-rose-500/40 bg-rose-500/10 font-mono text-xs text-rose-300"
            >
              [ERR] {errorMessage}
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
