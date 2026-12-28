"use client";
import { useEffect, useState } from "react";
import { Contact } from "./contact";
import { useCopy, useMedia } from "./content";
import { profile } from "./profile";
import dynamic from "next/dynamic";
import Deferred from "./deferred";
const Mascot = dynamic(() => import("./mascot"), { ssr: false });
const Journey = dynamic(() => import("./journey"), {
  loading: () => <div className="reserve" />,
});
const Interests = dynamic(() => import("./carousel").then((m) => m.Interests), {
  loading: () => <div className="reserve" />,
});
const Projects = dynamic(() => import("./projects-list"), {
  loading: () => <div className="reserve" />,
});
const Credentials = dynamic(() => import("./credentials"), {
  loading: () => <div className="reserve" />,
});
function Sculpture() {
  return (
    <svg viewBox="0 0 550 370" aria-hidden="true">
      <defs>
        <linearGradient id="wire" x2="100%" y2="100%">
          <stop stopColor="var(--gold)" />
          <stop offset=".51" stopColor="var(--ink)" />
          <stop offset="1" stopColor="var(--end)" />
        </linearGradient>
      </defs>
      <g stroke="url(#wire)" fill="none" strokeWidth="1.45">
        {Array.from({ length: 100 }, (_, i) => {
          const t = (i * Math.PI) / 50,
            x = (275 + 127 * Math.cos(t)).toFixed(2),
            y = (182 + 74 * Math.sin(t) - 28 * Math.cos(t)).toFixed(2);
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx="91"
              ry={(39 + 20 * Math.sin(3 * t)).toFixed(2)}
              transform={`rotate(${i * 3.6} ${x} ${y})`}
            />
          );
        })}
      </g>
    </svg>
  );
}
export default function Home() {
  const copy = useCopy();
  const portrait = useMedia("portrait", "/shoaib.jpg");
  const resume = useMedia("resume", "/ShoaibShaikhResume.pdf");
  const [palette, setPalette] = useState("sand");
  const [quick, setQuick] = useState(false),
    [dark, setDark] = useState(false),
    [filtered, setFiltered] = useState(false);
  useEffect(() => {
    setFiltered(new URLSearchParams(location.search).has("area"));
    setPalette(document.documentElement.dataset.palette || "sand");
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);
  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  }
  return (
    <>
      <header>
        <nav>
          <a className="logo" href="#top">
            &lt;SS /&gt;
          </a>
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#work">Projects</a>
          <a href="#certifications">Credentials</a>
          <a href="#contact">Contact</a>
          <div className="socials">
            <a
              aria-label="LinkedIn"
              title="LinkedIn"
              href="https://www.linkedin.com/in/theshoaibshaikh0598/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24">
                <path d="M3 3h18v18H3z" fill="currentColor" />
                <path
                  fill="var(--paper)"
                  d="M6 10h2.5v8H6z M10.5 10H13v1q.8-1.3 2.5-1.3 3.2 0 3.2 3.8V18H16v-4.4q0-1.7-1.4-1.7T13 14v4h-2.5z"
                />
                <circle fill="var(--paper)" cx="7.25" cy="7" r="1.4" />
              </svg>
            </a>
            <a
              aria-label="GitHub"
              title="GitHub"
              href="https://github.com/shoaibshk"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1a11 11 0 0 0-3.5 21.45c.56.1.76-.24.76-.53v-2c-3.1.65-3.76-1.32-3.76-1.32-.5-1.27-1.23-1.6-1.23-1.6-1-.68.08-.67.08-.67 1.1.08 1.68 1.12 1.68 1.12.98 1.68 2.57 1.2 3.2.92.1-.72.39-1.2.7-1.48-2.47-.28-5.07-1.23-5.07-5.5 0-1.21.43-2.2 1.14-2.98-.11-.28-.49-1.41.11-2.94 0 0 .93-.3 3.03 1.13a10.55 10.55 0 0 1 5.72 0c2.1-1.43 3.03-1.13 3.03-1.13.6 1.53.22 2.66.11 2.94.71.78 1.14 1.77 1.14 2.98 0 4.27-2.6 5.22-5.08 5.5.4.34.75 1 .75 2.02v3.01c0 .3.2.65.77.53A11 11 0 0 0 12 1Z" />
              </svg>
            </a>
          </div>
          <button
            onClick={() => {
              setQuick(!quick);
              window.scrollTo(0, 0);
            }}
          >
            {quick ? "Full portfolio" : "Recruiter view"}
          </button>
          <select
            aria-label="Colour theme"
            value={dark ? "dark" : palette}
            onChange={(e) => {
              const value = e.target.value;
              if (value === "dark") {
                if (!dark) toggle();
                return;
              }
              if (dark) toggle();
              setPalette(value);
              document.documentElement.dataset.palette = value;
              try {
                localStorage.setItem("palette", value);
              } catch {}
            }}
          >
            <option value="emerald">Ivory & Emerald</option>
            <option value="navy">Cream & Navy</option>
            <option value="sand">Sand & Terracotta</option>
            <option value="pearl">Pearl & Burgundy</option>
            <option value="olive">Cashmere & Olive</option>
            <option value="dark">Original Dark</option>
          </select>
          <button aria-label="Dark mode" aria-pressed={dark} onClick={toggle}>
            {dark ? "☀" : "☾"}
          </button>
        </nav>
      </header>
      <main id="top">
        <div className={quick ? "quick" : "hero"}>
          <div>
            <small>● Open to opportunities　 /　 Toronto</small>
            <h1>
              Shoaib{quick ? " " : <br />}Shaikh
              <span className="postnominals">, PMP, CSPO</span>
            </h1>
            <strong>{copy.headline || profile.headline}</strong>
            <p>
              {quick
                ? "4+ years in software engineering · 4 workstreams · Weekly releases"
                : copy.intro || profile.intro}
            </p>
            <div className="row">
              {quick ? (
                <Contact className="primary" label="Message Shoaib" />
              ) : (
                <a className="primary" href="#work">
                  Explore projects ↓
                </a>
              )}
              <a
                className="btn"
                href={resume}
                download="ShoaibShaikhResume.pdf"
              >
                Résumé ↓
              </a>
            </div>
          </div>
          {!quick && <Sculpture />}
        </div>
        <div id="mascot-welcome" className="mascot-spot" data-mascot-spot />
        <section id="about">
          <div className="profile">
            <img
              loading="lazy"
              decoding="async"
              src={portrait}
              width="220"
              height="220"
              alt="Shoaib Shaikh"
            />
            <div>
              <small>About me</small>
              <h2>
                The person behind the process<em>.</em>
              </h2>
              {[profile.about0, profile.about1, profile.about2, profile.about3]
                .slice(0, quick ? 1 : 4)
                .map((para, i) => (
                  <p key={i}>
                    {(copy["about" + i] || para)
                      .split("Squeegy")
                      .map((part, j) => (
                        <span key={j}>
                          {j > 0 && <a href="/projects/squeegy/">Squeegy</a>}
                          {part}
                        </span>
                      ))}
                  </p>
                ))}{" "}
              <a className="inlineCred" href="#certifications">
                View certifications & training ↓
              </a>
            </div>
          </div>
          <div id="mascot-about" className="mascot-spot" data-mascot-spot />
          {!quick && (
            <Deferred id="interests">
              <Interests />
            </Deferred>
          )}
        </section>
        <Deferred id="experience">
          <Journey />
        </Deferred>
        <Deferred id="work" immediate={filtered}>
          <Projects quick={quick} />
        </Deferred>
        <Deferred id="certifications">
          <Credentials />
        </Deferred>
        <section id="contact" className="row">
          <h2>Get in touch</h2>
          <Contact className="primary" label="Send a message" />
          <a href="https://www.linkedin.com/in/theshoaibshaikh0598/">
            LinkedIn ↗
          </a>
          <a href="https://github.com/shoaibshk">GitHub ↗</a>
        </section>
        <div id="mascot-contact" className="mascot-spot" data-mascot-spot />
      </main>
      <Mascot />
    </>
  );
}
