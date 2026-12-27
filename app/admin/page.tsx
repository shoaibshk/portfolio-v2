"use client";
import { createClient } from "@supabase/supabase-js";
import { useState, useEffect, useRef, type FormEvent } from "react";
import { publicKey, endpoint, owner } from "../config";
import { profile } from "../profile";
import { work } from "../work";
import { entries } from "../journey";
import { hobbies } from "../carousel";
import { certs } from "../credentials";
import type { Copy } from "../content";

const sb = createClient(endpoint, publicKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
const groups: Record<string, string[][]> = {
  Profile: Object.entries(profile).map(([k, v]) => [
    k,
    k.startsWith("about") ? "About · paragraph " + (Number(k.at(-1)) + 1) : k,
    v,
  ]),
  Interests: [
    ...hobbies.map(([id, name, v]) => ["hobby" + id, name, v]),
    ["Reading", "Books and reasons, one per line", ""],
    ["Hiking", "Completed trails, one per line", ""],
    ["Music", "Playlist, one track per line", ""],
  ],
};
entries.forEach((e, i) => {
  groups[e[3] + " · " + e[0]] = [
    ["role" + i, "Role or degree", e[4]],
    ["summary" + i, "Summary", e[6]],
    ...e[7].map((pt, j) => ["detail" + i + "-" + j, "Detail " + (j + 1), pt]),
  ];
});
work.forEach(
  (w) =>
    (groups[w.title] = [
      "title",
      "context",
      "summary",
      "problem",
      "approach",
      "outcome",
      "tools",
    ].map((k) => [w.slug + k, k, w[k]])),
);
certs.forEach(
  ([id, title, issuer, year, ...points]) =>
    (groups[id + " · " + title] = [
      [id + "Title", "Title", title],
      [id + "Issuer", "Issuer", issuer],
      [id + "Year", "Year", year],
      ...points.map((p, i) => [id + i, "Learning outcome " + (i + 1), p]),
    ]),
);
type Message = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: string;
  subject: string;
  message: string;
};
export default function Admin() {
  const [verified, setVerified] = useState(false),
    [signup, setSignup] = useState(false),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(""),
    [tab, setTab] = useState("Edit"),
    [group, setGroup] = useState("Profile"),
    [draft, setDraft] = useState<Copy>({}),
    [messages, setMessages] = useState<Message[]>([]),
    [confirm, setConfirm] = useState(false);
  const preview = useRef<HTMLIFrameElement>(null);
  const media = useRef<Record<string, string>>({});
  function clear() {
    setVerified(false);
    setDraft({});
    setMessages([]);
    setConfirm(false);
    setTab("Edit");
    Object.values(media.current).forEach((u) => URL.revokeObjectURL(u));
    media.current = {};
  }
  useEffect(() => {
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") clear();
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    const listener = (e: MessageEvent) => {
      if (
        e.origin === location.origin &&
        e.source === preview.current?.contentWindow &&
        e.data?.ready &&
        verified
      )
        preview.current.contentWindow.postMessage(
          { preview: { ...draft, ...media.current } },
          location.origin,
        );
    };
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, [draft, verified]);
  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      await task();
    } catch (e) {
      setStatus(
        e instanceof Error
          ? e.message
          : "Unable to complete the request. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const email = String(fields.get("email")).trim().toLowerCase(),
      password = String(fields.get("password"));
    await run(async () => {
      if (email !== owner)
        throw Error("Use the portfolio owner’s email address.");
      const auth = signup
        ? await sb.auth.signUp({ email, password })
        : await sb.auth.signInWithPassword({ email, password });
      if (auth.error) throw auth.error;
      if (!auth.data.session) {
        setSignup(false);
        setStatus(
          "Check your email to verify your account, then return here to sign in.",
        );
        return;
      }
      const access = await sb.rpc("portfolio_access");
      if (access.data !== true) {
        await sb.auth.signOut({ scope: "local" });
        throw Error("Owner verification required.");
      }
      const { data, error } = await sb
        .from("portfolio_content")
        .select("stage,content")
        .eq("section", "site");
      if (error) throw error;
      const copy =
        data.find((x) => x.stage === "draft")?.content ||
        data.find((x) => x.stage === "published")?.content ||
        {};
      setDraft(copy);
      setVerified(true);
      for (const k of ["portrait", "resume"])
        if (copy[k]) {
          const { data } = await sb.storage
            .from("portfolio-media")
            .download(copy[k]);
          if (data) media.current[k] = URL.createObjectURL(data);
        }
    });
  }
  async function save(live = false) {
    await run(async () => {
      const stages = live ? ["draft", "published"] : ["draft"];
      const { error } = await sb.from("portfolio_content").upsert(
        stages.map((stage) => ({ section: "site", stage, content: draft })),
        { onConflict: "section,stage" },
      );
      if (error) throw error;
      setConfirm(false);
      setStatus(
        live
          ? "Published. Reload the portfolio to see your changes."
          : "Private draft saved.",
      );
    });
  }
  async function upload(k: string, file: File) {
    await run(async () => {
      const ext = {
        "application/pdf": "pdf",
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      }[file.type];
      if (!ext || (k === "resume") !== (ext === "pdf") || file.size > 5242880)
        throw Error("Choose the requested file format, up to 5 MB.");
      const path = crypto.randomUUID() + "." + ext;
      const { error } = await sb.storage
        .from("portfolio-media")
        .upload(path, file);
      if (error) throw error;
      if (media.current[k]) URL.revokeObjectURL(media.current[k]);
      media.current[k] = URL.createObjectURL(file);
      setDraft((d) => ({ ...d, [k]: path }));
      setStatus("Uploaded privately. Save your draft to keep this selection.");
    });
  }
  function inbox() {
    run(async () => {
      const { data, error } = await sb
        .from("portfolio_messages")
        .select("id,first_name,last_name,created_at,email,subject,message")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      setMessages(data);
    });
  }
  const anchor =
    group === "Profile"
      ? "about"
      : group === "Interests"
        ? "interests"
        : group.includes(" · ")
          ? entries.some((e) => group.startsWith(e[3]))
            ? "experience"
            : "certifications"
          : "work";
  return (
    <main className="admin">
      <a href="/">← Portfolio</a>
      {!verified ? (
        <section className="sign">
          <small>Portfolio administration</small>
          <h1>{signup ? "Set up owner access" : "Owner sign in"}</h1>
          <form className="fields" onSubmit={login}>
            <label>
              Email address
              <input
                required
                type="email"
                name="email"
                autoComplete="username"
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                minLength={signup ? 12 : 1}
                name="password"
                autoComplete={signup ? "new-password" : "current-password"}
              />
            </label>
            <button disabled={busy} className="primary">
              {busy
                ? "Please wait…"
                : signup
                  ? "Send verification email"
                  : "Sign in"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setSignup(!signup);
                setStatus("");
              }}
            >
              {signup ? "Back to sign in" : "First visit? Set up owner access"}
            </button>
          </form>
        </section>
      ) : (
        <>
          <div className="row">
            <h1>Portfolio studio</h1>
            <button
              onClick={() => {
                clear();
                sb.auth.signOut({ scope: "local" });
                setStatus("Signed out.");
              }}
            >
              Sign out
            </button>
          </div>
          <div className="row">
            {["Edit", "Preview", "Inbox"].map((k) => (
              <button
                disabled={busy}
                key={k}
                aria-pressed={tab === k}
                onClick={() => {
                  setTab(k);
                  setStatus("");
                  setConfirm(false);
                  if (k === "Inbox") inbox();
                }}
              >
                {k}
              </button>
            ))}
          </div>
          {tab === "Edit" && (
            <section className="fields">
              <label>
                Section
                <select
                  value={group}
                  onChange={(e) => {
                    setGroup(e.target.value);
                    setStatus("");
                  }}
                >
                  {Object.keys(groups).map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
              {groups[group].map(([k, label, v]) => (
                <label key={k}>
                  {label}
                  <textarea
                    rows={v.length > 120 ? 5 : 2}
                    maxLength={4000}
                    value={draft[k] ?? v}
                    onChange={(e) => {
                      setDraft({ ...draft, [k]: e.target.value });
                      setStatus("Unsaved changes");
                    }}
                  />
                </label>
              ))}
              {group === "Profile" &&
                ["portrait", "resume"].map((k) => (
                  <label key={k}>
                    {k === "resume"
                      ? "Résumé · PDF"
                      : "Portrait · JPEG, PNG or WebP"}{" "}
                    (5 MB maximum)
                    <input
                      type="file"
                      disabled={busy}
                      accept={
                        k === "resume"
                          ? "application/pdf"
                          : "image/jpeg,image/png,image/webp"
                      }
                      onChange={(e) => {
                        if (e.target.files?.[0]) upload(k, e.target.files[0]);
                      }}
                    />
                  </label>
                ))}
            </section>
          )}
          {tab === "Preview" && (
            <section>
              <iframe
                title="Draft preview"
                ref={preview}
                src={
                  work.some((w) => w.title === group)
                    ? "/projects/" +
                      work.find((w) => w.title === group)!.slug +
                      "/?preview=1"
                    : "/?preview=1#" + anchor
                }
              />
            </section>
          )}
          {tab === "Inbox" && (
            <section>
              <h2>Recent messages</h2>
              <button disabled={busy} onClick={inbox}>
                Refresh
              </button>
              {!busy && !messages.length && !status && <p>No messages yet.</p>}
              {messages.map((m) => (
                <article key={m.id}>
                  <h3>{m.subject}</h3>
                  <b>
                    {m.first_name} {m.last_name}
                  </b>{" "}
                  · {m.email} · {new Date(m.created_at).toLocaleString()}
                  <p>{m.message}</p>
                </article>
              ))}
            </section>
          )}
          {tab !== "Inbox" && (
            <div className="row">
              <button disabled={busy} onClick={() => save()}>
                Save draft
              </button>
              {tab === "Preview" && (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => (confirm ? save(true) : setConfirm(true))}
                >
                  {confirm
                    ? "Confirm publication to portfolio"
                    : "Publish changes"}
                </button>
              )}
            </div>
          )}
        </>
      )}
      <p role="status">{status}</p>
    </main>
  );
}
