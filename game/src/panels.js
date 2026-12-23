// Dense race panels: lap counter, position, speed, held item, 12-kart
// standings ledger, redrawn-route minimap with flipped segments in red,
// and the big 3-choice decision card that appears when the track rewires.
import { rr } from './sprites.js';
import { minimapRoute } from './track.js';
export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(12,14,26,.95)'; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.75)'; ctx.lineWidth = 2; ctx.stroke();
  if (title) { ctx.fillStyle = '#ffd166'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'left';
    ctx.fillText(title, x + 14, y + 24); }
}
export function drawHud(ctx, W, state) {
  const { player, config, raceTime, lap, position, fieldSize } = state;
  panel(ctx, 14, 12, 470, 86);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
  ctx.font = '900 30px system-ui';
  ctx.fillText(`LAP ${lap}/${config.track.laps}`, 30, 52);
  ctx.fillStyle = '#ffd166'; ctx.fillText(`POS ${position}/${fieldSize}`, 215, 52);
  ctx.fillStyle = '#7bf1ff'; ctx.font = '900 24px system-ui';
  ctx.fillText(`${Math.round(player.speed / 118)} km/h`, 372, 52);
  ctx.fillStyle = '#cdd3e0'; ctx.font = '700 16px system-ui';
  ctx.fillText(`${config.track.name} · ${config.weather.name} · ${fmtTime(raceTime)}`, 30, 80);
  // held item slot
  panel(ctx, W - 196, 124, 182, 104, 'ITEM  [E]');
  if (player.item) { ctx.fillStyle = '#fff'; ctx.font = '900 18px system-ui'; ctx.textAlign = 'left';
    wrap(ctx, player.item.name, W - 182, 176, 156, 20);
    ctx.fillStyle = '#7bf1ff'; ctx.font = '800 14px system-ui';
    ctx.fillText(player.item.kind.toUpperCase(), W - 182, 218); }
  else { ctx.fillStyle = '#8b93a7'; ctx.font = '800 17px system-ui';
    ctx.fillText('drive through ? boxes', W - 182, 184); }
  if (player.boost > 0) { ctx.fillStyle = '#ff9f1c';
    rr(ctx, W - 96, 198, 76, 25, 12); ctx.fill();
    ctx.fillStyle = '#14151d'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('BOOST!', W - 58, 216); ctx.textAlign = 'left'; }
  if (player.driftCharge > 0.15) { panel(ctx, W / 2 - 130, 640, 260, 34);
    ctx.fillStyle = player.driftCharge >= 1 ? '#ffd166' : '#7bf1ff';
    rr(ctx, W / 2 - 118, 650, 236 * Math.min(1, player.driftCharge), 14, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(player.driftCharge >= 1 ? 'DRIFT BOOST READY — RELEASE!' : 'DRIFT CHARGING…', W / 2, 640 + 0); }
}
export function drawStandings(ctx, state) {
  const rows = state.standings;
  panel(ctx, 14, 104, 272, 44 + rows.length * 27, 'STANDINGS · 12 KARTS');
  rows.forEach((r, i) => { const y = 104 + 52 + i * 27;
    if (r.isPlayer) { ctx.fillStyle = 'rgba(255,209,102,.22)'; rr(ctx, 22, y - 18, 256, 24, 6); ctx.fill(); }
    ctx.fillStyle = r.kart.color; ctx.beginPath(); ctx.arc(40, y - 5, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = r.isPlayer ? '900 15px system-ui' : '700 14px system-ui';
    ctx.textAlign = 'left'; ctx.fillText(`${i + 1}. ${r.kart.driver}`, 56, y);
    ctx.fillStyle = '#9fb3c8'; ctx.textAlign = 'right';
    ctx.fillText(r.gap, 276, y); });
}
export function drawMinimap(ctx, W, state) {
  const x = W - 196, y = 12, w = 182, h = 104;
  panel(ctx, x, y, w, h, 'ROUTE OLD ✕→NEW');
  const segs = state.track.segments, N = 72, pts = [], old = [];
  for (let i = 0; i < N; i++) { const seg = segs[Math.floor(i / N * segs.length)];
    const a = i / N * Math.PI * 2 - Math.PI / 2;
    const rad = 0.8 + Math.max(-0.32, Math.min(0.32, seg.curve * 0.075));
    const radOld = 0.8 + Math.max(-0.32, Math.min(0.32, (seg.flipped ? -seg.curve : seg.curve) * 0.075));
    pts.push({ x: x + w / 2 + Math.cos(a) * 70 * rad, y: y + 60 + Math.sin(a) * 23 * rad,
      flipped: seg.flipped });
    old.push({ x: x + w / 2 + Math.cos(a) * 70 * radOld, y: y + 60 + Math.sin(a) * 23 * radOld }); }
  ctx.lineCap = 'round'; ctx.setLineDash([4, 5]); ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(160,170,190,.85)'; ctx.beginPath();
  old.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth = 5.5;
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N];
    ctx.strokeStyle = a.flipped ? '#ff4757' : '#e8ecf4';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  const prog = (state.player.z % state.track.length) / state.track.length;
  const me = pts[Math.floor(prog * N) % N];
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(me.x, me.y, 6.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#14151d'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '800 12.5px system-ui'; ctx.textAlign = 'left';
  ctx.fillStyle = '#a0aabe'; ctx.fillText('- - OLD', x + 14, y + h - 8);
  ctx.fillStyle = '#ff6b81'; ctx.fillText('— FLIPPED', x + 82, y + h - 8);
}
export function drawDecisionCard(ctx, W, H, fault, flippedNames) {
  const w = 572, h = 198, x = W - w - 16, y = H - h - 36;
  ctx.fillStyle = 'rgba(10,12,24,.93)'; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ff6b81'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
  fitFont(ctx, `⚠ TRACK REWIRED — ${flippedNames}`, 16, w - 32); ctx.fillText(`⚠ TRACK REWIRED — ${flippedNames}`, x + w / 2, y + 30);
  ctx.fillStyle = '#fff'; ctx.font = '900 30px system-ui';
  fitFont(ctx, fault.title, 30, w - 40); ctx.fillText(fault.title, x + w / 2, y + 68);
  fault.choices.forEach((c, i) => { const cw = (w - 48) / 3, cx = x + 16 + i * (cw + 8), cy = y + 84;
    const cols = ['#c1121f', '#1d6a8a', '#2a9d5f'];
    ctx.fillStyle = cols[i]; rr(ctx, cx, cy, cw, 90, 14); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + 30, cy + 32, 20, 0, 7); ctx.fill();
    ctx.fillStyle = cols[i]; ctx.font = '900 24px system-ui'; ctx.fillText(String(7 + i), cx + 30, cy + 41);
    ctx.fillStyle = '#fff'; ctx.font = '900 18px system-ui'; ctx.textAlign = 'left';
    wrap(ctx, c.label, cx + 58, cy + 26, cw - 66, 20);
    ctx.fillStyle = '#ffe9a8'; ctx.font = '800 17px system-ui';
    wrap(ctx, c.effect, cx + 16, cy + 74, cw - 30, 20);
    ctx.textAlign = 'center'; });
  ctx.fillStyle = '#cdd3e0'; ctx.font = '700 15px system-ui';
  ctx.fillText('press 7 / 8 / 9 or click — your line changes time, tyres and items', x + w / 2, y + h - 8);
  return fault.choices.map((c, i) => ({ x: x + 16 + i * ((w - 48) / 3 + 8), y: y + 84, w: (w - 48) / 3, h: 90 }));
}
export function drawBanner(ctx, W, text, sub, color = '#ffd166') {
  ctx.fillStyle = 'rgba(10,12,24,.9)'; rr(ctx, W / 2 - 318, 104, 636, 78, 16); ctx.fill();
  ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  fitFont(ctx, text, 33, 604); ctx.fillText(text, W / 2, 144);
  ctx.fillStyle = color; fitFont(ctx, sub, 19, 604, 800); ctx.fillText(sub, W / 2, 172);
}
export function fitFont(ctx, text, size, maxW, weight = 900) {
  let s = size; ctx.font = `${weight} ${s}px system-ui`;
  while (ctx.measureText(text).width > maxW && s > 9) { s -= 0.5; ctx.font = `${weight} ${s}px system-ui`; }
  return s; }
export function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) { const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lh; }
    else line = test; }
  if (line) ctx.fillText(line, x, yy); return yy; }
export function fmtTime(s) { const m = Math.floor(s / 60), ss = (s % 60).toFixed(1);
  return `${m}:${ss.padStart(4, '0')}`; }
