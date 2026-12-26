"use client";
import { useEffect, useState } from "react";
import { work } from "./work";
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
  const [quick, setQuick] = useState(false),
    [dark, setDark] = useState(false),
    [filter, setFilter] = useState("All");
  useEffect(() => {
    const selected = new URLSearchParams(location.search).get("area");
    if (selected && work.some((item) => item.area === selected))
      setFilter(selected);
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
          <a href="#work">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
          <button
            onClick={() => {
              setQuick(!quick);
              window.scrollTo(0, 0);
            }}
          >
            {quick ? "Full portfolio" : "Recruiter view"}
          </button>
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
              Shoaib{quick ? " " : <br />}Shaikh<em>_</em>
            </h1>
            <strong>Technical project delivery & AI automation</strong>
            <p>
              {quick
                ? "4+ years in software engineering · 4 workstreams · Weekly releases"
                : "I started out building software for a retail platform. Today I plan print production in Toronto and build tools that cut repetitive work out of my job search."}
            </p>
            <div className="row">
              <a
                className="primary"
                href={quick ? "mailto:iamshoaibshk@gmail.com" : "#work"}
              >
                {quick ? "Email Shoaib ↗" : "Explore projects ↓"}
              </a>
              <a className="btn" href="/ShoaibShaikhResume.pdf" download>
                Résumé ↓
              </a>
            </div>
          </div>
          {!quick && <Sculpture />}
        </div>
        <div className="credentials">
          <span>
            <b>PMP</b> Project Management Professional
          </span>
          <span>
            <b>CSPO</b> Certified Scrum Product Owner
          </span>
          <span>
            <b>MSc</b> Project Management
          </span>
        </div>
        <section id="work">
          <div className="row">
            <h2>
              Selected work<em>.</em>
            </h2>
            {["All", ...work.map((p) => p.area)].map((a) => (
              <button
                key={a}
                aria-pressed={a === filter}
                onClick={() => {
                  setFilter(a);
                  const url = new URL(location.href);
                  if (a === "All") url.searchParams.delete("area");
                  else url.searchParams.set("area", a);
                  history.replaceState(history.state, "", url);
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="grid">
            {work
              .filter((p) => filter === "All" || filter === p.area)
              .map((p) => (
                <a
                  className="card"
                  href={"/projects/" + p.slug + "/"}
                  key={p.slug}
                >
                  {!quick && (
                    <div className={"art " + p.slug} aria-hidden="true">
                      <div>
                        {{
                          squeegy: ["Shortlisted", "Ready", "Applied"],
                          quickplate: ["Report issue", "In review", "Decision"],
                          isocel: ["Orders", "Inventory", "Delivery"],
                          print: ["Estimate", "Proof", "Pickup"],
                        }[
                          p.slug as
                            "squeegy" | "quickplate" | "isocel" | "print"
                        ].map((v, i) => (
                          <span key={v}>
                            0{i + 1}　{v}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <small>{p.context}</small>
                  <h3>{p.title} ↗</h3>
                  <p>{p.summary}</p>
                </a>
              ))}
          </div>
        </section>
        <section id="experience">
          <h2>Experience</h2>
          <details>
            <summary>The UPS Store · Operations Manager</summary>
            <p>
              September 2025 – Present · Toronto
              <br />I coordinate print schedules, supplier estimates, shipping
              escalations and staff training.
            </p>
          </details>
          <details>
            <summary>
              Sopra Steria · Software engineering & project coordination
            </summary>
            <p>
              August 2019 – December 2023
              <br />I built integrations for E.Leclerc and coordinated weekly
              releases across four workstreams.
            </p>
          </details>
          <details>
            <summary>Education & credentials</summary>
            <p>
              Computer Science Engineering, Manipal University Jaipur · MSc
              Project Management, Northeastern University Toronto · PMP · CSPO
            </p>
          </details>
        </section>
        <section id="contact" className="row">
          <h2>Get in touch</h2>
          <a href="mailto:iamshoaibshk@gmail.com">Email ↗</a>
          <a href="https://www.linkedin.com/in/theshoaibshaikh0598/">
            LinkedIn ↗
          </a>
          <a href="https://github.com/shoaibshk">GitHub ↗</a>
        </section>
      </main>
    </>
  );
}
