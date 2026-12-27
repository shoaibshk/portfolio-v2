export default function Credentials() {
  return (
    <section>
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
  );
}
