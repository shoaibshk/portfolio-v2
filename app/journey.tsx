import { useEffect, useRef, useState } from "react";

const entries = [
  [
    "Sep 2025",
    "Present",
    "Work",
    "The UPS Store",
    "Project & Operations Manager",
    "Toronto",
    "I manage print projects from the first estimate to pickup. That can mean checking artwork, getting a proof approved and finding a supplier who can meet a tight deadline. I also train staff and step in when shipments get held up.",
  ],
  [
    "Mar 2025",
    "Jun 2025",
    "Teaching",
    "Northeastern University",
    "Risk Management Tutor",
    "Toronto",
    "I worked with graduate students on project risks. In weekly sessions I broke down the concepts, gave feedback and followed up with students and faculty.",
  ],
  [
    "Mar 2024",
    "Sep 2025",
    "Work",
    "Staples Canada",
    "Print & Marketing Services · Part time",
    "Toronto",
    "While studying, I worked on 30 to 50 orders a shift. I checked files, discussed paper and finishing options with customers and arranged shipments.",
  ],
  [
    "Jan 2024",
    "Jun 2025",
    "Education",
    "Northeastern University",
    "MSc Project Management · Business Analysis",
    "Toronto",
    "After four years in software, I wanted to understand how teams decide what to build. I focused on business analysis and put project planning into practice through the Koda Vida Community Club capstone.",
  ],
  [
    "1 Aug 2019",
    "Dec 2023",
    "Work",
    "Sopra Steria",
    "Software Engineer → Senior Software Engineer / Project Coordinator",
    "India",
    "I wrote Java integrations and investigated issues in orders and payments for E.Leclerc’s retail platform. My role grew to include tracking dependencies across four workstreams for weekly releases. I received the Pinnacle Award in 2021.",
  ],
  [
    "Jan 2019",
    "Jun 2019",
    "Internship",
    "CarDekho.com · GirnarSoft",
    "Software Engineering Intern",
    "India",
    "I worked on the migration to a redesigned CarDekho website, contributing to both frontend and backend changes. I worked with designers and engineers to bring updated interface components into the site.",
  ],
  [
    "Jun 2015",
    "May 2019",
    "Education",
    "Manipal University Jaipur",
    "BTech · Computer Science Engineering",
    "Jaipur, India",
    "For my final project, I used Python and OpenCV to detect objects left unattended in video. I also led 15 volunteers at TEDx Manipal University Jaipur. During my last semester I started my internship at CarDekho.",
  ],
];
export default function Journey() {
  const marks = ["UPS", "NEU", "Staples", "NEU", "Sopra", "CarDekho", "MUJ"];
  const road = useRef<HTMLOListElement>(null);
  const [focus, setFocus] = useState(0);
  useEffect(() => {
    const rows = Array.from(road.current!.children);
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const distances = rows.map((row) => {
          const rect = row.getBoundingClientRect();
          return Math.abs(rect.top + rect.height / 2 - innerHeight * 0.46);
        });
        setFocus(distances.indexOf(Math.min(...distances)));
      });
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const [start, end, kind, place, role, city, description] = entries[active];
  return (
    <section id="experience">
      <small>2015 — Present</small>
      <h2>Work & education</h2>
      <p>Choose a stop on the timeline to see what I worked on.</p>
      <ol ref={road} className="road">
        {entries.map(([from, to, type, name, title], i) => (
          <li key={from} className={i === focus ? "current" : ""}>
            <button
              aria-haspopup="dialog"
              onClick={() => {
                setActive(i);
                dialog.current?.showModal();
              }}
            >
              <span className="stamp" aria-hidden="true">
                {from.slice(-4)}
                <img
                  loading="lazy"
                  decoding="async"
                  alt=""
                  src={"/marks/" + marks[i] + ".webp"}
                />
              </span>
              <span className="stop">
                <small>
                  {from} – {to} · {type}
                </small>
                <b>
                  {name} <span aria-hidden="true">+</span>
                </b>
                {title}
                <span className="snippet">
                  <span>{entries[i][6].split(". ")[0]}.</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <dialog
        ref={dialog}
        aria-labelledby="employer"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <button
            className="close"
            onClick={() => dialog.current?.close()}
            aria-label="Close details"
          >
            ✕
          </button>
          <small>
            {kind} · {city}
          </small>
          <h2 id="employer">{place}</h2>
          <strong>{role}</strong>
          <p>
            {start} – {end}
          </p>
          {active === 0 && <p>Official title · Operations Manager</p>}
          <p>{description}</p>
          {place === "Sopra Steria" && (
            <a href="/projects/isocel/">Explore ISOCEL ↗</a>
          )}
          {place === "The UPS Store" && (
            <a href="/projects/print/">See print operations ↗</a>
          )}
        </article>
      </dialog>
    </section>
  );
}
