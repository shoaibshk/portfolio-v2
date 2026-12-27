import { useCopy } from "./content";
import { useState, useEffect } from "react";
import { Carousel } from "./carousel";
import { work } from "./work";
function renderProjects(filter: string, cards: React.ReactNode[]) {
  return filter === "All" ? (
    <Carousel label="project">{cards}</Carousel>
  ) : (
    <div className="grid filtered">{cards}</div>
  );
}
export default function Projects({ quick }: { quick: boolean }) {
  const copy = useCopy();
  const [filter, setFilter] = useState("All");
  useEffect(() => {
    const selected = new URLSearchParams(location.search).get("area");
    if (selected && work.some((item) => item.area === selected))
      setFilter(selected);
  }, []);
  return (
    <section>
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
            <a className="card" href={"/projects/" + p.slug + "/"} key={p.slug}>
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
              <small>{copy[p.slug + "context"] || p.context}</small>
              <h3>{copy[p.slug + "title"] || p.title} ↗</h3>
              <p>{copy[p.slug + "summary"] || p.summary}</p>
            </a>
          )),
      )}
    </section>
  );
}
