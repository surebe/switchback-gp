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
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(s * w * 0.46 - w * 0.1, h * 0.14, w * 0.2, h * 0.05);
    ctx.fillStyle = kart.accent; ctx.beginPath(); ctx.arc(s * w * 0.46, h * 0.29, w * 0.055, 0, 7); ctx.fill();
    ctx.fillStyle = '#14151d'; ctx.beginPath(); ctx.arc(s * w * 0.46, h * 0.29, w * 0.024, 0, 7); ctx.fill();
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
  ctx.fillStyle = kart.accent;  // wing endplates + side pods + nose stripe
  ctx.fillRect(-w * 0.5, -h * 0.58, w * 0.07, h * 0.24); ctx.fillRect(w * 0.43, -h * 0.58, w * 0.07, h * 0.24);
  for (const s of [-1, 1]) { rr(ctx, s * w * 0.34 - w * 0.09, -h * 0.05, w * 0.18, h * 0.34, w * 0.05); ctx.fill();
    ctx.fillStyle = '#2b2e3a'; ctx.beginPath(); ctx.arc(s * w * 0.2, h * 0.42, w * 0.045, 0, 7); ctx.fill();  // exhausts
    ctx.fillStyle = '#c8ccd6'; ctx.beginPath(); ctx.arc(s * w * 0.2, h * 0.42, w * 0.022, 0, 7); ctx.fill();
    ctx.fillStyle = kart.accent; }
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-w * 0.035, -h * 0.3, w * 0.07, h * 0.3);
  ctx.fillStyle = '#fff'; rr(ctx, -w * 0.16, h * 0.02, w * 0.32, h * 0.3, w * 0.03); ctx.fill();  // number plate
  ctx.fillStyle = '#14151d'; ctx.font = `900 ${Math.max(9, w * 0.2)}px system-ui`; ctx.textAlign = 'center';
  ctx.fillText(String(opts.number ?? ((kart.id % 48) + 1)), 0, h * 0.26);
  ctx.fillStyle = shade(kart.color, 25);                                      // driver suit + arms
  ctx.beginPath(); ctx.ellipse(0, -h * 0.24, w * 0.2, h * 0.24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#1c1e28'; rr(ctx, -w * 0.17, -h * 0.44, w * 0.34, h * 0.3, w * 0.06); ctx.fill();  // seat
  ctx.strokeStyle = shade(kart.color, 25); ctx.lineWidth = w * 0.09; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * w * 0.16, -h * 0.26);
    ctx.lineTo(s * w * 0.3, -h * 0.02); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * w * 0.3, -h * 0.02, w * 0.045, 0, 7); ctx.fill(); }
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
  else if (kind === 'board') { const words = ['SWITCHBACK GP','FLIP! ⇄','6,912 RACES','REWIRE!','⇄ ⇄ ⇄'];
    const cols = ['#c1121f','#1d6a8a','#5a189a','#0b6e4f','#b45309']; const k = Math.floor(seed * 5) % 5;
    ctx.fillStyle = '#22242e'; ctx.fillRect(-w * 0.72, -w * 0.85, w * 0.09, w * 0.85);
    ctx.fillRect(w * 0.63, -w * 0.85, w * 0.09, w * 0.85);
    ctx.fillStyle = cols[k]; rr(ctx, -w * 0.95, -w * 1.55, w * 1.9, w * 0.78, w * 0.07); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, w * 0.045); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    let fs = w * 0.34; ctx.font = `900 ${fs}px system-ui`;
    while (ctx.measureText(words[k]).width > w * 1.74 && fs > 8) { fs -= 1; ctx.font = `900 ${fs}px system-ui`; }
    ctx.fillText(words[k], 0, -w * 1.02); }
  else if (kind === 'flag') { ctx.fillStyle = '#22242e'; ctx.fillRect(-w * 0.03, -w * 1.7, w * 0.06, w * 1.7);
    const cols = ['#e63946','#ffd166','#06d6a0','#4361ee','#f15bb5'];
    for (let i = 0; i < 5; i++) { ctx.fillStyle = cols[(i + Math.floor(seed * 5)) % 5];
      ctx.beginPath(); const fx = i * w * 0.24, fy = -w * 1.7 + Math.sin(i * 1.2 + seed * 6) * w * 0.05;
      ctx.moveTo(fx, fy); ctx.lineTo(fx + w * 0.24, fy + w * 0.04); ctx.lineTo(fx + w * 0.12, fy + w * 0.3); ctx.fill(); } }
  else { ctx.fillStyle = '#2b2e3a'; rr(ctx, -w * 0.9, -w * 1.15, w * 1.8, w * 1.15, w * 0.06); ctx.fill();
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(-w, -w * 1.15); ctx.lineTo(0, -w * 1.55);
    ctx.lineTo(w, -w * 1.15); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-w * 0.9, -w * 0.24, w * 1.8, w * 0.2);
    ctx.fillStyle = '#14151d'; ctx.font = `900 ${w * 0.16}px system-ui`; ctx.textAlign = 'center';
    ctx.fillText('SWITCHBACK GP', 0, -w * 0.09);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
      ctx.fillStyle = ['#ffd166','#7bf1ff','#ff8fa3','#b8f1cc'][(r * 12 + c + Math.floor(seed * 9)) % 4];
      ctx.beginPath(); ctx.arc(-w * 0.78 + c * w * 0.14, -w * 0.95 + r * w * 0.22, w * 0.045, 0, 7); ctx.fill(); } }
  ctx.restore();
}
export function drawGantry(ctx, x, y, w, text, sub, flip) {
  // Checkered arch over the road: truss posts, hanging flip arrows and a
  // small segment plate. The one big banner lives in the HUD — no duplicate.
  const h = w * 0.46;
  ctx.save(); ctx.translate(x, y);
  for (const s of [-1, 1]) { ctx.strokeStyle = '#3a3e4d'; ctx.lineWidth = Math.max(5, w * 0.022);
    ctx.beginPath(); ctx.moveTo(s * w / 2, 0); ctx.lineTo(s * w / 2, -h); ctx.stroke();
    ctx.lineWidth = Math.max(3, w * 0.012);
    for (let i = 0; i < 5; i++) { ctx.beginPath();
      ctx.moveTo(s * w / 2 - s * w * 0.045, -h * i / 5); ctx.lineTo(s * w / 2 + s * w * 0.045, -h * (i + 1) / 5); ctx.stroke(); }
    for (let i = 0; i < 3; i++) { ctx.fillStyle = flip ? '#ff4757' : '#ffd166';
      ctx.beginPath(); ctx.arc(s * w / 2, -h * (0.25 + i * 0.22), Math.max(3, w * 0.014), 0, 7); ctx.fill(); } }
  const bh = Math.max(26, w * 0.085);
  for (let i = 0; i < 18; i++) for (let r = 0; r < 2; r++) {
    ctx.fillStyle = (i + r) % 2 ? '#f8f9fa' : '#14151d';
    ctx.fillRect(-w / 2 - 14 + i * (w + 28) / 18, -h + r * bh / 2, (w + 28) / 18, bh / 2); }
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.strokeRect(-w / 2 - 14, -h, w + 28, bh);
  ctx.fillStyle = flip ? '#c1121f' : '#1d3557';
  const pw = w * 0.52; rr(ctx, -pw / 2, -h + bh * 0.08, pw, bh * 0.84, 8); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = `900 ${Math.min(27, w * 0.04)}px system-ui`;
  ctx.fillText(flip ? '⇄ SEG 4 · HAIRPIN BETA ⇄' : 'SWITCHBACK GP', 0, -h + bh * 0.7);
  for (const s of [-1, 1]) {  // big hanging arrows: the road now runs the other way
    const ax = s * w * 0.27, ay = -h + bh + w * 0.02, aw = w * 0.06;
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#14151d'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ax - s * aw, ay); ctx.lineTo(ax + s * aw * 0.25, ay);
    ctx.lineTo(ax + s * aw * 0.25, ay - aw * 0.42); ctx.lineTo(ax + s * aw, ay + aw * 0.28);
    ctx.lineTo(ax + s * aw * 0.25, ay + aw * 0.98); ctx.lineTo(ax + s * aw * 0.25, ay + aw * 0.56);
    ctx.lineTo(ax - s * aw, ay + aw * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
