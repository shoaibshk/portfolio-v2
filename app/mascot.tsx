"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./mascot.module.css";

const storageKey = "portfolio-mascot-hidden";
export default function Mascot() {
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [wave, setWave] = useState(false);
  const walker = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    try { setHidden(localStorage.getItem(storageKey) === "true"); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const el = walker.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, x = 12, target = 12, last = 0;
    function measure() {
      const width = window.visualViewport?.width || innerWidth;
      const range = Math.max(0, width - el!.offsetWidth - 24);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      target = 12 + range * Math.max(0, Math.min(1, scrollY / maxScroll));
      x = Math.max(12, Math.min(x, 12 + range));
      if (reduce.matches || hidden) {
        x = 12 + range;
        el!.style.transform = `translate3d(${x}px,0,0)`;
        el!.dataset.walking = "false";
        cancelAnimationFrame(frame); frame = 0;
        return;
      }
      if (!frame && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(step); }
    }
    function step(now: number) {
      frame = 0;
      if (document.hidden || el!.querySelector(":focus-visible")) {
        el!.dataset.walking = "false";
        return;
      }
      const dt = Math.min(40, now - last); last = now;
      const delta = target - x;
      const moving = Math.abs(delta) > .8;
      el!.dataset.walking = String(moving);
      if (moving) {
        el!.dataset.direction = delta < 0 ? "left" : "right";
        x += Math.sign(delta) * Math.min(Math.abs(delta), dt * .65);
      } else x = target;
      el!.style.transform = `translate3d(${x}px,0,0)`;
      if (moving) frame = requestAnimationFrame(step);
    }
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; el.dataset.walking = "false"; }
      else measure();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    document.addEventListener("visibilitychange", visibility);
    el.addEventListener("focusout", measure);
    reduce.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", visibility);
      el.removeEventListener("focusout", measure);
      reduce.removeEventListener("change", measure);
    };
  }, [ready, hidden]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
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
  if (!ready) return null;
  return createPortal(
    <div className={styles.dock} data-mascot-dock>
    <div ref={walker} className={styles.companion} data-mascot data-hidden={hidden} data-walking="false" data-direction="right">
      {!hidden && <button type="button" className={`${styles.character} ${wave ? styles.greeting : ""}`} onClick={greet} aria-label="Say hello to the mascot" title="Say hello">
        <svg viewBox="0 0 160 190" aria-hidden="true" focusable="false">
          <g className={styles.figure} fill="#090909">
            <g className={styles.legs}>
              <path className={styles.leftLeg} d="M57 131 Q49 148 48 168 Q37 171 38 181 Q39 187 62 184 Q69 182 66 170 L78 141Z" />
              <path className={styles.rightLeg} d="M84 138 L88 171 Q85 182 94 185 L119 185 Q128 179 115 172 L107 133Z" />
            </g>
            <path d="M61 86 Q43 91 43 114 L49 145 Q77 156 110 143 L114 107 Q109 89 95 86Z" />
            <path className={styles.backArm} d="M104 96 Q132 106 132 125 Q130 137 115 139 Q107 139 107 131 Q107 125 118 124 L100 111Z" />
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
    </div></div>, document.body
  );
}
