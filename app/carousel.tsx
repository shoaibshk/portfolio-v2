import { useCopy } from "./content";
import { useEffect, Children, useRef, useState, type ReactNode } from "react";

export function Carousel({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const items = Children.toArray(children);
  const count = items.length;
  const [active, setActive] = useState(0);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const suppress = useRef(false);
  const [pull, setPull] = useState(0);
  function move(step: number) {
    setActive((old) => (old + step + count) % count);
  }
  return (
    <div
      className="carousel"
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      tabIndex={0}
    >
      <div
        className="deck"
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          suppress.current = false;
          drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || e.pointerId !== d.id) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
            e.currentTarget.setPointerCapture(e.pointerId);
            suppress.current = true;
            setPull(Math.max(-110, Math.min(110, dx)));
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
          setPull(0);
        }}
        onPointerLeave={() => {
          if (!suppress.current) drag.current = null;
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
            suppress.current = true;
            move(dx < 0 ? 1 : -1);
          }
          drag.current = null;
          setPull(0);
        }}
        onClickCapture={(e) => {
          if (suppress.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
            suppress.current = false;
          }
        }}
      >
        {items.map((child, i) => {
          let offset = (i - active + count) % count;
          if (offset > count / 2) offset -= count;
          return (
            <div
              key={i}
              className={
                "slide " +
                (offset === 0
                  ? "front"
                  : Math.abs(offset) === 1
                    ? "near"
                    : "far")
              }
              style={{
                transform:
                  "translateX(calc(" +
                  offset * 93 +
                  "% + " +
                  pull +
                  "px)) scale(" +
                  (offset === 0 ? 1 : 0.84) +
                  ")",
                transition: pull ? "none" : undefined,
              }}
              onClick={() => {
                if (Math.abs(offset) === 1) move(offset);
              }}
            >
              <div inert={offset !== 0}>{child}</div>
            </div>
          );
        })}
      </div>
      <div className="controls">
        <button aria-label={"Previous " + label} onClick={() => move(-1)}>
          ←
        </button>
        <span aria-live="polite" aria-atomic="true">
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(count).padStart(2, "0")}
        </span>
        <button aria-label={"Next " + label} onClick={() => move(1)}>
          →
        </button>
      </div>
    </div>
  );
}

function Scene({ name, color }: { name: string; color: string }) {
  const node = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = node.current!;
    if (!("IntersectionObserver" in window)) {
      setLoaded(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setLoaded(true);
        setVisible(entry.isIntersecting);
      },
      { rootMargin: "140px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={node}
      className={"scene " + name + (visible ? " onscreen" : "")}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {loaded && (
        <>
          <img
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            src={"/interests/" + name + ".webp"}
            width="618"
            height="307"
          />
          <i />
        </>
      )}
    </div>
  );
}

export const hobbies = [
  [
    "football",
    "Football",
    "I’ll play, watch, or happily spend the trip home debating the one substitution that would’ve changed everything.",
    "#d4e7bf",
  ],
  [
    "hiking",
    "Hiking",
    "The harder the trail, the better. I love the quiet stretch when everyone stops talking and just takes in the view.",
    "#ffdab9",
    "View my completed trails",
  ],
  [
    "reading",
    "Reading",
    "I love a book that leaves me with one idea I can’t wait to bring up in conversation.",
    "#f3d5be",
    "View my reading recommendations",
  ],
  [
    "music",
    "Music",
    "There’s always that one song I’ll play on repeat until I know exactly when the best part kicks in.",
    "#e3dafb",
    "What’s on my current playlist?",
  ],
  [
    "fitness",
    "Fitness",
    "I’m getting back into a routine, one session at a time. The part I’m working on most is showing up again next week.",
    "#f8d5cd",
  ],
  [
    "research",
    "Rabbit holes",
    "I’ll look something up for five minutes. Two hours later I’ve got twelve tabs open and a new favourite subject.",
    "#ffe7aa",
  ],
  [
    "ai",
    "AI experiments",
    "Give me a repetitive task and I’ll probably spend the evening trying to teach a computer to do it.",
    "#c7e7ed",
  ],
];
const books = [
  [
    "The Design of Everyday Things",
    "Don Norman",
    "A good way to start noticing why everyday objects can leave us guessing.",
  ],
  [
    "The Checklist Manifesto",
    "Atul Gawande",
    "A practical look at how teams avoid missing small steps when the stakes are high.",
  ],
  [
    "Range",
    "David Epstein",
    "An argument for exploring different fields when you’re trying to solve unfamiliar problems.",
  ],
];
export function Interests() {
  const copy = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const [topic, setTopic] = useState("Reading");
  return (
    <div className="interest-content">
      <h3>
        Beyond the work<em>.</em>
      </h3>
      <Carousel label="interest">
        {hobbies.map(([name, title, description, color, link]) => (
          <article className="hobby" key={title}>
            <Scene name={name} color={color} />
            <h4>{title}</h4>
            <p>{copy["hobby" + name] || description}</p>
            {link && (
              <button
                aria-haspopup="dialog"
                onClick={() => {
                  setTopic(title);
                  dialog.current?.showModal();
                }}
              >
                {link}
              </button>
            )}
          </article>
        ))}
      </Carousel>
      <dialog
        ref={dialog}
        aria-labelledby="list-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <button
            className="close"
            aria-label="Close list"
            onClick={() => dialog.current?.close()}
          >
            ✕
          </button>
          <small>{topic}</small>
          <h2 id="list-title">
            {topic === "Reading"
              ? "Reading recommendations"
              : topic === "Hiking"
                ? "Completed trails"
                : "Current playlist"}
          </h2>
          {copy[topic] ? (
            <>
              <p>
                {topic === "Hiking"
                  ? copy[topic].split("\n").filter(Boolean).length +
                    " trails completed"
                  : ""}
              </p>
              <ol>
                {copy[topic]
                  .split("\n")
                  .filter(Boolean)
                  .map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
              </ol>
            </>
          ) : topic === "Reading" ? (
            <>
              <p>Sample reading list</p>
              <ol>
                {books.map(([title, author, why]) => (
                  <li key={title}>
                    <b>{title}</b> · {author}
                    <p>{why}</p>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p>
              {topic === "Hiking"
                ? "No hikes published yet. Trail names and a running total will appear here."
                : "No tracks published yet. Check back for my latest picks."}
            </p>
          )}
        </article>
      </dialog>
    </div>
  );
}
