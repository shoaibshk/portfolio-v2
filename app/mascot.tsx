"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./mascot.module.css";

const storageKey = "portfolio-mascot-hidden";
export default function Mascot() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [hidden, setHidden] = useState(false);
  const [wave, setWave] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    try { setHidden(localStorage.getItem(storageKey) === "true"); } catch {}
    const slots = Array.from(document.querySelectorAll<HTMLElement>("[data-mascot-spot]"));
    let frame = 0;
    function position() {
      frame = 0;
      // Do not relocate a keyboard user's focused control.
      if (document.activeElement?.closest("[data-mascot]")) return;
      const nearest = slots.reduce<HTMLElement | null>((best, slot) => {
        const distance = (el: HTMLElement) => Math.abs(el.getBoundingClientRect().top + 70 - innerHeight * .65);
        return !best || distance(slot) < distance(best) ? slot : best;
      }, null);
      setHost(nearest);
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(position); };
    position();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    slots.forEach(slot => observer.observe(slot));
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect(); cancelAnimationFrame(frame);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  function toggle() {
    const next = !hidden;
    setHidden(next);
    try { localStorage.setItem(storageKey, String(next)); } catch {}
  }
  function greet() {
    setWave(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setWave(false), 1500);
  }
  if (!host) return null;
  return createPortal(
    <div className={styles.companion} data-mascot data-hidden={hidden}>
      {!hidden && <button type="button" className={`${styles.character} ${wave ? styles.greeting : ""}`} onClick={greet} aria-label="Say hello to the mascot" title="Say hello">
        <svg viewBox="0 0 160 190" aria-hidden="true" focusable="false">
          <g className={styles.figure} fill="#090909">
            <g className={styles.legs}>
              <path d="M57 131 Q49 148 48 168 Q37 171 38 181 Q39 187 62 184 Q69 182 66 170 L78 141Z" />
              <path d="M84 138 L88 171 Q85 182 94 185 L119 185 Q128 179 115 172 L107 133Z" />
            </g>
            <path d="M61 86 Q43 91 43 114 L49 145 Q77 156 110 143 L114 107 Q109 89 95 86Z" />
            <path d="M104 96 Q132 106 132 125 Q130 137 115 139 Q107 139 107 131 Q107 125 118 124 L100 111Z" />
            <g className={styles.arm}>
              <path d="M54 97 Q41 91 31 76 L23 63 Q17 58 12 63 Q7 68 13 76 L29 102 Q39 114 53 112Z" />
              <path d="M24 70 Q13 72 9 62 L4 48 Q3 43 7 42 Q11 41 14 53 L12 34 Q12 29 17 30 Q21 30 21 49 L24 32 Q26 28 30 31 L29 51 Q36 39 40 44 Q43 47 35 58 Q34 67 24 70Z" />
            </g>
            <g className={styles.head}>
              <rect x="69" y="76" width="23" height="24" rx="8" />
              <ellipse cx="81" cy="51" rx="43" ry="40" />
              <circle cx="39" cy="57" r="9" /><circle cx="123" cy="57" r="9" />
              <path d="M42 40 Q24 32 34 19 Q45 26 59 10 Q76 -1 90 10 Q98 1 96 0 Q119 3 115 20 Q132 18 128 36 L115 47Z" />
              <g className={styles.eyes} fill="#fff">
                <ellipse cx="65" cy="49" rx="10" ry="13" /><ellipse cx="98" cy="47" rx="10" ry="13" />
                <g fill="#090909"><ellipse cx="68" cy="51" rx="5" ry="7" /><ellipse cx="101" cy="49" rx="5" ry="7" /></g>
              </g>
              <g fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round">
                <path className={styles.brow} d="M55 29 Q64 23 73 29" /><path d="M88 26 Q97 20 106 26" />
                <path d="M69 70 Q83 80 98 66" />
              </g>
            </g>
          </g>
        </svg>
      </button>}
      <button type="button" className={styles.toggle} onClick={toggle} aria-label={hidden ? "Show mascot" : "Hide mascot"}>{hidden ? "Show companion" : "Hide companion"}</button>
    </div>, host, host.id
  );
}
