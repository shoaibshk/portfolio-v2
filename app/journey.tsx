import { useCopy } from "./content";
import { useEffect, useRef, useState } from "react";

export const entries = [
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
const origin = month("2015-01");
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
  const copy = useCopy();
  const marks = ["UPS", "NEU", "Staples", "NEU", "Sopra", "CarDekho", "MUJ"];
  const road = useRef<HTMLOListElement>(null);
  const [focus, setFocus] = useState(0);
  useEffect(() => {
    const rows = Array.from(
      road.current!.querySelectorAll<HTMLElement>(":scope > li"),
    );
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = innerHeight * 0.52;
        const distances = rows.map((row) => {
          const r = row.getBoundingClientRect();
          return Math.max(
            0,
            Math.abs((r.top + r.bottom) / 2 - target) -
              Math.max(0, (r.height - 240) / 2),
          );
        });
        rows.forEach((row, i) =>
          row.style.setProperty(
            "--distance",
            String(Math.min(1, distances[i] / (innerHeight * 0.52))),
          ),
        );
        setFocus(distances.indexOf(Math.min(...distances)));
      });
    }
    const resize = new ResizeObserver(update);
    resize.observe(road.current!);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      resize.disconnect();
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
  const range = now + 1 - origin;
  const lanes = [1, 2, 0, 1, 0, 0, 1];
  const years = Array.from(
    { length: Math.floor(now / 12) - 2015 + 1 },
    (_, i) => 2015 + i,
  ).filter((y) => now - y * 12 >= 7);
  return (
    <section className="career">
      <small>2015 — Present</small>
      <h2>Work &amp; education</h2>
      <p>
        Each bar spans the months I spent in a role or degree. Select a bar to
        jump to the details.
      </p>
      <div className="careerFlow">
        <div
          className="calendarRail"
          role="group"
          aria-label="Career timeline, newest first"
        >
          <div className="axis">
            <span className="today">Now</span>
            {years.map((year) => (
              <span
                className="tick"
                key={year}
                style={{ top: (100 * (now + 1 - year * 12)) / range + "%" }}
              >
                {year}
              </span>
            ))}
            {entries.map(([from, to, , place, role, , , , start, end], i) => {
              const last = end ? month(end) : now;
              const span = last - month(start) + 1;
              return (
                <button
                  type="button"
                  key={from}
                  className={"rangeBar hue" + i + (i === focus ? " lit" : "")}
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
                  aria-controls={"bio-" + i}
                  aria-expanded={active === i}
                  title={place + " · " + from + " – " + to}
                  style={{
                    top: (100 * (now - last)) / range + "%",
                    height: (100 * span) / range + "%",
                    left: lanes[i] * 33.333 + "%",
                  }}
                  onClick={() => expand(i)}
                >
                  <span>
                    {i === 0
                      ? "UPS"
                      : i === 3
                        ? "MSc"
                        : span >= 14
                          ? labels[i]
                          : ""}
                  </span>
                </button>
              );
            })}
          </div>
          <div className={"railCaption hue" + focus}>
            <b>{labels[focus]}</b>
            <span>
              {duration(
                (entries[focus][9] ? month(entries[focus][9]) : now) -
                  month(entries[focus][8]) +
                  1,
              )}
            </span>
          </div>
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
                    "hue" +
                    i +
                    (i === focus ? " current" : "") +
                    (open ? " expanded" : "")
                  }
                >
                  <button
                    aria-expanded={open}
                    aria-controls={"bio-" + i}
                    onClick={() => expand(i)}
                  >
                    <span className="stamp" aria-hidden="true">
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
                          {duration(
                            (end ? month(end) : now) - month(start) + 1,
                          )}
                        </span>
                      </small>
                      <b>{name}</b>
                      <span className="role">{copy["role" + i] || title}</span>
                      <span className="brief">
                        {copy["summary" + i] || summary}
                      </span>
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
                      {points.map((point, j) => (
                        <li key={copy["detail" + i + "-" + j] || point}>
                          {copy["detail" + i + "-" + j] || point}
                        </li>
                      ))}
                    </ul>
                    {projects[i] && (
                      <a href={"/projects/" + projects[i] + "/"}>
                        Explore{" "}
                        {["print operations", "", "", "Koda Vida", "ISOCEL"][i]}{" "}
                        →
                      </a>
                    )}
                  </div>
                </li>
              );
            },
          )}
        </ol>
      </div>
    </section>
  );
}
