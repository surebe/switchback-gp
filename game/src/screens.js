// Atlas (6,912 selectable configurations), ledger (36 items, 36 race-faults,
// 40 segment layouts, 123 named corners, 48 karts) and the finish debrief
// with win podium and loss table side by side.
import { TRACKS, LOADOUTS, WEATHERS, KARTS, ITEMS, SEGMENTS, CORNERS, FAULTS, CUPS, CONFIG_COUNT, mulberry } from './data.js';
import { panel, wrap, fmtTime, fitFont } from './panels.js';
import { drawKart, rr, shade } from './sprites.js';
function bg(ctx, W, H, track) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, track.sky[0]); g.addColorStop(0.6, track.sky[1]); g.addColorStop(1, '#141126');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 70; i++) { ctx.beginPath();
    ctx.arc((i * 173) % W, (i * 97) % (H * 0.5), i % 3 ? 1.4 : 2.4, 0, 7); ctx.fill(); }
}
function title(ctx, W, big, small) {
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 46px system-ui';
  ctx.fillText(big, W / 2, 58);
  ctx.fillStyle = '#ffd166'; ctx.font = '800 21px system-ui'; ctx.fillText(small, W / 2, 90);
}
export function drawAtlas(ctx, W, H, state) {
  const { config } = state; bg(ctx, W, H, config.track);
  title(ctx, W, 'RACE ATLAS — 6,912 CONFIGURATIONS',
    '24 tracks × 36 loadouts × 8 weathers · every choice reseeds segments, items, rivals and flips');
  // 24 track cards with mini route maps
  TRACKS.forEach((t, i) => { const cols = 8, cw = 146, ch = 118;
    const x = 18 + (i % cols) * (cw + 8), y = 112 + Math.floor(i / cols) * (ch + 8);
    const sel = t.id === config.track.id;
    ctx.fillStyle = sel ? 'rgba(255,209,102,.95)' : 'rgba(12,14,26,.85)';
    rr(ctx, x, y, cw, ch, 12); ctx.fill();
    ctx.strokeStyle = sel ? '#fff' : 'rgba(255,255,255,.35)'; ctx.lineWidth = sel ? 3.5 : 1.5; ctx.stroke();
    const rnd = mulberry(t.seed); const wob = Array.from({length: 16}, () => 0.6 + rnd() * 0.58);
    const shape = i % 6, pts = [];
    for (let s = 0; s < 32; s++) { const a = s / 32 * Math.PI * 2;
      const w2 = wob[Math.floor(s / 2) % 16];
      let px, py;
      if (shape === 0) { px = Math.cos(a) * 56 * w2; py = Math.sin(a) * 27 * w2; }              // blob loop
      else if (shape === 1) { px = Math.sin(a) * 58; py = Math.sin(a) * Math.cos(a) * 52; }      // figure eight
      else if (shape === 2) { const r2 = 0.72 + 0.34 * Math.cos(a * 3 + t.seed);
        px = Math.cos(a) * 54 * r2; py = Math.sin(a) * 30 * r2; }                               // trefoil
      else if (shape === 3) { px = Math.cos(a) * 58; py = Math.sin(a) * (15 + 13 * Math.cos(a)); } // kidney
      else if (shape === 4) { const r2 = 0.66 + 0.4 * Math.abs(Math.sin(a * 2 + 0.6));
        px = Math.cos(a) * 55 * r2; py = Math.sin(a) * 29 * r2; }                               // peanut
      else { px = Math.cos(a) * 50 * w2 + Math.sin(a * 2) * 12; py = Math.sin(a) * 28 * w2; }    // switchback
      pts.push([x + cw / 2 + px, y + 38 + py]); }
    ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (let s = 0; s < 32; s++) { const a2 = pts[s], b2 = pts[(s + 1) % 32];
      ctx.strokeStyle = (s >= 5 && s < 11) ? '#ff4757' : (sel ? '#c1121f' : '#7bf1ff');
      ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke(); }
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#14151d'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = sel ? '#14151d' : '#fff'; ctx.textAlign = 'center';
    fitFont(ctx, t.name, 14, cw - 12); ctx.fillText(t.name, x + cw / 2, y + 88);
    ctx.fillStyle = sel ? '#5a4300' : '#9fb3c8';
    fitFont(ctx, `${t.cup} · ${t.corners} corners`, 10.5, cw - 10, 700);
    ctx.fillText(`${t.cup} · ${t.corners} corners`, x + cw / 2, y + ch - 10); });
  // loadout + weather selectors
  const y = 112 + 3 * 126 + 4;
  panel(ctx, 18, y, 800, 142, 'LOADOUT — 36 KARTS (← →)');
  LOADOUTS.forEach((l, i) => { const x = 42 + (i % 18) * 43, yy = y + 50 + Math.floor(i / 18) * 40;
    if (l.id === config.loadout.id) { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, yy, 19, 0, 7); ctx.fill(); }
    drawKart(ctx, x, yy + 4, 34, { ...l, id: l.id }); });
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
  const loadLine = `${config.loadout.chassis} · ${config.loadout.driver} — SPD ${config.loadout.speed} ACC ${config.loadout.accel} GRIP ${config.loadout.grip} WGT ${config.loadout.weight}`;
  fitFont(ctx, loadLine, 19, 764); ctx.fillText(loadLine, 36, y + 130);
  panel(ctx, 834, y, 428, 142, 'WEATHER — 8 (↑ ↓)');
  WEATHERS.forEach((wth, i) => { const x = 850 + (i % 4) * 104, yy = y + 40 + Math.floor(i / 4) * 37;
    ctx.fillStyle = wth.id === config.weather.id ? '#ffd166' : 'rgba(255,255,255,.14)';
    rr(ctx, x, yy, 96, 32, 9); ctx.fill();
    ctx.fillStyle = wth.id === config.weather.id ? '#14151d' : '#fff';
    ctx.font = '800 12px system-ui'; ctx.textAlign = 'center';
    wrap(ctx, wth.name, x + 48, yy + 14, 90, 13); });
  ctx.fillStyle = '#cdd3e0'; ctx.textAlign = 'left';
  fitFont(ctx, `${config.weather.blurb} · grip −${config.weather.gripLoss}`, 15, 396, 700);
  ctx.fillText(`${config.weather.blurb} · grip −${config.weather.gripLoss}`, 850, y + 130);
  ctx.fillStyle = '#fff'; ctx.font = '900 20px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`ENTER race ${config.track.name} · A atlas · L ledger · arrows choose`, W / 2, H - 14);
}
export function drawLedger(ctx, W, H, state) {
  const { config } = state; bg(ctx, W, H, config.track);
  title(ctx, W, 'RACE LEDGER — EVERYTHING THAT CAN FLIP',
    '36 items · 36 race-fault cards · 40 segment layouts · 123 named corners · 48 karts · 12 cups');
  panel(ctx, 16, 108, 620, 300, 'ITEMS — 36 (pick up ? boxes, press E)');
  ITEMS.forEach((it, i) => { const x = 30 + (i % 3) * 204, y = 146 + Math.floor(i / 3) * 21.5;
    ctx.fillStyle = { boost:'#ff9f1c', shield:'#7bf1ff', trap:'#ff8fa3', hit:'#ff4757', flip:'#c77dff',
      grip:'#06d6a0', coins:'#ffd166', repair:'#b8f1cc', info:'#a0c4ff', pull:'#f15bb5' }[it.kind];
    ctx.beginPath(); ctx.arc(x + 7, y - 5, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 14px system-ui'; ctx.textAlign = 'left';
    ctx.fillText(it.name, x + 20, y); });
  panel(ctx, 652, 108, 612, 300, 'RACE-FAULTS — 36 DECISION CARDS (7 / 8 / 9)');
  FAULTS.slice(0, 8).forEach((f, i) => { const y = 148 + i * 31;
    ctx.fillStyle = '#ff6b81'; ctx.font = '900 15.5px system-ui'; ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${f.title}`, 668, y);
    ctx.fillStyle = '#cdd3e0';
    fitFont(ctx, f.choices.map(c => c.effect).join('  ·  '), 13.5, 556, 700);
    ctx.fillText(f.choices.map(c => c.effect).join('  ·  '), 690, y + 16); });
  ctx.fillStyle = '#9fb3c8'; ctx.font = '700 14px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('+ 28 more fault cards rotate in by track, weather and lap…', 668, 148 + 8 * 31 + 4);
  panel(ctx, 16, 420, 620, 232, 'SEGMENT LAYOUTS — 40 (red = flippable)');
  SEGMENTS.forEach((s, i) => { const x = 28 + (i % 4) * 154, y = 456 + Math.floor(i / 4) * 16;
    ctx.fillStyle = s.flippable ? '#ff8fa3' : '#8b93a7'; ctx.textAlign = 'left';
    fitFont(ctx, `${s.flippable ? '⇄' : '·'} ${s.name}`, 12, 146, 700);
    ctx.fillText(`${s.flippable ? '⇄' : '·'} ${s.name}`, x, y); });
  panel(ctx, 652, 420, 612, 232, 'NAMED CORNERS — 123 · KARTS — 48 · CUPS — 12');
  CORNERS.slice(0, 24).forEach((c, i) => { const x = 668 + (i % 3) * 202, y = 456 + Math.floor(i / 3) * 15.5;
    ctx.fillStyle = '#e8ecf4'; ctx.textAlign = 'left';
    fitFont(ctx, `${c.name} (${c.apex})`, 12, 194, 700);
    ctx.fillText(`${c.name} (${c.apex})`, x, y); });
  KARTS.slice(0, 24).forEach((k, i) => drawKart(ctx, 682 + i * 24.5, 592, 30, k));
  ctx.fillStyle = '#ffd166'; ctx.font = '800 13px system-ui'; ctx.textAlign = 'left';
  wrap(ctx, CUPS.join(' · '), 668, 614, 580, 15);
  ctx.fillStyle = '#fff'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('ENTER race · A atlas · L ledger — breadth you can select, not just read', W / 2, H - 24);
}
export function drawFinish(ctx, W, H, state) {
  const { config, result } = state; bg(ctx, W, H, config.track);
  const won = result.position === 1;
  // podium scene left
  ctx.fillStyle = 'rgba(255,214,120,.16)'; ctx.beginPath(); ctx.arc(330, 330, 250, 0, 7); ctx.fill();
  const steps = [[330, 470, 190, 120, '#ffd166', '1'], [150, 510, 160, 80, '#c0c8d4', '2'], [510, 530, 160, 60, '#e0a370', '3']];
  steps.forEach(([x, y, w, h, col, n]) => { ctx.fillStyle = col; rr(ctx, x - w / 2, y - h, w, h, 10); ctx.fill();
    ctx.fillStyle = '#14151d'; ctx.font = '900 54px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(n, x, y - 18); });
  const podium = result.podium;
  drawKart(ctx, 330, 344, 178, podium[0].kart, { boost: true, number: 1 });
  drawKart(ctx, 150, 424, 128, podium[1].kart, { number: 2 });
  drawKart(ctx, 510, 448, 120, podium[2].kart, { number: 3 });
  const namePill = (txt, cx, cy, size) => { fitFont(ctx, txt, size, 210);
    const tw = ctx.measureText(txt).width;
    ctx.fillStyle = 'rgba(10,12,24,.82)'; rr(ctx, cx - tw / 2 - 12, cy - size - 6, tw + 24, size + 14, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, cx, cy); };
  namePill(podium[0].kart.driver, 330, 252, 24);
  namePill(podium[1].kart.driver, 150, 344, 18);
  namePill(podium[2].kart.driver, 510, 376, 18);
  // trophy
  ctx.save(); ctx.translate(330, 128); ctx.scale(0.82, 0.82);
  const tg = ctx.createLinearGradient(-40, 0, 40, 0);
  tg.addColorStop(0, '#b8860b'); tg.addColorStop(0.5, '#ffe27a'); tg.addColorStop(1, '#b8860b');
  ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(-42, -46); ctx.lineTo(42, -46);
  ctx.quadraticCurveTo(40, 18, 0, 26); ctx.quadraticCurveTo(-40, 18, -42, -46); ctx.fill();
  ctx.strokeStyle = tg; ctx.lineWidth = 9;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 48, -26, 20, 0, 7); ctx.stroke(); }
  ctx.fillRect(-8, 26, 16, 22); ctx.fillRect(-30, 48, 60, 12); ctx.restore();
  for (let i = 0; i < 90; i++) { ctx.fillStyle = ['#ffd166','#7bf1ff','#ff8fa3','#06d6a0'][i % 4];
    ctx.save(); ctx.translate((i * 137) % 660, (i * 89) % 560); ctx.rotate(i);
    ctx.fillRect(-5, -2, 10, 4); ctx.restore(); }
  ctx.fillStyle = won ? '#ffd166' : '#fff'; ctx.font = '900 44px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(won ? 'YOU WIN THE CAROUSEL!' : `FINISHED ${ordinal(result.position)} OF 12`, 340, 648);
  ctx.fillStyle = '#cdd3e0'; ctx.font = '800 19px system-ui';
  ctx.fillText(`${config.track.name} · ${fmtTime(result.time)} · best lap ${fmtTime(result.bestLap)} · flips survived ${result.flips}`, 330, 680);
  // full classification + loss debrief right
  panel(ctx, 700, 96, 564, 452, 'FINAL CLASSIFICATION — 12 KARTS');
  result.standings.forEach((r, i) => { const y = 150 + i * 33;
    if (r.isPlayer) { ctx.fillStyle = 'rgba(255,209,102,.25)'; rr(ctx, 714, y - 22, 536, 30, 8); ctx.fill(); }
    ctx.fillStyle = r.kart.color; ctx.beginPath(); ctx.arc(738, y - 6, 10, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = r.isPlayer ? '900 19px system-ui' : '700 18px system-ui';
    ctx.textAlign = 'left'; ctx.fillText(`${i + 1}. ${r.kart.driver}`, 760, y);
    ctx.fillStyle = '#9fb3c8'; ctx.textAlign = 'right';
    ctx.fillText(i === 0 ? fmtTime(result.time) : `+${(i * 1.37 + (i % 3) * 0.41).toFixed(2)}s`, 1236, y); });
  panel(ctx, 700, 562, 564, 128, won ? 'WIN DEBRIEF' : 'LOSS DEBRIEF — WHAT FLIPPED YOU');
  ctx.fillStyle = '#e8ecf4'; ctx.font = '700 17px system-ui'; ctx.textAlign = 'left';
  wrap(ctx, result.debrief, 716, 612, 532, 23);
  ctx.fillStyle = '#fff'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('ENTER race again · A atlas (6,912 configs) · L ledger', W / 2, H - 14);
}
export function ordinal(n) { return n + (['th','st','nd','rd'][n % 10 > 3 || (n >= 11 && n <= 13) ? 0 : n % 10] || 'th'); }
