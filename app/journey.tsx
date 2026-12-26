import { useEffect, useRef, useState } from "react";

const entries = [
  [
    "Sep 2025",
    "Present",
    "Work",
    "The UPS Store",
    "Project & Operations Manager",
    "Toronto",
    "Managed daily orders, supplier deadlines and customer escalations.",
    [
      "Coordinated more than 50 service requests a day, improving turnaround time by 5%.",
      "Tracked work across three service streams to identify requests waiting on a decision.",
      "Checked costs, specifications and supplier schedules before committing to pickup dates.",
      "Used AI to assist with reporting and resource planning, reducing manual reconciliation by 25%.",
    ],
    "2025-09",
    "",
  ],
  [
    "Mar 2025",
    "Jun 2025",
    "Teaching",
    "Northeastern University",
    "Risk Management Tutor",
    "Toronto",
    "Helped graduate students apply risk management to project decisions.",
    [
      "Led at least six tutoring sessions for a group of over 20 graduate students.",
      "Broke complex risk concepts into steps students could apply to their projects.",
      "Reviewed student work and tailored feedback to individual learning gaps.",
      "Followed up with students and faculty to track progress between sessions.",
    ],
    "2025-03",
    "2025-06",
  ],
  [
    "Mar 2024",
    "Sep 2025",
    "Work",
    "Staples Canada",
    "Print & Marketing Services · Part time",
    "Toronto",
    "Balanced part-time production work with graduate studies.",
    [
      "Processed 30 to 50 orders per shift, prioritising work by pickup deadline.",
      "Checked artwork and print specifications before production, helping reduce reprints by 5%.",
      "Advised customers on paper, finishing and production options.",
      "Coordinated shipments through Purolator, FedEx and DHL.",
    ],
    "2024-03",
    "2025-09",
  ],
  [
    "Jan 2024",
    "Jun 2025",
    "Education",
    "Northeastern University",
    "MSc Project Management · Business Analysis",
    "Toronto",
    "Planned a community events programme for my graduate capstone.",
    [
      "Focused on business analysis within the MSc in Project Management.",
      "Developed a Microsoft Project schedule for more than 50 Koda Vida community events.",
      "Tracked milestones and risks across the event calendar.",
      "Built status dashboards so the team could review upcoming deadlines together.",
    ],
    "2024-01",
    "2025-06",
  ],
  [
    "1 Aug 2019",
    "Dec 2023",
    "Work",
    "Sopra Steria",
    "Software Engineer → Senior Software Engineer / Project Coordinator",
    "India",
    "Coordinated weekly releases for E.Leclerc’s B2B retail platform.",
    [
      "Built Java integrations for orders and payments and investigated production issues.",
      "Tracked 30+ Jira items per sprint across four workstreams, improving sprint predictability by 14%.",
      "Led planning, stand-ups and retrospectives for a seven-person team.",
      "Standardised release records across Jira, Confluence and ServiceNow, cutting reconciliation effort by 28%.",
      "Received the Pinnacle Award in 2021.",
    ],
    "2019-08",
    "2023-12",
  ],
  [
    "Jan 2019",
    "Jun 2019",
    "Internship",
    "CarDekho.com · GirnarSoft",
    "Software Engineering Intern",
    "India",
    "Helped migrate CarDekho to its redesigned website.",
    [
      "Worked with designers to translate revised layouts into interface components.",
      "Implemented front-end changes for the redesigned site.",
      "Contributed to back-end changes needed for the migration.",
      "Worked with engineers to integrate the updated components into the existing platform.",
    ],
    "2019-01",
    "2019-06",
  ],
  [
    "Jun 2015",
    "May 2019",
    "Education",
    "Manipal University Jaipur",
    "BTech · Computer Science Engineering",
    "Jaipur, India",
    "Studied computer vision and led volunteers at TEDx on campus.",
    [
      "Studied computer science engineering with a focus on software development.",
      "Built a Python and OpenCV project to detect objects left unattended in video.",
      "Led 15 volunteers coordinating logistics for a TEDx event with more than 100 attendees.",
      "Combined final-semester coursework with a software engineering internship at CarDekho.",
    ],
    "2015-06",
    "2019-05",
  ],
] as const;
const month = (v: string) =>
  Number(v.slice(0, 4)) * 12 + Number(v.slice(5)) - 1;
const origin = month("2015-06");
const labels = [
  "The UPS Store",
  "Tutor · NEU",
  "Staples",
  "MSc · NEU",
  "Sopra Steria",
  "CarDekho",
  "BTech · MUJ",
];
const projects = ["print", "", "", "koda", "isocel", "", ""];
function duration(n: number) {
  const years = Math.floor(n / 12),
    months = n % 12;
  return [
    years ? years + " yr" + (years === 1 ? "" : "s") : "",
    months ? months + " mo" : "",
  ]
    .filter(Boolean)
    .join(" ");
}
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

  const [active, setActive] = useState<number | null>(null);
  const [now, setNow] = useState(month("2026-12"));
  useEffect(() => {
    const today = new Date();
    setNow(today.getFullYear() * 12 + today.getMonth());
  }, []);
  function expand(i: number) {
    setActive(active === i ? null : i);
    if (active !== i)
      requestAnimationFrame(() => {
        const button = road.current?.children[i]?.querySelector("button");
        if (button) {
          button.focus({ preventScroll: true });
          button.scrollIntoView({
            block: "start",
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
              .matches
              ? "instant"
              : "smooth",
          });
        }
      });
  }
  return (
    <section id="experience">
      <small>2015 — Present</small>
      <h2>Work &amp; education</h2>
      <p>Choose a date range to explore a role or degree.</p>
      <div className="periods" role="group" aria-label="Work and study dates">
        <div className="years">
          <span>Jun 2015</span>
          <span>2019</span>
          <span>2023</span>
          <span>Now</span>
        </div>
        {entries.map(
          (
            [from, to, kind, place, role, city, summary, points, start, end],
            i,
          ) => {
            const span = (end ? month(end) : now) - month(start) + 1;
            return (
              <button
                key={from}
                onClick={() => expand(i)}
                aria-label={
                  place +
                  " " +
                  role +
                  ", " +
                  from +
                  " to " +
                  to +
                  ", " +
                  duration(span)
                }
                aria-expanded={active === i}
                aria-controls={"bio-" + i}
              >
                <span>{labels[i]}</span>
                <span className="track">
                  <span
                    style={{
                      left:
                        (100 * (month(start) - origin)) / (now - origin + 1) +
                        "%",
                      width: (100 * span) / (now - origin + 1) + "%",
                    }}
                  />
                </span>
                <span>{duration(span)}</span>
              </button>
            );
          },
        )}
      </div>
      <ol
        ref={road}
        className="road"
        onKeyDown={(e) => {
          if (e.key === "Escape" && active !== null) {
            road.current?.children[active].querySelector("button")?.focus();
            setActive(null);
          }
        }}
      >
        {entries.map(
          (
            [from, to, type, name, title, city, summary, points, start, end],
            i,
          ) => {
            const open = active === i;
            return (
              <li
                key={from}
                className={
                  open ? "current expanded" : i === focus ? "current" : ""
                }
              >
                <button
                  aria-expanded={open}
                  aria-controls={"bio-" + i}
                  onClick={() => expand(i)}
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
                      {from} – {to} ·{" "}
                      <span style={{ whiteSpace: "nowrap" }}>
                        {duration((end ? month(end) : now) - month(start) + 1)}
                      </span>
                    </small>
                    <b>{name}</b>
                    <span className="role">{title}</span>
                    <span className="brief">{summary}</span>
                    <span className="reveal">
                      {open
                        ? "Hide details −"
                        : type === "Education"
                          ? "View education +"
                          : "View experience +"}
                    </span>
                  </span>
                </button>
                <div className="bio" id={"bio-" + i} hidden={!open}>
                  <small>
                    {type} · {city}
                    {i === 0 ? " · Official title: Operations Manager" : ""}
                  </small>
                  <ul>
                    {points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  {projects[i] && (
                    <a href={"/projects/" + projects[i] + "/"}>
                      Explore{" "}
                      {["print operations", "", "", "Koda Vida", "ISOCEL"][i]} →
                    </a>
                  )}
                </div>
              </li>
            );
          },
        )}
      </ol>
    </section>
  );
}
