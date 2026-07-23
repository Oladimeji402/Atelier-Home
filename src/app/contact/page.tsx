"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { siteConfig } from "@/lib/site";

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
    <div className="container-simen py-14">
      <h1 className="section-title">Contact us</h1>
      <div className="section-title-rule" />

      <div className="mx-auto grid max-w-4xl gap-10 lg:grid-cols-2">
        <div className="text-sm text-muted">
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
        </div>

        <form onSubmit={onSubmit} className="space-y-4 border border-border p-6">
          {(
            [
              ["name", "Name", "text"],
              ["email", "Email", "email"],
              ["subject", "Subject", "text"],
            ] as const
          ).map(([key, label, type]) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-bold uppercase" htmlFor={key}>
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
                className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
          ))}
          <div>
            <label
              className="mb-1 block text-xs font-bold uppercase"
              htmlFor="message"
            >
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
              className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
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
      </div>
    </div>
  );
}
