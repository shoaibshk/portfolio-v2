import { useRef, useState, useEffect, type ReactNode } from "react";
export default function Deferred({
  id,
  children,
  immediate = false,
}: {
  id: string;
  children: ReactNode;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const load = () => setReady(true);
    const hash = () => {
      if (location.hash === "#" + id) load();
    };
    hash();
    if (immediate || !("IntersectionObserver" in window)) {
      load();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load();
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );
    observer.observe(el);
    window.addEventListener("hashchange", hash);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", hash);
    };
  }, [id, immediate]);
  return (
    <div
      ref={ref}
      className="deferred"
      id={id}
      onFocus={() => setReady(true)}
      tabIndex={ready ? -1 : 0}
      aria-busy={!ready}
    >
      {ready ? (
        children
      ) : (
        <div className="reserve" aria-label={"Loading " + id} />
      )}
    </div>
  );
}
