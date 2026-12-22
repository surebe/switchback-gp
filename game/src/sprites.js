// Hand-drawn canvas sprites, one by one: karts distinct by colour with a
// driver, helmet stripe and number plate; item boxes that read before they
// are picked up; roadside trees, signs, lamps, banners and grandstands.
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function drawKart(ctx, x, y, w, kart, opts = {}) {
  const h = w * 0.62, lean = opts.lean || 0, spin = opts.spin || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean * 0.06 + spin);
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath();
  ctx.ellipse(0, h * 0.46, w * 0.52, h * 0.13, 0, 0, 7); ctx.fill();          // shadow
  if (opts.boost) for (const s of [-1, 1]) { const fl = w * (0.34 + Math.random() * 0.22);
    const g = ctx.createLinearGradient(s * w * 0.2, h * 0.3, s * w * 0.2, h * 0.3 + fl);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.4, '#ff9f1c'); g.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s * w * 0.2 - w * 0.07, h * 0.3);
    ctx.lineTo(s * w * 0.2 + w * 0.07, h * 0.3); ctx.lineTo(s * w * 0.2, h * 0.3 + fl); ctx.fill(); }
  for (const s of [-1, 1]) {                                                  // rear wheels
    ctx.fillStyle = '#15161c'; rr(ctx, s * w * 0.46 - w * 0.11, h * 0.08, w * 0.22, h * 0.42, w * 0.06); ctx.fill();
    ctx.fillStyle = kart.accent; ctx.beginPath(); ctx.arc(s * w * 0.46, h * 0.29, w * 0.055, 0, 7); ctx.fill();
    ctx.fillStyle = '#15161c'; rr(ctx, s * w * 0.4 - w * 0.08, -h * 0.34, w * 0.16, h * 0.3, w * 0.05); ctx.fill(); }
  const body = ctx.createLinearGradient(0, -h * 0.3, 0, h * 0.42);
  body.addColorStop(0, kart.color); body.addColorStop(1, shade(kart.color, -55));
  ctx.fillStyle = body;                                                       // chassis, rear 3/4
  ctx.beginPath(); ctx.moveTo(-w * 0.44, h * 0.34); ctx.lineTo(-w * 0.36, -h * 0.18);
  ctx.quadraticCurveTo(0, -h * 0.34, w * 0.36, -h * 0.18); ctx.lineTo(w * 0.44, h * 0.34);
  ctx.quadraticCurveTo(0, h * 0.48, -w * 0.44, h * 0.34); ctx.fill();
  ctx.fillStyle = kart.accent; rr(ctx, -w * 0.46, -h * 0.52, w * 0.92, h * 0.13, w * 0.04); ctx.fill(); // spoiler
  ctx.fillStyle = shade(kart.color, -30);
  ctx.fillRect(-w * 0.3, -h * 0.42, w * 0.08, h * 0.24); ctx.fillRect(w * 0.22, -h * 0.42, w * 0.08, h * 0.24);
  ctx.fillStyle = '#fff'; rr(ctx, -w * 0.16, h * 0.02, w * 0.32, h * 0.3, w * 0.03); ctx.fill();  // number plate
  ctx.fillStyle = '#14151d'; ctx.font = `900 ${Math.max(9, w * 0.2)}px system-ui`; ctx.textAlign = 'center';
  ctx.fillText(String((kart.id % 48) + 1), 0, h * 0.26);
  ctx.fillStyle = shade(kart.color, 25);                                      // driver suit + arms
  ctx.beginPath(); ctx.ellipse(0, -h * 0.24, w * 0.2, h * 0.24, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = shade(kart.color, 25); ctx.lineWidth = w * 0.09; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * w * 0.16, -h * 0.26);
    ctx.lineTo(s * w * 0.3, -h * 0.02); ctx.stroke(); }
  const helm = ctx.createRadialGradient(-w * 0.06, -h * 0.62, w * 0.04, 0, -h * 0.52, w * 0.24);
  helm.addColorStop(0, '#ffffff'); helm.addColorStop(0.35, kart.accent); helm.addColorStop(1, shade(kart.accent, -60));
  ctx.fillStyle = helm; ctx.beginPath(); ctx.arc(0, -h * 0.52, w * 0.21, 0, 7); ctx.fill();
  ctx.fillStyle = kart.color; ctx.fillRect(-w * 0.045, -h * 0.73, w * 0.09, h * 0.4);  // helmet stripe
  ctx.fillStyle = 'rgba(20,24,38,.85)'; rr(ctx, -w * 0.17, -h * 0.6, w * 0.34, h * 0.13, w * 0.05); ctx.fill(); // visor
  if (opts.shield) { ctx.strokeStyle = 'rgba(120,220,255,.9)'; ctx.lineWidth = Math.max(2, w * 0.03);
    ctx.beginPath(); ctx.ellipse(0, -h * 0.08, w * 0.58, h * 0.72, 0, 0, 7); ctx.stroke(); }
  if (opts.drift) for (const s of [-1, 1]) { ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(s * w * 0.5, h * 0.44, w * 0.16, h * 0.09, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
export function shade(hex, amt) { const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c(n >> 8 & 255)},${c(n & 255)})`; }
export function drawItemBox(ctx, x, y, w, t) {
  const bob = Math.sin(t * 3 + x) * w * 0.06;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(t * 2 + x) * 0.12);
  const g = ctx.createLinearGradient(-w / 2, -w / 2, w / 2, w / 2);
  g.addColorStop(0, '#7bf1ff'); g.addColorStop(0.5, '#4361ee'); g.addColorStop(1, '#9b5de5');
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, w * 0.72 - bob, w * 0.42, w * 0.12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = g; rr(ctx, -w / 2, -w / 2, w, w, w * 0.16); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, w * 0.07); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${w * 0.62}px system-ui`; ctx.textAlign = 'center';
  ctx.fillText('?', 0, w * 0.24); ctx.restore();
}
export function drawRoadside(ctx, kind, x, y, w, seed) {
  ctx.save(); ctx.translate(x, y);
  if (kind === 'tree') { ctx.fillStyle = '#5b3a29'; ctx.fillRect(-w * 0.05, -w * 0.5, w * 0.1, w * 0.5);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#1d6a4a','#2a9d6a','#35b57f'][i];
      ctx.beginPath(); ctx.arc((seed - 0.5) * w * 0.3, -w * (0.62 + i * 0.3), w * (0.42 - i * 0.09), 0, 7); ctx.fill(); } }
  else if (kind === 'sign') { ctx.fillStyle = '#333'; ctx.fillRect(-w * 0.03, -w * 0.8, w * 0.06, w * 0.8);
    ctx.fillStyle = '#ffd166'; rr(ctx, -w * 0.42, -w * 1.25, w * 0.84, w * 0.48, w * 0.08); ctx.fill();
    ctx.strokeStyle = '#14151d'; ctx.lineWidth = Math.max(2, w * 0.05); ctx.stroke();
    ctx.fillStyle = '#14151d'; ctx.font = `900 ${w * 0.34}px system-ui`; ctx.textAlign = 'center';
    ctx.fillText(seed < 0.5 ? '◀◀' : '▶▶', 0, -w * 0.9); }
  else if (kind === 'lamp') { ctx.fillStyle = '#22242e'; ctx.fillRect(-w * 0.03, -w * 1.5, w * 0.06, w * 1.5);
    ctx.fillRect(0, -w * 1.5, w * 0.4, w * 0.06);
    const g = ctx.createRadialGradient(w * 0.42, -w * 1.42, 2, w * 0.42, -w * 1.42, w * 0.5);
    g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w * 0.42, -w * 1.42, w * 0.5, 0, 7); ctx.fill(); }
  else if (kind === 'banner') { ctx.fillStyle = '#22242e'; ctx.fillRect(-w * 0.04, -w * 1.4, w * 0.08, w * 1.4);
    ctx.fillStyle = ['#e63946','#4361ee','#f4a261'][Math.floor(seed * 3) % 3];
    ctx.beginPath(); ctx.moveTo(0, -w * 1.4); ctx.quadraticCurveTo(w * 0.6, -w * 1.28, w * 1.05, -w * 1.38);
    ctx.lineTo(w * 1.05, -w * 0.95); ctx.quadraticCurveTo(w * 0.55, -w * 0.85, 0, -w * 0.98); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${w * 0.3}px system-ui`; ctx.textAlign = 'center';
    ctx.fillText('GP', w * 0.52, -w * 1.02); }
  else { ctx.fillStyle = '#2b2e3a'; rr(ctx, -w * 0.9, -w * 1.15, w * 1.8, w * 1.15, w * 0.06); ctx.fill();
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(-w, -w * 1.15); ctx.lineTo(0, -w * 1.55);
    ctx.lineTo(w, -w * 1.15); ctx.fill();
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
      ctx.fillStyle = ['#ffd166','#7bf1ff','#ff8fa3','#b8f1cc'][(r * 12 + c + Math.floor(seed * 9)) % 4];
      ctx.beginPath(); ctx.arc(-w * 0.78 + c * w * 0.14, -w * 0.95 + r * w * 0.22, w * 0.045, 0, 7); ctx.fill(); } }
  ctx.restore();
}
export function drawGantry(ctx, x, y, w, text, sub, flip) {
  const h = w * 0.42;
  ctx.save(); ctx.translate(x, y);
  for (const s of [-1, 1]) { const g = ctx.createLinearGradient(s * w / 2, 0, s * w / 2 + 14, 0);
    g.addColorStop(0, '#3a3e4d'); g.addColorStop(1, '#191b24'); ctx.fillStyle = g;
    ctx.fillRect(s * w / 2 - 9, -h, 18, h); }
  const g2 = ctx.createLinearGradient(0, -h, 0, -h + 74);
  g2.addColorStop(0, flip ? '#c1121f' : '#1d3557'); g2.addColorStop(1, flip ? '#780000' : '#0b1d33');
  ctx.fillStyle = g2; rr(ctx, -w / 2 - 16, -h, w + 32, 74, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = `900 ${Math.min(40, w * 0.052)}px system-ui`; ctx.fillText(text, 0, -h + 38);
  ctx.fillStyle = '#ffd166'; ctx.font = `800 ${Math.min(22, w * 0.03)}px system-ui`;
  ctx.fillText(sub, 0, -h + 64);
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#14151d';
    ctx.fillRect(-w / 2 - 16 + i * (w + 32) / 12, -h + 74, (w + 32) / 12, 12); }
  ctx.restore();
}
