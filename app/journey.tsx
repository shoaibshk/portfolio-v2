import { useRef, useState } from "react";

const entries = [
  [
    "Sep 2025",
    "Present",
    "Work",
    "The UPS Store",
    "Operations Manager",
    "Toronto",
    "I plan print jobs from the first estimate to pickup. That can mean checking artwork, getting a proof approved and finding a supplier who can meet a tight deadline. I also train staff and step in when shipments get held up.",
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
    "Aug 2019",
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
    "For my final project, I used Python and OpenCV to detect objects left unattended in video. During my last semester I also started my internship at CarDekho.",
  ],
];
export default function Journey() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const [start, end, kind, place, role, city, description] = entries[active];
  return (
    <section id="experience">
      <small>2015 — Present</small>
      <h2>Work & education</h2>
      <p>Choose a stop on the timeline to see what I worked on.</p>
      <ol className="road">
        {entries.map(([from, to, type, name, title], i) => (
          <li key={from}>
            <button
              aria-haspopup="dialog"
              onClick={() => {
                setActive(i);
                dialog.current?.showModal();
              }}
            >
              <span className="dates">
                {from} – {to}
              </span>
              <span className="stop">
                <small>{type}</small>
                <b>{name}</b>
                {title}
              </span>
              <span aria-hidden="true">↗</span>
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
