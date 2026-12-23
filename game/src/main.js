// SWITCHBACK GP — every lap, the track rewires itself behind you.
// Drive: arrows/WASD, SHIFT drift (release for boost), E use item,
// 7/8/9 pick a line when segments flip, A atlas, L ledger, ENTER race.
import { TRACKS, LOADOUTS, WEATHERS, KARTS, ITEMS, FAULTS, mulberry } from './data.js';
import { buildTrack, flipSegments, segmentAt, SEG_LEN } from './track.js';
import { renderRace } from './render-road.js';
import { drawHud, drawStandings, drawMinimap, drawDecisionCard, drawBanner } from './panels.js';
import { drawAtlas, drawLedger, drawFinish } from './screens.js';
import { ensureAudio, engineSound, sfx } from './audio.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const W = 1280, H = 720; canvas.width = W; canvas.height = H;
const params = new URLSearchParams(location.search);
const state = {
  screen: 'race', time: 0, raceTime: 0, lap: 1, lapStart: 0, bestLap: 0,
  config: { track: TRACKS[0], loadout: LOADOUTS[3], weather: WEATHERS[0] },
  track: null, rivals: [], standings: [], position: 12, fieldSize: 12,
  phase: 'countdown', countdown: 3.2, banner: null, bannerT: 0,
  fault: null, faultRects: [], flippedNames: '', flipsSurvived: 0, result: null,
  player: null, keys: {}, seed: 7,
};
function newPlayer() {
  const l = state.config.loadout;
  return { x: 0, z: 0, speed: 0, lean: 0, steerVisual: 0, offroad: false,
    kart: { ...l, id: l.id }, item: null, boost: 0, shield: false,
    drifting: false, driftCharge: 0, spinT: 0, spinAngle: 0, progress: 0, coins: 0 };
}
function setupRace(preset) {
  const { track, loadout, weather } = state.config;
  state.track = buildTrack(track, weather);
  state.rnd = mulberry(track.seed + loadout.id * 131 + weather.id * 17 + state.seed);
  state.player = newPlayer();
  const field = KARTS.filter(k => k.driver !== loadout.driver)
    .sort((a, b) => ((a.id * 31 + state.seed) % 97) - ((b.id * 31 + state.seed) % 97)).slice(0, 11);
  state.rivals = field.map((kart, i) => ({ kart, x: (i % 2 ? 0.45 : -0.45),
    z: (11 - i) * SEG_LEN * 2.2, speed: 0, baseSpeed: 7200 + kart.skill * 2250,
    progress: (11 - i) * SEG_LEN * 2.2, lean: 0, boost: 0, spinT: 0, spinAngle: 0,
    segIndex: 0, pos: i + 1, wobble: state.rnd() * 9 }));
  state.lap = 1; state.raceTime = 0; state.lapStart = 0; state.bestLap = 0;
  state.flipsSurvived = 0; state.fault = null; state.result = null;
  state.phase = 'countdown'; state.countdown = 3.2; state.screen = 'race';
  updateStandings();
  if (preset === 'race') presetRaceShot();
  if (preset === 'finish') presetFinish();
}
function presetRaceShot() {
  // Screenshot 1 moment: lap 2 re-grid under the gantry after the first flip —
  // grid of karts, item boxes ahead, lap counter, decision card open.
  const flipped = flipSegments(state.track, 2, state.rnd);
  state.flipsSurvived = 1; state.lap = 2; state.raceTime = 74.6; state.bestLap = 71.2;
  state.flippedNames = flipped.map(f => `SEG ${Math.floor(f.segment / 40) + 2} ${f.layout}`).join(' · ');
  state.fault = FAULTS[0]; state.phase = 'decision';
  state.player.z = SEG_LEN * 5; state.player.x = 0.05; state.player.speed = 9800;
  state.player.item = ITEMS[16]; state.player.boost = 0.6;
  const base = state.track.length + SEG_LEN * 5;
  state.player.progress = base + 1800;  // P3, gaps in whole tenths
  // Visual grid matches standings exactly: P1/P2 ahead under the gantry,
  // P4/P5 flanking just ahead, the rest of the field far up the flipped ramp.
  const slots = [[15.2, -0.12], [16.4, 0.02], [17.2, 0.55], [12.2, -0.58]];
  state.rivals.forEach((r, i) => {
    if (i < 4) { r.z = SEG_LEN * slots[i][0]; r.x = slots[i][1]; }
    else { r.z = SEG_LEN * (36 + (i - 4) * 2.4); r.x = (i % 2 ? 0.34 : -0.34); }
    r.speed = 9600;
    r.progress = base + (i === 0 ? 3600 : i === 1 ? 2700 : 900 - (i - 2) * 900);
    r.segIndex = segmentAt(state.track, r.z).index; r.boost = i === 1 ? 1 : 0; });
  state.banner = ['LAP 2 — SEGMENTS FLIPPED!', 'hairpin now runs uphill · old route ✕ · new route on the minimap'];
  // The flip is physical: checker line, item row, gantry, then the road
  // climbs a magenta ramp bending the opposite way (chevron paint).
  const segs = state.track.segments;
  segs[10].checker = true;
  segs[19].itemBox = true; segs[30].gantry = false;
  for (const i of [11, 12, 13, 15, 16]) segs[i].sprites = segs[i].sprites.filter(sp => sp.offset < 0);
  segs[20].gantry = true; segs[20].flipped = true;
  for (let i = 17; i <= 48; i++) { const s = segs[i]; s.flipped = true;
    if (i >= 21) s.curve = -1.15;
    const t = i <= 33 ? Math.max(0, (i - 18) / 15) : Math.max(0, 1 - (i - 33) / 15);
    const t2 = i < 33 ? Math.max(0, (i - 17) / 15) : Math.max(0, 1 - (i - 32) / 15);
    s.y1 = t * 1150; s.y2 = t2 * 1150; }
  state.bannerT = 99; updateStandings();
}
function presetFinish() {
  state.screen = 'finish';
  const order = [{ kart: state.player.kart, isPlayer: true },
    ...state.rivals.slice(0, 11).map(r => ({ kart: r.kart, isPlayer: false }))];
  state.result = { position: 1, time: 218.4, bestLap: 69.8, flips: 6, standings: order,
    podium: order.slice(0, 3),
    debrief: 'You read every flip: shortcut on lap 2 (−4s), grip item through the rain paint, drift boost off the last hairpin. Six segments rewired, none caught you. The carousel crown is yours.' };
}
function updateStandings() {
  const all = [{ kart: state.player.kart, isPlayer: true, progress: state.player.progress },
    ...state.rivals.map(r => ({ kart: r.kart, isPlayer: false, progress: r.progress, rival: r }))];
  all.sort((a, b) => b.progress - a.progress);
  state.standings = all.map((r, i) => ({ ...r, gap: i === 0 ? 'LEADER'
    : `+${((all[0].progress - r.progress) / 9000).toFixed(1)}s` }));
  state.position = all.findIndex(r => r.isPlayer) + 1;
  state.rivals.forEach(r => { r.pos = all.findIndex(a => a.rival === r) + 1; });
}
function raiseFlip(lap) {
  const flipped = flipSegments(state.track, lap, state.rnd);
  state.flipsSurvived += flipped.length;
  state.flippedNames = flipped.map(f => `SEG ${Math.floor(f.segment / 40) + 2} ${f.layout}`).join(' · ');
  state.fault = FAULTS[Math.floor(state.rnd() * FAULTS.length)];
  state.phase = 'decision'; sfx.flip();
  state.banner = [`LAP ${lap} — SEGMENTS FLIPPED!`, 'the track rewired itself · pick your line'];
  state.bannerT = 4;
}
function chooseLine(i) {
  if (!state.fault) return;
  const p = state.player;
  if (i === 0) { p.boost = 2.2; p.progress += 2600; state.banner = ['RISKY SHORTCUT!', '−4s · tyres shredded, grip down this lap']; }
  if (i === 1) { p.item = ITEMS[Math.floor(state.rnd() * ITEMS.length)];
    state.banner = ['PIT FOR ITEMS', `fresh ${p.item.name} · +2s`]; }
  if (i === 2) { p.shield = true; state.banner = ['SAFE LINE', 'shield up · steady, no gain']; }
  state.bannerT = 3; state.fault = null; state.phase = 'countdown'; state.countdown = 1.6;
  updateStandings();
  state.rivals.forEach((r, k) => { r.z = SEG_LEN * (8 + k * 2.4); r.x = k % 2 ? 0.48 : -0.48; r.speed = 0; });
  p.z = SEG_LEN * 4; p.x = 0; p.speed = 0; sfx.count(true);
}
function finishRace() {
  updateStandings();
  const pos = state.position;
  state.screen = 'finish'; state.phase = 'done';
  state.result = { position: pos, time: state.raceTime, bestLap: state.bestLap || state.raceTime / 3,
    flips: state.flipsSurvived, standings: state.standings,
    podium: state.standings.slice(0, 3),
    debrief: pos === 1
      ? `You read every flip across ${state.flipsSurvived} rewired segments and crossed first. Drift boosts, item comebacks and the shortcut line all paid. Carousel crown yours.`
      : `The flips beat you this time: ${state.flipsSurvived} segments rewired, best lap ${state.bestLap.toFixed(1)}s. Next race, take the shortcut card on lap 2 and save a grip item for the flipped paint.` };
  if (pos === 1) sfx.win();
}
function useItem() {
  const p = state.player; if (!p.item || state.phase !== 'racing') return;
  const kind = p.item.kind; p.item = null;
  if (kind === 'boost' || kind === 'pull') { p.boost = 2.4; sfx.boost(); }
  else if (kind === 'shield' || kind === 'repair') { p.shield = true; p.spinT = 0; sfx.pickup(); }
  else if (kind === 'hit' || kind === 'trap') {
    const ahead = state.rivals.filter(r => r.progress > p.progress)
      .sort((a, b) => a.progress - b.progress)[0] || state.rivals[0];
    if (ahead) { ahead.spinT = 1.6; sfx.hit(); } }
  else if (kind === 'flip') { flipSegments(state.track, state.lap, state.rnd);
    state.banner = ['YOU FLIPPED A SEGMENT!', 'the route redraws in your favour']; state.bannerT = 3; sfx.flip(); }
  else if (kind === 'grip') { p.boost = Math.max(p.boost, 1.2); sfx.pickup(); }
  else { p.coins += 5; p.boost = Math.max(p.boost, 0.9); sfx.pickup(); }
}
function step(dt) {
  state.time += dt;
  if (state.bannerT > 0 && state.bannerT < 90) state.bannerT -= dt;
  if (state.screen !== 'race') return;
  const p = state.player, keys = state.keys;
  if (state.phase === 'countdown') {
    const before = Math.ceil(state.countdown);
    state.countdown -= dt;
    if (Math.ceil(state.countdown) !== before && state.countdown > 0) sfx.count(false);
    if (state.countdown <= 0) { state.phase = 'racing'; sfx.count(true);
      state.banner = ['GO!', 'every lap, three segments flip — watch the gantry']; state.bannerT = 2.2; }
    return;
  }
  if (state.phase !== 'racing') return;
  state.raceTime += dt;
  const seg = segmentAt(state.track, p.z + 1150 * 0.84);
  const maxSpeed = 11800 * (0.92 + state.config.loadout.speed / 60) + (p.boost > 0 ? 3600 : 0);
  const accel = keys.up ? 5200 : 0, brake = keys.down ? 9000 : 0;
  p.speed += (accel - brake - p.speed * 0.16) * dt;
  if (p.spinT > 0) { p.spinT -= dt; p.spinAngle += dt * 11; p.speed *= Math.max(0, 1 - dt * 2.4); }
  else p.spinAngle = 0;
  p.offroad = Math.abs(p.x) > 1.05;
  if (p.offroad) p.speed -= p.speed * 1.5 * dt;
  p.speed = Math.max(0, Math.min(maxSpeed, p.speed));
  if (p.boost > 0) p.boost -= dt;
  const steer = (keys.left ? -1 : 0) + (keys.right ? 1 : 0);
  p.lean += (steer - p.lean) * Math.min(1, dt * 9);
  p.steerVisual = p.lean;
  const grip = 1 - state.config.weather.gripLoss * 0.12;
  p.drifting = keys.drift && steer !== 0 && p.speed > 4200;
  if (p.drifting) p.driftCharge = Math.min(1.4, p.driftCharge + dt * 0.85);
  else if (p.driftCharge >= 1) { p.boost = Math.max(p.boost, 1.7); p.driftCharge = 0; sfx.boost(); }
  else p.driftCharge = Math.max(0, p.driftCharge - dt * 2);
  const dx = dt * 2.1 * (p.speed / 11800) * grip * (p.drifting ? 1.45 : 1);
  p.x += steer * dx - seg.curve * (p.speed / 11800) * dt * 0.62;
  p.x = Math.max(-2.4, Math.min(2.4, p.x));
  const prevZ = p.z;
  p.z = (p.z + p.speed * dt) % state.track.length;
  p.progress += p.speed * dt;
  const segNow = segmentAt(state.track, p.z);
  if (segNow.itemBox && !p.item && [-0.45, 0, 0.45].some(l => Math.abs(p.x - l) < 0.34)) {
    p.item = ITEMS[Math.floor(state.rnd() * ITEMS.length)]; sfx.pickup();
    state.banner = [`ITEM: ${p.item.name}`, `${p.item.blurb} · press E`]; state.bannerT = 2.4; }
  for (const r of state.rivals) {
    const rubber = Math.max(-900, Math.min(900, (p.progress - r.progress) * 0.012));
    let target = r.baseSpeed + rubber + Math.sin(state.time * 0.7 + r.wobble) * 260;
    if (r.spinT > 0) { r.spinT -= dt; r.spinAngle += dt * 11; target = 1400; } else r.spinAngle = 0;
    r.speed += (target - r.speed) * Math.min(1, dt * 0.7);
    r.z = (r.z + r.speed * dt) % state.track.length;
    r.progress += r.speed * dt;
    r.x += Math.sin(state.time * 0.9 + r.wobble) * dt * 0.35;
    r.x = Math.max(-0.82, Math.min(0.82, r.x));
    r.segIndex = segmentAt(state.track, r.z).index;
    r.lean = Math.sin(state.time + r.wobble) * 0.4;
    if (r.boost > 0) r.boost -= dt;
    let dz = r.z - p.z; if (dz > state.track.length / 2) dz -= state.track.length;
    if (dz < -state.track.length / 2) dz += state.track.length;
    if (Math.abs(dz) < 260 && Math.abs(r.x - p.x) < 0.34 && p.speed > r.speed + 900 && p.spinT <= 0) {
      if (p.shield) { p.shield = false; r.spinT = 1.6; sfx.hit(); }
      else { p.spinT = 1.15; p.speed *= 0.32; sfx.spin();
        state.banner = ['SPUN OUT!', 'exactly once — recover and chase']; state.bannerT = 2.2; } }
  }
  engineSound(p.speed / 11800, p.boost > 0);
  updateStandings();
  if (prevZ > p.z && p.speed > 0) {
    const lapTime = state.raceTime - state.lapStart; state.lapStart = state.raceTime;
    if (lapTime > 5) state.bestLap = state.bestLap ? Math.min(state.bestLap, lapTime) : lapTime;
    if (state.lap >= state.config.track.laps) finishRace();
    else { state.lap++; raiseFlip(state.lap); }
  }
}
function draw() {
  if (state.screen === 'atlas') return drawAtlas(ctx, W, H, state);
  if (state.screen === 'ledger') return drawLedger(ctx, W, H, state);
  if (state.screen === 'finish') return drawFinish(ctx, W, H, state);
  renderRace(ctx, W, H, state);
  drawStandings(ctx, state);
  drawMinimap(ctx, W, state);
  drawHud(ctx, W, state);
  if (state.banner && state.bannerT > 0) drawBanner(ctx, W, state.banner[0], state.banner[1]);
  if (state.phase === 'countdown') {
    ctx.fillStyle = 'rgba(10,12,24,.55)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd166'; ctx.font = '900 150px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(1, Math.ceil(state.countdown))), W / 2, 400);
    ctx.fillStyle = '#fff'; ctx.font = '900 34px system-ui';
    ctx.fillText(`LAP ${state.lap} · ${state.config.track.name}`, W / 2, 462);
    ctx.font = '800 21px system-ui'; ctx.fillStyle = '#cdd3e0';
    ctx.fillText('↑ accelerate · ←→ steer · SHIFT drift · E item · 7/8/9 flip cards', W / 2, 500); }
  if (state.fault) state.faultRects = drawDecisionCard(ctx, W, H, state.fault, state.flippedNames);
  ctx.fillStyle = 'rgba(10,12,24,.78)'; ctx.fillRect(0, H - 30, W, 30);
  ctx.fillStyle = '#e8ecf4'; ctx.font = '700 16px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('SWITCHBACK GP — every lap three segments flip and the route redraws · A atlas 6,912 configs · L ledger · ENTER restart', W / 2, H - 9);
}
let last = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now;
  step(dt); draw(); requestAnimationFrame(frame); }
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'drift', ShiftRight: 'drift', Space: 'drift' };
addEventListener('keydown', e => {
  ensureAudio();
  if (KEYMAP[e.code]) { state.keys[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyE') useItem();
  if (['Digit7', 'Digit8', 'Digit9'].includes(e.code)) chooseLine(Number(e.code.slice(-1)) - 7);
  if (e.code === 'KeyA' && state.phase !== 'racing') state.screen = 'atlas';
  if (e.code === 'KeyL') state.screen = 'ledger';
  if (e.code === 'Enter') { state.seed++; setupRace(); }
  if (state.screen === 'atlas') {
    const c = state.config;
    if (e.code === 'ArrowRight') c.loadout = LOADOUTS[(c.loadout.id + 1) % 36];
    if (e.code === 'ArrowLeft') c.loadout = LOADOUTS[(c.loadout.id + 35) % 36];
    if (e.code === 'ArrowDown') c.weather = WEATHERS[(c.weather.id + 1) % 8];
    if (e.code === 'ArrowUp') c.weather = WEATHERS[(c.weather.id + 7) % 8];
    if (e.code === 'Tab') { e.preventDefault(); c.track = TRACKS[(c.track.id + 1) % 24]; } }
});
addEventListener('keyup', e => { if (KEYMAP[e.code]) state.keys[KEYMAP[e.code]] = false; });
canvas.addEventListener('pointerdown', e => {
  ensureAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (state.fault) state.faultRects.forEach((rect, i) => {
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) chooseLine(i); });
  else if (state.screen === 'atlas') {
    TRACKS.forEach((t, i) => { const cx = 18 + (i % 8) * 154, cy = 112 + Math.floor(i / 8) * 126;
      if (x >= cx && x <= cx + 146 && y >= cy && y <= cy + 118) state.config.track = t; }); }
});
const shot = params.get('shot');
setupRace(shot === 'race' ? 'race' : shot === 'finish' ? 'finish' : null);
if (shot === 'atlas') state.screen = 'atlas';
if (shot === 'ledger') state.screen = 'ledger';
if (shot) { state.time = 12.5; draw(); }
requestAnimationFrame(frame);
window.__switchback = { state,
  summary: () => ({ screen: state.screen, phase: state.phase, lap: state.lap,
    position: state.position, speed: Math.round(state.player.speed),
    item: state.player.item?.name || null, flips: state.flipsSurvived,
    fault: state.fault?.title || null, result: state.result?.position || null }),
  bot: () => {
    setupRace(); state.phase = 'racing';
    let guard = 0;
    while (state.screen !== 'finish' && guard++ < 60 * 900) {
      state.keys.up = true;
      const seg = segmentAt(state.track, state.player.z + 2400);
      const targetX = Math.max(-0.55, Math.min(0.55, -seg.curve * 0.14));
      state.keys.left = state.player.x > targetX + 0.08;
      state.keys.right = state.player.x < targetX - 0.08;
      state.keys.drift = Math.abs(seg.curve) > 2.4 && state.player.speed > 7000;
      if (state.player.item) useItem();
      if (state.phase === 'decision') chooseLine(guard % 3);
      if (state.phase === 'countdown') state.countdown = 0.01;
      step(1 / 60); }
    return { ...window.__switchback.summary(), ticks: guard, time: Math.round(state.raceTime) }; } };
