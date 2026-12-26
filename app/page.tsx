"use client";
import { useEffect, useState } from "react";
import { Carousel, Interests } from "./carousel";
import Journey from "./journey";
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
function renderProjects(filter: string, cards: React.ReactNode[]) {
  return filter === "All" ? (
    <Carousel label="project">{cards}</Carousel>
  ) : (
    <div className="grid filtered">{cards}</div>
  );
}
export default function Home() {
  const [palette, setPalette] = useState("sand");
  const [quick, setQuick] = useState(false),
    [dark, setDark] = useState(false),
    [filter, setFilter] = useState("All");
  useEffect(() => {
    const selected = new URLSearchParams(location.search).get("area");
    if (selected && work.some((item) => item.area === selected))
      setFilter(selected);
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
          <a href="#contact">Contact</a>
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
            <strong>Project Coordinator & Project Manager</strong>
            <p>
              {quick
                ? "4+ years in software engineering · 4 workstreams · Weekly releases"
                : "I coordinate projects across technology and operations. I bring engineers and business teams together to decide what comes next, spot risks early and keep delivery on track."}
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
        <section id="about">
          <div className="profile">
            <img
              loading="lazy"
              decoding="async"
              src="/shoaib.jpg"
              width="220"
              height="220"
              alt="Shoaib Shaikh"
            />
            <div>
              <small>About me</small>
              <h2>
                The person behind the process<em>.</em>
              </h2>
              <p>
                Hi, I’m Shoaib. I’m a project management professional with a
                background in software engineering, operations and delivery
                coordination. I want to lead projects that put AI to work on the
                parts of the day that eat up a team’s time. One question I keep
                coming back to is how to spot a project slipping before it shows
                up in a status report.
              </p>
              {!quick && (
                <>
                  <p>
                    Over the last few years, I’ve gone from writing code for
                    E.Leclerc’s retail platform to coordinating Agile teams
                    across four workstreams. Somewhere along the way, I realised
                    I genuinely enjoy solving operational puzzles and being the
                    person who keeps things moving when complexity starts piling
                    up.
                  </p>
                  <p>
                    I grew up in Dubai, studied computer science in Jaipur and
                    moved to Toronto for a master’s in project management with a
                    focus on business analysis. Working while studying taught me
                    to adapt quickly. It probably explains why I’m comfortable
                    stepping into unfamiliar situations and figuring things out
                    as I go.
                  </p>
                  <p>
                    At heart, I’m someone who enjoys building and improving
                    things. I’m naturally curious, which usually means I’ll
                    disappear for hours researching a random topic just because
                    I find it interesting. Sometimes that turns into a project
                    like <a href="/projects/squeegy/">Squeegy</a>. Sometimes it
                    just makes for a good conversation.
                  </p>
                </>
              )}
              <a className="inlineCred" href="#certifications">
                View certifications & training ↓
              </a>
            </div>
          </div>
          {!quick && <Interests />}
        </section>
        <Journey />
        <section id="work">
          <div className="row">
            <h2>
              Selected work<em>.</em>
            </h2>
            {["All", ...new Set(work.map((p) => p.area))].map((a) => (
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
          {renderProjects(
            filter,
            work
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
                          koda: ["Calendar", "Milestones", "Events"],
                          lifestyle: ["Goals", "Choices", "Routine"],
                          print: ["Estimate", "Proof", "Pickup"],
                        }[
                          p.slug as
                            | "squeegy"
                            | "quickplate"
                            | "isocel"
                            | "print"
                            | "koda"
                            | "lifestyle"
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
              )),
          )}
        </section>
        <section id="certifications">
          <small>Credentials</small>
          <h2>Certifications & training</h2>
          <div className="tiles">
            {[
              ["PMP", "Project Management Professional"],
              ["CSPO", "Certified Scrum Product Owner"],
              ["SFC", "Scrum Fundamentals Certified"],
              ["Risk", "Principles in Risk Management"],
              ["Quality", "Principles in Quality Management"],
            ].map(([badge, name]) => (
              <div className="badge" key={badge}>
                <img
                  loading="lazy"
                  decoding="async"
                  src={"/marks/" + badge + ".webp"}
                  alt=""
                />
                <b>{name}</b>
              </div>
            ))}
          </div>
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
