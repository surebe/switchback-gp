// Track building and the signature mechanic: every lap, three segments of
// the carousel circuit flip — curve and hill reverse, the route is redrawn,
// and the field re-grids under the gantry while the driver picks a line.
import { SEGMENTS, mulberry } from './data.js';
export const SEG_LEN = 200, RUMBLE = 3;
export function buildTrack(track, weather) {
  const rnd = mulberry(track.seed + weather.id * 7919);
  const segs = []; let y = 0;
  const push = (curve, dy, layout) => { const n = segs.length;
    segs.push({ index: n, curve, y1: y, y2: y + dy, layout, flipped: false,
      color: Math.floor(n / RUMBLE) % 2, sprites: [], karts: [], itemBox: false }); y += dy; };
  const road = (enter, hold, leave, curve, hill, layout) => {
    const yStart = y, total = enter + hold + leave;
    for (let i = 0; i < enter; i++) push(curve * (i / enter), hill * (i / total) / 3, layout);
    for (let i = 0; i < hold; i++) push(curve, hill / 3 / Math.max(1, hold) * 3, layout);
    for (let i = 0; i < leave; i++) push(curve * (1 - i / leave), hill * ((total - i) / total) / 3, layout);
    return yStart; };
  road(25, 25, 25, 0, 0, SEGMENTS[0]);                       // start straight + grid
  for (let s = 1; s < 14; s++) {
    const layout = SEGMENTS[Math.floor(rnd() * 40)];
    road(18 + Math.floor(rnd() * 14), 18 + Math.floor(rnd() * 20), 18 + Math.floor(rnd() * 14),
      layout.curve * (0.7 + rnd() * 0.8), layout.hill * 14, layout);
    if (s % 3 === 0) road(14, 14, 14, 0, -y / 3, SEGMENTS[s % 40]); // settle hills
  }
  // close the loop back to start height
  const tail = 40; for (let i = 0; i < tail; i++) push(0, -y / tail, SEGMENTS[2]);
  segs.forEach((s, i) => { s.z = i * SEG_LEN;
    if (i % 47 === 20) s.itemBox = true;                       // item pickup rows
    const kinds = ['tree','banner','lamp','board','flag','sign','tree','banner'];
    if (i % 4 === 1) s.sprites.push({ kind: kinds[Math.floor(rnd() * kinds.length)],
      offset: -(1.5 + rnd() * 0.85), seed: rnd() });
    if (i % 4 === 3) s.sprites.push({ kind: kinds[Math.floor(rnd() * kinds.length)],
      offset: 1.5 + rnd() * 0.85, seed: rnd() });
    if (i < 76 && i % 16 === 8) s.sprites.push({ kind: 'stand', offset: -2.15, seed: rnd() });
    if (i < 76 && i % 16 === 14) s.sprites.push({ kind: 'stand', offset: 2.15, seed: rnd() });
    if (i % 24 === 18) s.sprites.push({ kind: 'board', offset: i % 48 === 18 ? -1.9 : 1.9, seed: rnd() });
    if (i % 61 === 30) s.gantry = true; });
  return { segments: segs, length: segs.length * SEG_LEN };
}
export function flipSegments(track, lap, rnd) {
  // Three flippable segments reverse: curve and hill negate, route redraws.
  const flippable = track.segments.filter(s => s.layout.flippable && s.index > 80);
  const flipped = [];
  for (let k = 0; k < 3; k++) {
    const centre = flippable[Math.floor(rnd() * flippable.length)];
    for (let i = -14; i <= 14; i++) { const s = track.segments[(centre.index + i + track.segments.length) % track.segments.length];
      s.curve = -s.curve; const t = s.y1; s.y1 = s.y2; s.y2 = t; s.flipped = !s.flipped; }
    flipped.push({ segment: centre.index, layout: centre.layout.name, lap });
  }
  return flipped;
}
export function segmentAt(track, z) {
  const n = track.segments.length;
  return track.segments[((Math.floor(z / SEG_LEN) % n) + n) % n];
}
export function minimapRoute(track) {
  // Integrate heading from segment curves: the redrawn route after a flip.
  const pts = []; let x = 0, y = 0, heading = -Math.PI / 2;
  track.segments.forEach((s, i) => { if (i % 6) return;
    heading += s.curve * 0.016; x += Math.cos(heading) * 3.2; y += Math.sin(heading) * 3.2;
    pts.push({ x, y, flipped: s.flipped }); });
  return pts;
}
