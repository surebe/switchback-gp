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
  ctx.fillStyle = 'rgba(16,18,34,.92)';
  for (let i = 0; i < 26; i++) { const bw = 34 + (i * 53) % 60, bh = 40 + (i * 71) % 110;
    const bx = ((i * 97 - player.x * 40) % (W + 120) + W + 120) % (W + 120) - 60;
    ctx.fillRect(bx, H * 0.56 - bh, bw, bh);
    ctx.fillStyle = 'rgba(255,214,120,.9)';
    for (let wy = 0; wy < bh - 14; wy += 16) for (let wx = 6; wx < bw - 8; wx += 14)
      if ((i + wy + wx) % 3) ctx.fillRect(bx + wx, H * 0.56 - bh + 8 + wy, 5, 7);
    ctx.fillStyle = 'rgba(16,18,34,.92)'; }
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
    const r1 = seg.p1.w / 7, r2 = seg.p2.w / 7;
    poly(ctx, seg.p1.x - seg.p1.w - r1, seg.p1.y, seg.p1.x - seg.p1.w, seg.p1.y,
      seg.p2.x - seg.p2.w, seg.p2.y, seg.p2.x - seg.p2.w - r2, seg.p2.y, c ? '#e63946' : '#f8f9fa');
    poly(ctx, seg.p1.x + seg.p1.w + r1, seg.p1.y, seg.p1.x + seg.p1.w, seg.p1.y,
      seg.p2.x + seg.p2.w, seg.p2.y, seg.p2.x + seg.p2.w + r2, seg.p2.y, c ? '#f8f9fa' : '#e63946');
    poly(ctx, seg.p1.x - seg.p1.w, seg.p1.y, seg.p1.x + seg.p1.w, seg.p1.y,
      seg.p2.x + seg.p2.w, seg.p2.y, seg.p2.x - seg.p2.w, seg.p2.y,
      seg.flipped ? (c ? '#4a2c4a' : '#553355') : (c ? config.track.road : shadeGround(config.track.road)));
    if (c) for (const lane of [-0.36, 0.36]) {
      const lw1 = seg.p1.w * 0.022, lw2 = seg.p2.w * 0.022;
      poly(ctx, seg.p1.x + seg.p1.w * lane - lw1, seg.p1.y, seg.p1.x + seg.p1.w * lane + lw1, seg.p1.y,
        seg.p2.x + seg.p2.w * lane + lw2, seg.p2.y, seg.p2.x + seg.p2.w * lane - lw2, seg.p2.y, 'rgba(255,240,180,.9)'); }
    if (seg.flipped && seg.index % 6 === 0) {  // flipped chevrons painted on road
      ctx.fillStyle = 'rgba(255,209,102,.95)'; ctx.textAlign = 'center';
      ctx.font = `900 ${Math.max(10, seg.p1.w * 0.16)}px system-ui`;
      ctx.fillText(seg.curve >= 0 ? '▶▶ FLIPPED' : '◀◀ FLIPPED', seg.p1.x, seg.p1.y - 2); }
    if (seg.index < 3) for (let i = 0; i < 8; i++) {  // start/finish checker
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
      const sw = seg.p1.w * 0.30;
      if (sw > 4) drawRoadside(ctx, sp.kind, sx, seg.p1.y, sw, sp.seed); }
    if (seg.itemBox) for (const off of [-0.45, 0, 0.45]) {
      const sx = seg.p1.x + seg.p1.scale * off * 2100 * W / 2;
      const sw = Math.max(8, seg.p1.w * 0.075);
      drawItemBox(ctx, sx, seg.p1.y - sw * 0.75, sw, time); }
    if (seg.gantry && seg.p1.w > 150)
      drawGantry(ctx, seg.p1.x, seg.p1.y, Math.min(760, seg.p1.w * 2.15),
        seg.flipped ? 'SEGMENT FLIPPED' : 'SWITCHBACK GP', seg.flipped ? 'route redrawn — check the minimap' : 'every lap, the track rewires itself', seg.flipped);
    for (const r of rivals) if (r.segIndex === seg.index) {
      const sx = seg.p1.x + seg.p1.scale * r.x * 2100 * W / 2;
      const sw = Math.min(118, Math.max(10, seg.p1.w * 0.165));
      drawKart(ctx, sx, seg.p1.y - sw * 0.3, sw, r.kart, { lean: r.lean, boost: r.boost > 0, spin: r.spinAngle || 0 });
      if (sw > 78) { ctx.fillStyle = 'rgba(10,12,22,.78)'; const label = `${r.pos} · ${r.kart.driver}`;
        ctx.font = '800 15px system-ui'; const tw = ctx.measureText(label).width + 16;
        rr(ctx, sx - tw / 2, seg.p1.y - sw * 0.3 - sw * 0.78, tw, 22, 11); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, sx, seg.p1.y - sw * 0.3 - sw * 0.78 + 16); } }
    ctx.restore();
  }
  // player kart, big in the foreground
  const bounce = Math.sin(time * 22) * (player.speed > 0 ? 2.2 : 0.6);
  const px = (state.fault ? 452 : W / 2) + player.steerVisual * 26, py = H - 132 + bounce;
  if (player.offroad && player.speed > 0) for (let i = 0; i < 14; i++) {
    ctx.fillStyle = 'rgba(190,160,110,.5)'; ctx.beginPath();
    ctx.arc(px + (Math.random() - 0.5) * 190, py + 52 + Math.random() * 26, 5 + Math.random() * 13, 0, 7); ctx.fill(); }
  drawKart(ctx, px, py, 152, player.kart, { lean: player.lean, boost: player.boost > 0,
    shield: player.shield, drift: player.drifting, spin: player.spinAngle || 0 });
  ctx.fillStyle = 'rgba(10,12,22,.82)'; rr(ctx, px - 92, py + 58, 184, 26, 13); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.font = '900 16px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`YOU · ${player.kart.driver}`, px, py + 62);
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
