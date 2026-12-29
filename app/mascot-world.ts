/** Small viewport navigation graph. All geometry is measured from the rendered page. */
export type Point = { x: number; y: number; surface: string };
export type Box = { left: number; right: number; top: number; bottom: number };
export type Move = { from: Point; to: Point; kind: 'walk' | 'jump' | 'climb'; lift: number };
export function at(move: Move, t: number): Point {
  return { x: move.from.x + (move.to.x - move.from.x) * t,
    y: move.from.y + (move.to.y - move.from.y) * t - Math.sin(Math.PI * t) * move.lift, surface: move.to.surface };
}
export function clear(p: Point, blocks: Box[], w: number, h: number, width: number, height: number, ceiling: number) {
  if (p.x < 4 || p.x + w > width - 4 || p.y - h < ceiling || p.y > height - 8) return false;
  return !blocks.some(b => p.x + w - 3 > b.left && p.x + 3 < b.right && p.y - 3 > b.top && p.y - h + 3 < b.bottom);
}
export function route(a: Point, b: Point, blocks: Box[], w: number, h: number, width: number, height: number, ceiling: number): Move | null {
  const dx = Math.abs(a.x-b.x), dy = Math.abs(a.y-b.y);
  if (dx + dy < 8 || dx > 470 || dy > 260) return null;
  const choices: Move[] = [];
  if (dy < 3) choices.push({from:a,to:b,kind:'walk',lift:0});
  if (dx < 3 && a.surface.split(':')[0] === b.surface.split(':')[0]) choices.push({from:a,to:b,kind:'climb',lift:0});
  for (const lift of [45,90,145]) choices.push({from:a,to:b,kind:'jump',lift});
  return choices.find(m => Array.from({length:49},(_,i)=>at(m,i/48)).every(p=>clear(p,blocks,w,h,width,height,ceiling))) || null;
}
export function survey(w: number, h: number) {
  const width = document.documentElement.clientWidth, height = innerHeight;
  const ceiling = Math.max(8, (document.querySelector('header')?.getBoundingClientRect().bottom || 0) + 8);
  const blocks: Box[] = [], surfaces: { box: Box; id: string }[] = [];
  const elements = document.querySelectorAll<HTMLElement>('main h1,main h2,main h3,main p,main small,main strong,main a,main button,main img,main .hero > svg,main .card,main .hobby,main .badge');
  elements.forEach((el,i)=>{
    const r=el.getBoundingClientRect(), css=getComputedStyle(el);
    if(r.width<5||r.height<5||r.bottom<ceiling||r.top>height||css.visibility==='hidden'||css.display==='none'||el.closest('[hidden]'))return;
    const box={left:r.left,right:r.right,top:r.top,bottom:r.bottom};
    blocks.push(box);
    if(r.width>w+12)surfaces.push({box,id:String(i)});
  });
  const points: Point[]=[];
  const add=(p:Point)=>{ if(clear(p,blocks,w,h,width,height,ceiling)&&!points.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<12))points.push(p); };
  surfaces.forEach(({box:b,id})=>{
    // Tops are platforms; the outside edges offer vertical climbing routes.
    for(const x of [b.left+5,(b.left+b.right-w)/2,b.right-w-5])add({x,y:b.top,surface:id+':top'});
    for(const x of [b.left-w-3,b.right+3]){
      add({x,y:b.top,surface:id+':edge'});
      add({x,y:Math.min(b.bottom,b.top+135),surface:id+':edge'});
    }
  });
  return {width,height,ceiling,blocks,points:points.slice(0,110)};
}
