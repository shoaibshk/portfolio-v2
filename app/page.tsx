"use client";
import { useEffect, useState } from "react";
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
              Shoaib{quick ? " " : <br />}Shaikh<em>_</em>
            </h1>
            <strong>Project & Operations Manager</strong>
            <p>
              {quick
                ? "4+ years in software engineering · 4 workstreams · Weekly releases"
                : "I grew up in Dubai, studied engineering in India and now call Toronto home. I like figuring out why everyday tasks take so long, then building something to make them easier."}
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
        <section id="about">
          <img src="/shoaib.jpg" width="220" height="220" alt="Shoaib Shaikh" />
          <div>
            <small>About me</small>
            <h2>Hi, I’m Shoaib.</h2>
            <p>
              I’m the person who looks up one small thing and ends up reading
              about it for hours. Lately, that curiosity has had me building
              Squeegy, a tool to help me sort through job alerts.
            </p>
            {!quick && (
              <>
                <p>
                  I started out writing software. Somewhere between debugging
                  retail orders and planning weekly releases, I got curious
                  about who decides what gets built. That question brought me to
                  Toronto for a master’s in project management. Now I manage
                  print projects and shipping operations, and I’d love to bring
                  my engineering background into a team building practical AI
                  products.
                </p>
              </>
            )}
          </div>
        </section>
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
              ))}
          </div>
        </section>
        <Journey />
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
                <img src={"/marks/" + badge + ".webp"} alt="" />
                <b>{name}</b>
              </div>
            ))}
          </div>
        </section>
        {!quick && (
          <section id="interests">
            <small>Outside the office</small>
            <h2>
              Beyond the work<em>.</em>
            </h2>
            <div className="tiles">
              {[
                [
                  "Football",
                  "I’m happy on the pitch or watching a match. Either way, I’ll have opinions about the tactics.",
                ],
                [
                  "Hiking",
                  "I like a trail that makes me work for the view. I’ll probably overplan the hike.",
                ],
                [
                  "TEDx Jaipur",
                  "At Manipal University Jaipur, I led a team of 15 volunteers behind the scenes at our TEDx event.",
                ],
                [
                  "AI experiments",
                  "I like trying new tools on small annoyances, like seeing the same job in three different alerts.",
                ],
                [
                  "Business ideas",
                  "I’m always up for a long conversation about whether a little everyday frustration could become a business.",
                ],
              ].map(([name, copy], i) => (
                <article key={name}>
                  <small>0{i + 1} /</small>
                  <h3>{name}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </section>
        )}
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
