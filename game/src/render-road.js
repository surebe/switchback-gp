// Perspective road renderer: projected segments with clear edges, rumble
// strips, lane paint, flipped-segment chevrons, roadside sprites, item
// boxes and rival karts sorted far-to-near over a sunset skyline.
import { SEG_LEN, segmentAt } from './track.js';
import { drawKart, drawItemBox, drawRoadside, drawGantry, rr } from './sprites.js';
const CAM_H = 1150, CAM_DEPTH = 0.84, PLAYER_Z = CAM_H * CAM_DEPTH;
export function renderRace(ctx, W, H, state) {
  const { track, config, player, rivals, time } = state;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, config.track.sky[0]); sky.addColorStop(0.55, config.track.sky[1]);
  sky.addColorStop(1, config.track.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const sunX = W * 0.72 - (player.x * 30), sunY = H * 0.3;
  const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  sg.addColorStop(0, 'rgba(255,246,200,1)'); sg.addColorStop(0.25, 'rgba(255,190,90,.85)');
  sg.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sunX, sunY, 190, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,220,.95)'; ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, 7); ctx.fill();
  // mountain + city skyline layers (parallax with steering)
  for (const [base, amp, col, par] of [[0.46, 90, 'rgba(38,28,72,.75)', 12], [0.52, 55, 'rgba(24,20,48,.9)', 26]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H * base);
    for (let x = 0; x <= W; x += 64) { const n = Math.sin((x + player.x * par * 8) * 0.011 + base * 40) * amp
      + Math.sin((x + player.x * par * 8) * 0.031) * amp * 0.35;
      ctx.lineTo(x, H * base - Math.abs(n)); }
    ctx.lineTo(W, H * 0.62); ctx.lineTo(0, H * 0.62); ctx.fill(); }
  // carousel ferris wheel + coaster silhouette + floodlight towers
  const fx = W * 0.8 - player.x * 18, fy = H * 0.465, fr = 84;
  ctx.strokeStyle = 'rgba(20,16,44,.92)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(fx - 52, H * 0.58); ctx.lineTo(fx, fy); ctx.lineTo(fx + 52, H * 0.58); ctx.stroke();
  ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(fx, fy, fr * 0.62, 0, 7); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + time * 0.05;
    const gx = fx + Math.cos(a) * fr, gy = fy + Math.sin(a) * fr;
    ctx.strokeStyle = 'rgba(20,16,44,.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(gx, gy); ctx.stroke();
    ctx.fillStyle = ['#ffd166','#ff8fa3','#7bf1ff','#b8f1cc'][i % 4];
    rr(ctx, gx - 11, gy - 2, 22, 17, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(gx, gy + 5, 3.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(fx, fy, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(24,20,48,.9)'; ctx.lineWidth = 5; ctx.beginPath();
  for (let x = 0; x <= W; x += 16) { const yy = H * 0.545 - Math.abs(Math.sin(x * 0.008 + 1.2)) * 74
      - Math.abs(Math.sin(x * 0.021)) * 26; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
  ctx.stroke(); ctx.lineWidth = 3;
  for (let x = 24; x < W; x += 72) { const yy = H * 0.545 - Math.abs(Math.sin(x * 0.008 + 1.2)) * 74
      - Math.abs(Math.sin(x * 0.021)) * 26;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, H * 0.585); ctx.stroke(); }
  for (const tx of [W * 0.16, W * 0.86]) { const px2 = tx - player.x * 24;
    ctx.fillStyle = 'rgba(16,18,34,.95)'; ctx.fillRect(px2 - 4, H * 0.3, 8, H * 0.28);
    rr(ctx, px2 - 34, H * 0.3 - 26, 68, 30, 6); ctx.fill();
    ctx.fillStyle = '#fff6c8';
    for (let r2 = 0; r2 < 2; r2++) for (let c2 = 0; c2 < 4; c2++) {
      ctx.beginPath(); ctx.arc(px2 - 24 + c2 * 16, H * 0.3 - 18 + r2 * 14, 5, 0, 7); ctx.fill(); } }
  // project segments
  const baseSeg = segmentAt(track, player.z);
  const basePct = (player.z % SEG_LEN) / SEG_LEN;
  const playerSeg = segmentAt(track, player.z + PLAYER_Z);
  const playerPct = ((player.z + PLAYER_Z) % SEG_LEN) / SEG_LEN;
  const playerY = playerSeg.y1 + (playerSeg.y2 - playerSeg.y1) * playerPct;
  let maxY = H, x = 0, dx = -(baseSeg.curve * basePct);
  const drawn = [];
  const DRAW = 90;
  for (let n = 0; n < DRAW; n++) {
    const seg = track.segments[(baseSeg.index + n) % track.segments.length];
    const looped = seg.index < baseSeg.index;
    const camZ = player.z - (looped ? track.length : 0);
    seg.p1 = project(player.x * 2100 - x, playerY + CAM_H, seg.z - camZ, W, H);
    seg.p2 = project(player.x * 2100 - x - dx, playerY + CAM_H, seg.z + SEG_LEN - camZ, W, H);
    seg.clip = maxY; x += dx; dx += seg.curve;
    if (seg.p1.z <= CAM_DEPTH || seg.p2.y >= seg.p1.y || seg.p2.y >= maxY) { seg.skip = true; continue; }
    seg.skip = false; drawn.push(seg); maxY = seg.p1.y;
  }
  for (let n = drawn.length - 1; n >= 0; n--) {
    const seg = drawn[n], c = seg.color;
    const grass = c ? config.track.ground : shadeGround(config.track.ground);
    poly(ctx, 0, seg.p2.y, W, seg.p2.y, W, seg.p1.y, 0, seg.p1.y, grass);
    const r1 = seg.p1.w / 5.2, r2 = seg.p2.w / 5.2;
    // trackside barrier walls, red/white blocks in perspective
    for (const s of [-1, 1]) { const bw1 = r1 * 0.62, bw2 = r2 * 0.62;
      const bh1 = Math.min(46, seg.p1.w * 0.055), bh2 = Math.min(46, seg.p2.w * 0.055);
      const ox1 = seg.p1.x + s * (seg.p1.w + r1), ox2 = seg.p2.x + s * (seg.p2.w + r2);
      poly(ctx, ox1, seg.p1.y, ox1 + s * bw1, seg.p1.y, ox2 + s * bw2, seg.p2.y, ox2, seg.p2.y,
        c ? '#d90429' : '#f8f9fa');
      poly(ctx, ox1, seg.p1.y - bh1, ox1 + s * bw1, seg.p1.y - bh1, ox2 + s * bw2, seg.p2.y - bh2, ox2, seg.p2.y - bh2,
        c ? '#f8f9fa' : '#d90429');
      poly(ctx, ox1, seg.p1.y - bh1, ox1, seg.p1.y, ox2, seg.p2.y, ox2, seg.p2.y - bh2,
        c ? '#8d0801' : '#ced4da'); }
    poly(ctx, seg.p1.x - seg.p1.w - r1, seg.p1.y, seg.p1.x - seg.p1.w, seg.p1.y,
      seg.p2.x - seg.p2.w, seg.p2.y, seg.p2.x - seg.p2.w - r2, seg.p2.y, c ? '#e63946' : '#f8f9fa');
    poly(ctx, seg.p1.x + seg.p1.w + r1, seg.p1.y, seg.p1.x + seg.p1.w, seg.p1.y,
      seg.p2.x + seg.p2.w, seg.p2.y, seg.p2.x + seg.p2.w + r2, seg.p2.y, c ? '#f8f9fa' : '#e63946');
    poly(ctx, seg.p1.x - seg.p1.w, seg.p1.y, seg.p1.x + seg.p1.w, seg.p1.y,
      seg.p2.x + seg.p2.w, seg.p2.y, seg.p2.x - seg.p2.w, seg.p2.y,
      seg.flipped ? (c ? '#7b2d8b' : '#9333a6') : (c ? config.track.road : shadeGround(config.track.road)));
    for (const lane of [-0.52, 0.52]) {  // tyre marks
      const lw1 = seg.p1.w * 0.075, lw2 = seg.p2.w * 0.075;
      poly(ctx, seg.p1.x + seg.p1.w * lane - lw1, seg.p1.y, seg.p1.x + seg.p1.w * lane + lw1, seg.p1.y,
        seg.p2.x + seg.p2.w * lane + lw2, seg.p2.y, seg.p2.x + seg.p2.w * lane - lw2, seg.p2.y, 'rgba(10,10,16,.30)'); }
    if (c) { const lw1 = seg.p1.w * 0.02, lw2 = seg.p2.w * 0.02;  // centre dashes
      poly(ctx, seg.p1.x - lw1, seg.p1.y, seg.p1.x + lw1, seg.p1.y,
        seg.p2.x + lw2, seg.p2.y, seg.p2.x - lw2, seg.p2.y, 'rgba(255,255,255,.92)'); }
    if (c) for (const lane of [-0.36, 0.36]) {
      const lw1 = seg.p1.w * 0.022, lw2 = seg.p2.w * 0.022;
      poly(ctx, seg.p1.x + seg.p1.w * lane - lw1, seg.p1.y, seg.p1.x + seg.p1.w * lane + lw1, seg.p1.y,
        seg.p2.x + seg.p2.w * lane + lw2, seg.p2.y, seg.p2.x + seg.p2.w * lane - lw2, seg.p2.y, 'rgba(255,240,180,.9)'); }
    if (seg.flipped && seg.index % 3 === 0 && seg.p1.w > 48) {
      // giant painted chevrons: this stretch now runs the other way
      const dir = seg.curve >= 0 ? 1 : -1, cw = seg.p1.w * 0.38, ch = Math.max(11, (seg.p1.y - seg.p2.y) * 1.7);
      ctx.fillStyle = 'rgba(255,209,102,.96)';
      for (const off of [-0.42, 0, 0.42]) { const cx = seg.p1.x + seg.p1.w * off, cy = seg.p1.y - 3;
        ctx.beginPath(); ctx.moveTo(cx - dir * cw * 0.5, cy);
        ctx.lineTo(cx + dir * cw * 0.5, cy - ch * 0.5); ctx.lineTo(cx - dir * cw * 0.5, cy - ch);
        ctx.lineTo(cx - dir * cw * 0.12, cy - ch * 0.5); ctx.closePath(); ctx.fill(); } }
    if (seg.index < 3 || seg.checker) for (let i = 0; i < 8; i++) {  // start/finish checker
      ctx.fillStyle = (i + seg.index) % 2 ? '#14151d' : '#fff';
      const x1 = seg.p1.x - seg.p1.w + i * seg.p1.w / 4, x2 = seg.p2.x - seg.p2.w + i * seg.p2.w / 4;
      poly(ctx, x1, seg.p1.y, x1 + seg.p1.w / 4, seg.p1.y, x2 + seg.p2.w / 4, seg.p2.y, x2, seg.p2.y, ctx.fillStyle); }
  }
  // sprites, item boxes, rivals far-to-near
  for (let n = drawn.length - 1; n >= 0; n--) {
    const seg = drawn[n]; if (seg.p1.scale <= 0) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, seg.clip); ctx.clip();
    for (const sp of seg.sprites) {
      const sx = seg.p1.x + seg.p1.scale * sp.offset * 2100 * W / 2;
      const sw = Math.min(sp.kind === 'stand' ? 250 : sp.kind === 'sign' ? 150 : 205, seg.p1.w * (sp.kind === 'stand' ? 0.4 : 0.34));
      if (sw > 4 && sx > -sw * 1.2 && sx < W + sw * 1.2) drawRoadside(ctx, sp.kind, sx, seg.p1.y, sw, sp.seed); }
    if (seg.itemBox) for (const off of [-0.45, 0, 0.45]) {
      const sx = seg.p1.x + seg.p1.scale * off * 2100 * W / 2;
      const sw = Math.max(9, seg.p1.w * 0.105);
      drawItemBox(ctx, sx, seg.p1.y - sw * 0.75, sw, time); }
    if (seg.gantry && seg.p1.w > 120)
      drawGantry(ctx, seg.p1.x, seg.p1.y, Math.min(580, seg.p1.w * 2.3), '', '', seg.flipped);
    for (const r of rivals) if (r.segIndex === seg.index) {
      const sx = seg.p1.x + seg.p1.scale * r.x * 2100 * W / 2;
      const sw = Math.min(140, Math.max(10, seg.p1.w * 0.2));
      drawKart(ctx, sx, seg.p1.y - sw * 0.3, sw, r.kart,
        { lean: r.lean, boost: r.boost > 0, spin: r.spinAngle || 0, number: r.pos });
      if (sw > 72) { const label = `${r.pos} · ${r.kart.driver}`;
        ctx.font = '800 15px system-ui'; const tw = ctx.measureText(label).width + 18;
        const leftKart = sx < 310;
        const lx = leftKart ? Math.max(tw / 2 + 8, sx)
          : Math.max(302 + tw / 2, Math.min(W - 24 - tw / 2, sx));
        const ly = leftKart ? seg.p1.y + sw * 0.18
          : seg.p1.y - sw * 0.3 - sw * 0.84 - (r.pos % 2 ? 0 : 27);
        ctx.fillStyle = 'rgba(10,12,22,.85)'; rr(ctx, lx - tw / 2, ly, tw, 23, 11); ctx.fill();
        ctx.strokeStyle = r.kart.color; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, lx, ly + 16); } }
    ctx.restore();
  }
  // player kart, big in the foreground
  const bounce = Math.sin(time * 22) * (player.speed > 0 ? 2.2 : 0.6);
  const px = (state.fault ? 402 : W / 2) + player.steerVisual * 26, py = H - 150 + bounce;
  if (player.offroad && player.speed > 0) for (let i = 0; i < 14; i++) {
    ctx.fillStyle = 'rgba(190,160,110,.5)'; ctx.beginPath();
    ctx.arc(px + (Math.random() - 0.5) * 190, py + 52 + Math.random() * 26, 5 + Math.random() * 13, 0, 7); ctx.fill(); }
  drawKart(ctx, px, py, 188, player.kart, { lean: player.lean, boost: player.boost > 0,
    shield: player.shield, drift: player.drifting, spin: player.spinAngle || 0, number: state.position });
  ctx.font = '900 16px system-ui'; const youLabel = `YOU · P${state.position} · ${player.kart.driver}`;
  const yw = ctx.measureText(youLabel).width + 26;
  ctx.fillStyle = 'rgba(10,12,22,.88)'; rr(ctx, px - yw / 2, py + 70, yw, 27, 13); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.textAlign = 'center';
  ctx.fillText(youLabel, px, py + 89);
  if (config.weather.id >= 3) { ctx.strokeStyle = 'rgba(180,220,255,.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 90; i++) { const rx = (i * 149 + time * 620) % W, ry = (i * 211 + time * 900) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 20); ctx.stroke(); } }
}
function project(camX, camY, camZ, W, H) {
  const scale = CAM_DEPTH / Math.max(1, camZ);
  return { z: camZ, scale, x: W / 2 + scale * (-camX) * W / 2,
    y: H / 2 - scale * (-camY) * H / 2, w: scale * 2100 * W / 2 };
}
function poly(ctx, x1, y1, x2, y2, x3, y3, x4, y4, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3); ctx.lineTo(x4, y4); ctx.closePath(); ctx.fill(); }
function shadeGround(hex) { const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, Math.round(v * 0.86)));
  return `rgb(${c(n >> 16)},${c(n >> 8 & 255)},${c(n & 255)})`; }
