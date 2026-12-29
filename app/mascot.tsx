"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./mascot.module.css";
import { at, clear, route, survey, type Move, type Point } from "./mascot-world";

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
    if (!ready || hidden) return;
    const el = walker.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0, wake: ReturnType<typeof setTimeout>, refresh: ReturnType<typeof setTimeout>;
    let world=survey(el.offsetWidth,el.offsetHeight), point: Point | null=null, motion: Move | null=null;
    let started=0, duration=0, previousScroll=scrollY, turns=0;
    const visited=new Map<string,number>();
    const size=()=>({w:el.offsetWidth,h:el.offsetHeight});
    function draw() {
      if(!point)return;
      el!.style.transform=`translate3d(${point.x}px,${point.y-el!.offsetHeight}px,0)`;
      el!.dataset.surface=point.surface;
    }
    function stop() { cancelAnimationFrame(frame); clearTimeout(wake); motion=null; el!.dataset.action='rest'; }
    function measure() {
      stop();
      const {w,h}=size(); world=survey(w,h);
      if (reduce.matches || document.hidden || document.querySelector('dialog[open]')) { el!.style.visibility='hidden'; return; }
      if(!point || !clear(point,world.blocks,w,h,world.width,world.height,world.ceiling)) {
        point=world.points.find(p=>p.y>world.ceiling+h+12) || world.points[0] || null;
      }
      el!.style.visibility=point?'visible':'hidden';
      if(point) { draw(); wake=setTimeout(choose,650); }
    }
    function choose() {
      if(!point || document.hidden || reduce.matches || document.querySelector('dialog[open]'))return;
      const {w,h}=size();
      const options=world.points.map(p=>route(point!,p,world.blocks,w,h,world.width,world.height,world.ceiling)).filter((m):m is Move=>m!==null);
      // Prefer new surfaces, but alternate walking, climbing and jumping when feasible.
      const preferred=['walk','climb','jump'][turns%3];
      options.sort((a,b)=>{
        const score=(m:Move)=>(visited.get(m.to.surface)||0)*4+(m.kind===preferred?-3:0)+Math.hypot(m.to.x-point!.x,m.to.y-point!.y)/500;
        return score(a)-score(b);
      });
      const next=options.find(m=>m.kind==='climb' && (visited.get(m.to.surface)||0)<3) || options[0];
      if(!next){el!.dataset.action='rest';wake=setTimeout(measure,2200);return;}
      motion=next; started=performance.now();
      duration=next.kind==='jump'?1000:Math.max(700,Math.hypot(next.to.x-next.from.x,next.to.y-next.from.y)/(next.kind==='climb'?.065:.10));
      el!.dataset.action=next.kind;
      el!.dataset.direction=next.to.x<next.from.x?'left':'right';
      frame=requestAnimationFrame(step);
    }
    function step(now:number) {
      if(!motion)return;
      const t=Math.min(1,(now-started)/duration), next=at(motion,t), {w,h}=size();
      if(!clear(next,world.blocks,w,h,world.width,world.height,world.ceiling)){measure();return;}
      point=next;draw();
      if(t<1)frame=requestAnimationFrame(step);
      else {
        visited.set(point.surface,(visited.get(point.surface)||0)+1);turns++;
        motion=null;el!.dataset.action=turns%3===0?'sit':'rest';
        wake=setTimeout(choose,turns%3===0?2500:1000);
      }
    }
    function changed() {
      stop();
      if(point){point={...point,y:point.y-(scrollY-previousScroll)};draw();}
      previousScroll=scrollY;
      // Re-measure after scrolling/layout settles; no stale collision paths.
      clearTimeout(refresh);refresh=setTimeout(measure,140);
    }
    measure();
    const main=document.querySelector('main');
    const resize=new ResizeObserver(changed); if(main)resize.observe(main);
    const mutation=new MutationObserver(changed);if(main)mutation.observe(main,{childList:true,subtree:true});
    const visibility=()=>{if(document.hidden){stop();el.style.visibility='hidden';}else measure();};
    window.addEventListener('scroll',changed,{passive:true});window.addEventListener('resize',changed);
    window.visualViewport?.addEventListener('resize',changed);
    document.addEventListener('visibilitychange',visibility);reduce.addEventListener('change',measure);
    document.addEventListener('click',changed);
    main?.addEventListener('transitionend',changed);main?.addEventListener('load',changed,true);
    return ()=>{stop();clearTimeout(refresh);resize.disconnect();mutation.disconnect();window.removeEventListener('scroll',changed);window.removeEventListener('resize',changed);window.visualViewport?.removeEventListener('resize',changed);document.removeEventListener('visibilitychange',visibility);reduce.removeEventListener('change',measure);document.removeEventListener('click',changed);main?.removeEventListener('transitionend',changed);main?.removeEventListener('load',changed,true);};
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
    <div ref={walker} className={styles.companion} data-mascot data-hidden={hidden} data-action="rest" data-direction="right">
      {!hidden && <div className={`${styles.character} ${wave ? styles.greeting : ""}`} aria-hidden="true">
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
      </div>}
    </div>
    <div className={styles.controls}>
      {!hidden && <button type="button" className={styles.toggle} onClick={greet} aria-label="Say hello to the mascot">Wave</button>}
      <button type="button" className={styles.toggle} onClick={toggle} aria-label={hidden ? "Show mascot" : "Hide mascot"}>{hidden ? "Show companion" : "Hide companion"}</button>
    </div></div>, document.body
  );
}
