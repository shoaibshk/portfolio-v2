import { useCopy } from "./content";
export const certs = [
  [
    "PMP",
    "Project Management Professional",
    "Project Management Institute",
    "2026",
    "Choose a predictive, Agile or hybrid approach based on how much the project can change.",
    "Agree on who makes decisions and when to escalate a risk.",
    "Track scope, schedule and cost together when assessing a change.",
  ],
  [
    "CSPO",
    "Certified Scrum Product Owner",
    "Scrum Alliance",
    "2025",
    "Translate a business need into a product goal.",
    "Order the backlog by customer value and write testable acceptance criteria.",
    "Use feedback from sprint reviews to decide what to build next.",
  ],
  [
    "SFC",
    "Scrum Fundamentals Certified",
    "VMEdu / SCRUMstudy",
    "2022",
    "Distinguish the responsibilities of the Scrum team members.",
    "Connect sprint planning and daily coordination to the sprint goal.",
    "Use retrospectives to choose one improvement for the next sprint.",
  ],
  [
    "PMI",
    "Leveraging Generative AI in Project Management",
    "Project Management Institute",
    "2024",
    "Turn meeting notes into draft actions for the project plan.",
    "Use AI to summarise progress and flag possible risks for review.",
    "Check generated reports against source records and protect sensitive information.",
  ],
  [
    "Risk",
    "Principles in Risk Management",
    "Northeastern University",
    "2024",
    "Rank risks by likelihood and impact.",
    "Record risks, assumptions, issues and dependencies in a RAID log.",
    "Set escalation triggers and review mitigation actions with their owners.",
  ],
  [
    "Quality",
    "Principles in Quality Management",
    "Northeastern University",
    "2025",
    "Define measurable quality standards with the people accepting the work.",
    "Separate preventive quality assurance from checks on finished work.",
    "Trace recurring defects to their causes and measure whether rework falls.",
  ],
];
export default function Credentials() {
  const copy = useCopy();
  return (
    <section>
      <small>Credentials</small>
      <h2>Certifications & training</h2>
      {["Professional certifications", "Course certifications"].map(
        (group, g) => (
          <div key={group} className="certGroup">
            <h3>{group}</h3>
            <div className="certGrid">
              {certs
                .slice(g * 3, g * 3 + 3)
                .map(([badge, name, issuer, year, ...lessons]) => (
                  <article key={badge} className="badge">
                    <div>
                      <img
                        loading="lazy"
                        decoding="async"
                        src={"/marks/" + badge + ".webp"}
                        alt=""
                      />
                      <small>Issued {copy[badge + "Year"] || year}</small>
                    </div>
                    <h4>{copy[badge + "Title"] || name}</h4>
                    <p>{copy[badge + "Issuer"] || issuer}</p>
                    <ul>
                      {lessons.map((lesson, i) => (
                        <li key={i}>{copy[badge + i] || lesson}</li>
                      ))}
                    </ul>
                  </article>
                ))}
            </div>
          </div>
        ),
      )}
    </section>
  );
}
