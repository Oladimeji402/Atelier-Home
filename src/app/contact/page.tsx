"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { siteConfig } from "@/lib/site";
import { Reveal } from "@/components/fx/reveal";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.from("contact_messages").insert(form);
    if (err) {
      setStatus("error");
      setError(err.message);
      toast.error("Could not send message", { description: err.message });
      return;
    }
    setStatus("sent");
    setForm({ name: "", email: "", subject: "", message: "" });
    toast.success("Message sent", {
      description: "We'll get back to you soon.",
    });
  }

  return (
    <div className="container py-16">
      <Reveal>
        <span className="eyebrow">Get in touch</span>
        <h1 className="section-title mb-10">Contact us</h1>
      </Reveal>

      <div className="grid max-w-4xl gap-10 lg:grid-cols-2">
        <Reveal className="text-sm text-muted">
          <p>
            Questions about an order, a piece, or delivery in your city? Send a
            note — we typically reply within one business day.
          </p>
          <ul className="mt-6 space-y-2">
            <li>{siteConfig.location}</li>
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="hover:text-accent"
              >
                {siteConfig.email}
              </a>
            </li>
            <li>
              <a href={`tel:${siteConfig.phones[0]}`} className="hover:text-accent">
                {siteConfig.phones[0]}
              </a>
              {" · "}
              <a href={`tel:${siteConfig.phones[1]}`} className="hover:text-accent">
                {siteConfig.phones[1]}
              </a>
            </li>
            <li>
              <a
                href={siteConfig.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                github.com/{siteConfig.github.username}
              </a>
            </li>
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
        <form onSubmit={onSubmit} className="card-surface space-y-4 p-6">
          {(
            [
              ["name", "Name", "text"],
              ["email", "Email", "email"],
              ["subject", "Subject", "text"],
            ] as const
          ).map(([key, label, type]) => (
            <div key={key}>
              <label className="field-label" htmlFor={key}>
                {label}
              </label>
              <input
                id={key}
                type={type}
                required={key !== "subject"}
                value={form[key]}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [key]: e.target.value }))
                }
                className="field-input"
              />
            </div>
          ))}
          <div>
            <label className="field-label" htmlFor="message">
              Message
            </label>
            <textarea
              id="message"
              required
              rows={5}
              value={form.message}
              onChange={(e) =>
                setForm((f) => ({ ...f, message: e.target.value }))
              }
              className="field-input"
            />
          </div>
          {error && <p className="text-sm text-accent">{error}</p>}
          {status === "sent" && (
            <p className="text-sm text-muted">Message sent. Thank you.</p>
          )}
          <button
            type="submit"
            disabled={status === "sending"}
            className="btn-accent"
          >
            {status === "sending" ? "Sending..." : "Send message"}
          </button>
        </form>
        </Reveal>
      </div>
    </div>
  );
}
