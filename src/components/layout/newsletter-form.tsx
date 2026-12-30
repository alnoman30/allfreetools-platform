"use client";

import { useId, useRef, useState } from "react";
import { Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { newsletterUrl } from "@/config/site";
import { cn } from "@/lib/utils";

type State = "idle" | "invalid" | "sending" | "failed" | "closed" | "sent";

const messages: Partial<Record<State, string>> = {
  invalid: "This address is not complete. Please check it.",
  failed: "That did not work. Please try again in a moment.",
  closed: "The newsletter is not open yet, so your address was not saved.",
};

/** Asks for an address. It only says "sent" when the server has said so. */
export function NewsletterForm({ className }: { className?: string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const message = messages[state];

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (state === "sending") return;
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(address)) {
      setState("invalid");
      input.current?.focus();
      return;
    }
    if (!newsletterUrl) return setState("closed");
    setState("sending");
    try {
      const response = await fetch(newsletterUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address }),
      });
      setState(response.ok ? "sent" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className={className}>
      <h2 id={`${id}-title`} className="text-h4 font-semibold">
        New tools, by email
      </h2>
      <p className="mt-1 text-sm text-on-brand-muted">We write when a new tool is ready. Nothing else.</p>

      {state === "sent" ? (
        // The form is gone, so the message takes over the focus and is read out.
        <p ref={(node) => node?.focus()} tabIndex={-1} className="mt-4 flex gap-3 outline-none">
          <Mail aria-hidden className="mt-px size-5.5 shrink-0 text-amber" />
          <span className="min-w-0 break-words">Almost done. We sent an email to {email.trim()}. Press the link in it to confirm.</span>
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="mt-4">
          <label htmlFor={id} className="sr-only">
            Email address
          </label>
          <input
            ref={input}
            id={id}
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            placeholder="Your email address"
            value={email}
            aria-invalid={state === "invalid" || undefined}
            aria-describedby={message ? `${id}-note` : undefined}
            onChange={(event) => {
              setEmail(event.target.value);
              if (state !== "sending") setState("idle");
            }}
            className={cn(
              "h-12 w-full rounded-control border bg-brand-hover px-4 text-primary-foreground transition-colors duration-120 placeholder:text-on-brand-muted hover:border-on-brand-muted",
              state === "invalid" ? "border-[#ffb4a8]" : "border-on-brand-muted/50",
            )}
          />
          <Button type="submit" variant="amber" aria-disabled={state === "sending" || undefined} className="mt-2 h-12 w-full">
            {state === "sending" ? "Sending…" : "Subscribe"}
          </Button>
          <p id={`${id}-note`} role="alert" className={cn("text-sm", message && "mt-3", state === "closed" ? "text-primary-foreground" : "text-[#ffc9c0]")}>
            {message}
          </p>
        </form>
      )}
    </section>
  );
}
