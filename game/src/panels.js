// Dense race panels: lap counter, position, speed, held item, 12-kart
// standings ledger, redrawn-route minimap with flipped segments in red,
// and the big 3-choice decision card that appears when the track rewires.
import { rr } from './sprites.js';
import { minimapRoute } from './track.js';
export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(12,14,26,.86)'; rr(ctx, x, y, w, h, 14); ctx.fill();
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
  panel(ctx, W - 196, 112, 182, 104, 'ITEM  [E]');
  if (player.item) { ctx.fillStyle = '#fff'; ctx.font = '900 18px system-ui'; ctx.textAlign = 'left';
    wrap(ctx, player.item.name, W - 182, 164, 156, 20);
    ctx.fillStyle = '#7bf1ff'; ctx.font = '800 14px system-ui';
    ctx.fillText(player.item.kind.toUpperCase(), W - 182, 208); }
  else { ctx.fillStyle = '#8b93a7'; ctx.font = '800 17px system-ui';
    ctx.fillText('drive through ? boxes', W - 182, 172); }
  if (player.boost > 0) { ctx.fillStyle = '#ff9f1c'; ctx.font = '900 22px system-ui';
    ctx.fillText('BOOST!', W - 182, 240); }
  if (player.driftCharge > 0.15) { panel(ctx, W / 2 - 130, 640, 260, 34);
    ctx.fillStyle = player.driftCharge >= 1 ? '#ffd166' : '#7bf1ff';
    rr(ctx, W / 2 - 118, 650, 236 * Math.min(1, player.driftCharge), 14, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(player.driftCharge >= 1 ? 'DRIFT BOOST READY — RELEASE!' : 'DRIFT CHARGING…', W / 2, 640 + 0); }
}
export function drawStandings(ctx, state) {
  const rows = state.standings;
  panel(ctx, 14, 112, 272, 30 + rows.length * 27, 'STANDINGS · 12 KARTS');
  rows.forEach((r, i) => { const y = 112 + 52 + i * 27;
    if (r.isPlayer) { ctx.fillStyle = 'rgba(255,209,102,.22)'; rr(ctx, 22, y - 18, 256, 24, 6); ctx.fill(); }
    ctx.fillStyle = r.kart.color; ctx.beginPath(); ctx.arc(40, y - 5, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = r.isPlayer ? '900 15px system-ui' : '700 14px system-ui';
    ctx.textAlign = 'left'; ctx.fillText(`${i + 1}. ${r.kart.driver}`, 56, y);
    ctx.fillStyle = '#9fb3c8'; ctx.textAlign = 'right';
    ctx.fillText(r.gap, 276, y); });
}
export function drawMinimap(ctx, W, state) {
  const x = W - 196, y = 12, w = 182, h = 92;
  panel(ctx, x, y, w, h, 'ROUTE — REDRAWN');
  const segs = state.track.segments, N = 72, pts = [];
  for (let i = 0; i < N; i++) { const seg = segs[Math.floor(i / N * segs.length)];
    const a = i / N * Math.PI * 2 - Math.PI / 2;
    const rad = 0.78 + Math.max(-0.3, Math.min(0.3, seg.curve * 0.07));
    pts.push({ x: x + w / 2 + Math.cos(a) * 72 * rad, y: y + 58 + Math.sin(a) * 24 * rad,
      flipped: seg.flipped }); }
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N];
    ctx.strokeStyle = a.flipped ? '#ff4757' : '#e8ecf4';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  const prog = (state.player.z % state.track.length) / state.track.length;
  const me = pts[Math.floor(prog * N) % N];
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(me.x, me.y, 6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#14151d'; ctx.lineWidth = 2; ctx.stroke();
}
export function drawDecisionCard(ctx, W, H, fault, flippedNames) {
  const w = 648, h = 196, x = W - w - 16, y = H - h - 40;
  ctx.fillStyle = 'rgba(10,12,24,.93)'; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ff6b81'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
  fitFont(ctx, `⚠ TRACK REWIRED — ${flippedNames}`, 16, w - 32); ctx.fillText(`⚠ TRACK REWIRED — ${flippedNames}`, x + w / 2, y + 30);
  ctx.fillStyle = '#fff'; ctx.font = '900 30px system-ui';
  fitFont(ctx, fault.title, 30, w - 40); ctx.fillText(fault.title, x + w / 2, y + 68);
  fault.choices.forEach((c, i) => { const cw = (w - 48) / 3, cx = x + 16 + i * (cw + 8), cy = y + 84;
    const cols = ['#c1121f', '#1d6a8a', '#2a9d5f'];
    ctx.fillStyle = cols[i]; rr(ctx, cx, cy, cw, 92, 14); ctx.fill();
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
  return fault.choices.map((c, i) => ({ x: x + 16 + i * ((w - 48) / 3 + 8), y: y + 84, w: (w - 48) / 3, h: 92 }));
}
export function drawBanner(ctx, W, text, sub, color = '#ffd166') {
  ctx.fillStyle = 'rgba(10,12,24,.88)'; rr(ctx, W / 2 - 330, 108, 660, 76, 16); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 31px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, 146);
  ctx.fillStyle = color; ctx.font = '800 19px system-ui'; ctx.fillText(sub, W / 2, 172);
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
