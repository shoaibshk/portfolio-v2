"use client";
import { useState, useRef, type FormEvent } from "react";
import { apiHeaders, endpoint, owner } from "./config";
export function Contact({
  label = "Get in touch",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState("");
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(
      Array.from(new FormData(form)).map(([k, v]) => [k, String(v).trim()]),
    );
    if (
      body.website ||
      Object.entries(body).some(([k, v]) => k !== "website" && !v)
    ) {
      setStatus("Please complete all fields.");
      return;
    }
    setStatus("Sending…");
    try {
      const res = await fetch(endpoint + "/rest/v1/portfolio_messages", {
        method: "POST",
        headers: { ...apiHeaders, Prefer: "return=minimal" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      });
      if (res.status === 429) {
        setStatus("Too many messages. Please try again in ten minutes.");
        return;
      }
      if (!res.ok) throw Error();
      form.reset();
      setStatus("Received");
    } catch {
      setStatus(
        "I couldn’t confirm delivery. Your message is still here. Try again or email " +
          owner +
          ".",
      );
    }
  }
  return (
    <>
      <button
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          setStatus("");
          dialog.current?.showModal();
        }}
      >
        {label}
      </button>
      <dialog
        className="contactBox"
        ref={dialog}
        aria-label="Contact Shoaib"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <button
            className="close"
            aria-label="Close contact form"
            onClick={() => dialog.current?.close()}
          >
            ✕
          </button>
          <small>Contact</small>
          <h2>Get in touch</h2>
          {status === "Received" ? (
            <p role="status">Thanks! Your message is in my portfolio inbox.</p>
          ) : (
            <form className="fields" onSubmit={send}>
              <div className="names">
                <label>
                  First name
                  <input
                    name="first_name"
                    autoComplete="given-name"
                    required
                    maxLength={80}
                  />
                </label>
                <label>
                  Last name
                  <input
                    name="last_name"
                    required
                    autoComplete="family-name"
                    maxLength={80}
                  />
                </label>
              </div>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
              </label>
              <label>
                Subject
                <input name="subject" required maxLength={150} />
              </label>
              <label>
                Message
                <textarea name="message" rows={4} required maxLength={3000} />
              </label>
              <input name="website" hidden tabIndex={-1} autoComplete="off" />
              <div role="status">
                {status ||
                  "Your details go to my private portfolio inbox so I can reply by email."}
              </div>
              <button className="primary" disabled={status === "Sending…"}>
                {status === "Sending…" ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </article>
      </dialog>
    </>
  );
}
