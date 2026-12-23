/* Homepage hero: 3D blocks and the fly-through. Edit here, then rebuild (see src/README.md). */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = 0.2;

/* ---------- shapes: each returns a colour index (0,1,2) or -1 for empty ---------- */
const hyp = Math.hypot;
const S = {
  tower(x, y, z) {
    const r = hyp(x, z);
    if (y >= -13 && y <= -12) return r <= 6.4 ? 1 : -1;
    if (y > -12 && y < 3) return r <= 3.6 - (y + 12) * 0.07 ? 0 : -1;
    if (y >= 3 && y <= 9) {
      const R = 3.4 + (y - 3) * 0.72;
      if (r > R) return -1;
      const a = Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 16);
      return y >= 6 && y <= 7 ? (a % 2 ? 2 : 1) : 0;
    }
    if (y === 10) return r <= 6 ? 1 : -1;
    return hyp(x, y - 13, z) <= 2.7 ? 2 : -1;
  },
  chat(x, y, z) {
    const cx = Math.max(Math.abs(x) - 8, 0), cy = Math.max(Math.abs(y - 2) - 4, 0);
    if (hyp(cx, cy) <= 4.2 && Math.abs(z) <= 2) return 0;
    if (y < -5 && y >= -11 && x >= -9 && x <= -9 + (y + 12) && Math.abs(z) <= 2) return 0;
    if (z >= 3 && z <= 4) for (const d of [-6, 0, 6]) if (hyp(x - d, y - 2) <= 1.7) return 1;
    return -1;
  },
  video(x, y, z) {
    const cx = Math.max(Math.abs(x) - 5, 0), cy = Math.max(Math.abs(y) - 11, 0);
    if (hyp(cx, cy) <= 2.6 && Math.abs(z) <= 1) return Math.abs(x) <= 6 && Math.abs(y) <= 11 && z === 1 ? 1 : 0;
    if (z >= 2 && z <= 4 && x >= -3 && x <= 4 && Math.abs(y) <= (4 - x) * 0.72 + 0.3) return 2;
    return -1;
  },
  camera(x, y, z) {
    const r = hyp(x, y + 0.5);
    if (z >= 3 && z <= 7 && r <= 5.8) return r > 4.4 ? 1 : z <= 5 ? 2 : -1;
    if (Math.abs(x) <= 11 && y >= -7 && y <= 6 && Math.abs(z) <= 2) return y >= 4 && x >= 7 && x <= 9 && z === 2 ? 2 : 0;
    if (Math.abs(x) <= 4 && y >= 7 && y <= 9 && Math.abs(z) <= 2) return 1;
    return x >= -10 && x <= -7 && y === 7 && Math.abs(z) <= 1 ? 1 : -1;
  },
  site(x, y, z) {
    if (Math.abs(x) > 13 || Math.abs(y) > 10) return -1;
    if (Math.abs(z) <= 1) return y >= 8 ? 1 : 0;
    if (z === 2 && y === 9 && [-12, -10, -8].includes(x)) return 2;
    if (z >= 2 && z <= 3) {
      if (z === 2 && (Math.abs(x) === 12 || y === -9) && y <= 6 && Math.abs(x) <= 12) return 2;
    }
    return -1;
  },
  bars(x, y, z) {
    const i = Math.floor((x + 14) / 6);
    if (i < 0 || i > 4 || (x + 14) % 6 > 3 || Math.abs(z) > 2) return -1;
    return y >= -12 && y <= -12 + [5, 9, 12, 17, 24][i] ? (i === 4 ? 1 : i === 2 ? 2 : 0) : -1;
  },
  me(x, y, z) {
    if (hyp(x, y - 6, z) <= 5.3) return z >= 4 && y >= 6 && y <= 7 && Math.abs(Math.abs(x) - 2) <= 0.6 ? 2 : 0;
    if (y >= -12 && (x / 11) ** 2 + ((y + 12) / 11) ** 2 + (z / 5.5) ** 2 <= 1) return Math.abs(x) <= 1 && z >= 3 ? 2 : 1;
    return -1;
  },
};
function shell(fn) {
  const out = [];
  for (let y = -14; y <= 16; y++) for (let x = -15; x <= 16; x++) for (let z = -8; z <= 8; z++) {
    const c = fn(x, y, z);
    if (c < 0) continue;
    if (fn(x + 1, y, z) >= 0 && fn(x - 1, y, z) >= 0 && fn(x, y + 1, z) >= 0 && fn(x, y - 1, z) >= 0 && fn(x, y, z + 1) >= 0 && fn(x, y, z - 1) >= 0) continue;
    out.push([x * G, y * G, z * G, c, y + Math.random() * 7]);
  }
  return out.sort((a, b) => a[4] - b[4]);
}
const SH = Object.fromEntries(Object.entries(S).map(([k, f]) => [k, shell(f)]));
const SAT = 12, MAX = Math.max(...Object.values(SH).map((a) => a.length)), N = MAX + SAT;

/* ---------- scene ---------- */
const cv = $('#gl'), renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
cam.position.z = 15;
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.55;
const key = new THREE.DirectionalLight(0xffffff, 2.3); key.position.set(-5, 8, 10); key.castShadow = true;
key.shadow.mapSize.set(1536, 1536); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 }); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
scene.add(key);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ opacity: 0.2 })); wall.position.z = -3.4; wall.receiveShadow = true; scene.add(wall);
const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.34, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.22 });
const mesh = new THREE.InstancedMesh(new RoundedBoxGeometry(G * 0.95, G * 0.95, G * 0.95, 1, G * 0.17), mat, N);
mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
const rig = new THREE.Group(); rig.add(mesh); scene.add(rig);
const tex = new THREE.TextureLoader().load(document.getElementById('shot').src); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.588), new THREE.MeshBasicMaterial({ map: tex })); screen.position.set(0, -0.2, 0.46); screen.scale.setScalar(0.001); rig.add(screen);

/* ---------- blocks: springs, so they overshoot and settle ---------- */
const P = new Float32Array(N * 3), V = new Float32Array(N * 3), C = new Float32Array(N * 3), sc = new Float32Array(N), late = new Float32Array(N), ax = [];
for (let i = 0; i < N; i++) {
  const a = Math.random() * 6.28, r = 7 + Math.random() * 6;
  P.set([Math.cos(a) * r, Math.sin(a) * r, Math.random() * 6 - 2], i * 3);
  ax.push(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize());
}
mesh.setColorAt(0, new THREE.Color('#fff'));
let shape = 'tower', since = 0, pal = [], spin = 0, spinTo = 0;
const hex = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
function morph(k) {
  if (k === shape) return;
  shape = k; since = 0; if (!calm) spinTo += Math.PI * 2;
  for (let i = 0; i < N; i++) {
    late[i] = calm ? 0 : Math.random() * 0.34;
    if (calm) continue;
    const j = i * 3, f = 1.5 + Math.random() * 3;
    V[j] += (P[j] * 0.5 + Math.random() - 0.5) * f; V[j + 1] += (P[j + 1] * 0.35 + Math.random() - 0.3) * f; V[j + 2] += (Math.random() - 0.35) * f * 1.5;
  }
}

/* ---------- sections ---------- */
const secs = $$('[data-shape]'), rows = [], iris = $('#iris');
const clamp = (v) => Math.max(0, Math.min(1, v)), sm = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
let tops = [], prog = 0, zoom = 0;
const measure = () => { tops = secs.map((s) => [s.offsetTop, s.offsetHeight]); };
const words = [['it', 'tower'], ['inbox', 'chat'], ['ads', 'video'], ['photos', 'camera'], ['website', 'site'], ['reports', 'bars']];
let cur = -1, wi = 0, wt = 0;
const word = $('#word');
function setWord(i) {
  wi = i; const w = words[i][0];
  $('#pre').textContent = i ? 'We do your' : 'We do';
  word.innerHTML = [...w].map((c, n) => `<span style="--n:${n}">${c}</span>`).join('');
  morph(words[i][1]);
}
function setSec(i) {
  if (i === cur) return;
  cur = i; const d = secs[i].dataset;
  pal = d.pal.split(',').map(hex);
  secs.forEach((s, n) => s.classList.toggle('on', n === i)); rows.forEach((x) => x.classList.toggle('on', x.dataset.for === secs[i].id));
  if (secs[i + 1]) iris.style.background = secs[i + 1].dataset.bg;
  if (i === 0) { wt = 0; setWord(calm ? 0 : wi); } else morph(d.shape);
}

/* ---------- pointer pushes blocks ---------- */
const mouse = new THREE.Vector2(9, 9), ms = new THREE.Vector2(), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), loc = new THREE.Vector3();
addEventListener('pointermove', (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2));
document.addEventListener('pointerleave', () => mouse.set(9, 9));

let rigS = 1, mob = false, bx = 0, by = 0;
function size() {
  const w = innerWidth, h = innerHeight; mob = w < 860;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.5 : 1.75)); renderer.setSize(w, h, false);
  cam.aspect = w / h; cam.position.z = mob ? 21 : Math.max(15, 15 * (1.6 / cam.aspect)); cam.updateProjectionMatrix(); cam.userData.z = cam.position.z;
  const H = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.userData.z, W = H * cam.aspect;
  bx = mob ? 0 : W * 0.225; by = mob ? H * 0.13 : -0.1; rigS = mob ? Math.min(0.92, W / 7.2) : 1;
}
addEventListener('resize', () => { size(); measure(); }); size(); measure();

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3(), tmp = [0, 0, 0];
/* what each object does while you look at it */
function live(k, p, t) {
  let [x, y, z, c] = p;
  if (k === 'tower') { if (y > 0.5) { const a = t * 0.9, q = x; x = q * Math.cos(a) - z * Math.sin(a); z = q * Math.sin(a) + z * Math.cos(a); } if (y > 2.05) y += Math.abs(Math.sin(t * 2.4)) * 0.22; }
  else if (k === 'chat') { if (c === 1) y += Math.max(0, Math.sin(t * 5 - x * 1.4)) * 0.6; else z += Math.sin(t * 1.8 + x) * 0.07; }
  else if (k === 'video') { if (c === 2) { const s = 1 + Math.max(0, Math.sin(t * 4.2)) * 0.22; x *= s; y *= s; z += (s - 1) * 1.6; } else if (z > 0.1) z += Math.sin(t * 4 - y * 2.6) * 0.09; }
  else if (k === 'camera') { if (z > 0.5) z += Math.sin(t * 2) * 0.22; if (c === 2 && z > 0.5 && y < 1.2) { const s = 0.72 + 0.28 * Math.sin(t * 2); x *= s; y *= s; } }
  else if (k === 'site') { if (z > 0.35) z += 0.16 + Math.sin(t * 2.6 + x * 1.1 - y) * 0.2; }
  else if (k === 'bars') { const i = Math.floor((x / G + 14.01) / 6); y = -2.4 + (y + 2.4) * (0.78 + 0.22 * Math.sin(t * 2.3 + i * 1.1)); }
  else if (k === 'me') { if (y > 0) { const a = Math.sin(t * 1.5) * 0.5; const q = x; x = q * Math.cos(a) + z * Math.sin(a); z = z * Math.cos(a) - q * Math.sin(a); y += Math.sin(t * 3) * 0.07; } }
  tmp[0] = x; tmp[1] = y; tmp[2] = z;
}
const aim = new THREE.Vector3(), scr = new THREE.Vector3(); let ox = bx;
let hid = false, last = 0, T = 0, vel = 0, sy = scrollY, paused = false;
function frame(ms_) {
  requestAnimationFrame(frame);
  const now = ms_ / 1000, dt = Math.min(0.033, now - last || 0.016); last = now;
  const still = calm || paused; if (!still) T += dt; since += dt;
  const ds = scrollY - sy; sy = scrollY; vel += (ds - vel) * 0.12;
  const past = sy > tops[0][1] - innerHeight * 0.2; if (past !== hid) { hid = past; cv.style.display = iris.style.display = past ? 'none' : ''; } if (past) return;
  let i = 0; tops.forEach((q, n) => { if (sy >= q[0] - 2) i = n; }); setSec(i);
  prog = clamp((sy - tops[i][0]) / (tops[i][1] - innerHeight));
  zoom = calm ? 0 : clamp((prog - 0.14) / 0.68);
  secs[i].style.setProperty('--z', zoom.toFixed(3));
  if (i === 0 && !still) { if (zoom > 0.02) { if (wi) setWord(0); wt = 0; } else { wt += dt; if (wt > 3.4) { wt = 0; setWord((wi + 1) % words.length); } } }
  rows.forEach((x) => { if (!x.classList.contains('on')) return; x.style.transform = `translate3d(${-((T * 90 + sy * 0.6) % (x.scrollWidth / 2))}px,0,0) skewX(${still ? 0 : Math.max(-14, Math.min(14, -vel * 0.45))}deg)`; });

  ms.lerp(mouse.x > 5 ? ms.set(ms.x * 0.98, ms.y * 0.98) : mouse, 0.07);
  spin += (spinTo - spin) * (1 - Math.pow(0.95, dt * 60));
  const d = secs[i].dataset, side = d.side === 'l' ? -1 : d.side === 'c' ? 0 : 1, ze = sm(zoom), calmDown = 1 - ze;
  ox += (bx * side - ox) * (calm ? 1 : 1 - Math.pow(0.9, dt * 60));
  rig.position.set(ox + ms.x * 0.25 * calmDown, by + (still ? 0 : Math.sin(T * 1.1) * 0.12 * calmDown), 0);
  rig.scale.setScalar(rigS * (shape === 'bars' && !mob ? 0.86 : 1));
  const face = -0.42 * (side || 0.6), turn = calm ? face : (face + (prog - 0.2) * 0.9 * (side || 1) + Math.sin(T * 0.6) * 0.14 + ms.x * 0.35);
  rig.rotation.set((-ms.y * 0.22 + 0.13) * calmDown, spin + turn * calmDown, vel * -0.0022 * calmDown);
  rig.updateMatrixWorld();
  /* fly the camera into the block whose colour is the next scene */
  aim.fromArray(d.aim ? d.aim.split(',').map((v) => v * G) : [0, 0, 0]); rig.localToWorld(aim);
  const zz = zoom * zoom * zoom, cz = cam.userData.z;
  cam.position.set(aim.x * sm(zoom * 1.25), aim.y * sm(zoom * 1.25), cz + (aim.z + 0.3 - cz) * (zoom * 0.45 + zz * 0.55)); cam.updateMatrixWorld();
  if (zoom > 0.3) { const dist = Math.max(0.12, cam.position.z - aim.z); scr.copy(aim).project(cam);
    const px = (1.7 * innerHeight) / (0.573 * dist) * sm((zoom - 0.3) / 0.45);
    iris.style.transform = `translate3d(${((scr.x + 1) / 2) * innerWidth}px,${((1 - scr.y) / 2) * innerHeight}px,0) translate(-50%,-50%) rotate(${(1 - zoom) * 70}deg) scale(${px / 100})`; iris.style.opacity = 1;
  } else iris.style.opacity = 0;
  const show = shape === 'site' && since > 0.75 ? 1 : 0.001; screen.scale.setScalar(screen.scale.x + (show - screen.scale.x) * (calm ? 1 : show === 1 ? 0.14 : 0.4)); screen.visible = screen.scale.x > 0.01;
  let near = false; if (mouse.x < 5 && !mob) { ray.setFromCamera(mouse, cam); if (ray.ray.intersectPlane(plane, hit)) { loc.copy(hit); rig.worldToLocal(loc); near = true; } }
  const L = SH[shape], n = L.length, col = mesh.instanceColor.array, k = calm ? 1 : 1 - Math.pow(0.9, dt * 60), kick = Math.min(1.4, Math.abs(vel) * 0.004);
  for (let b = 0; b < N; b++) {
    const j = b * 3; let ts = 1, ci = 0;
    if (b < n) { live(shape, L[b], T); ci = L[b][3]; }
    else if (b >= MAX) { const a = T * 0.35 + (b - MAX) * 2.4, r = 3.5 + ((b * 7) % 11) * 0.13; tmp[0] = Math.cos(a) * r; tmp[1] = Math.sin(a * 1.3 + b) * 2.9; tmp[2] = Math.sin(a) * r * 0.7; ts = 0.45 + (b % 4) * 0.27; ci = b % 3; }
    else { const m = L[b % n]; tmp[0] = m[0]; tmp[1] = m[1]; tmp[2] = m[2]; ts = 0; }
    if (calm) { P[j] = tmp[0]; P[j + 1] = tmp[1]; P[j + 2] = tmp[2]; }
    else {
      const on = since > late[b] ? 1 : 0.06;
      if (near && b < n) { const dx = P[j] - loc.x, dy = P[j + 1] - loc.y, dz = P[j + 2] - loc.z, d = dx * dx + dy * dy + dz * dz * 0.25; if (d < 1.3) { const f = (1.3 - d) * 62 * dt; V[j] += dx * f; V[j + 1] += dy * f; V[j + 2] += (dz + 0.8) * f; } }
      if (kick > 0.1) V[j + 2] += (Math.random() - 0.4) * kick;
      for (let q = 0; q < 3; q++) { V[j + q] += (tmp[q] - P[j + q]) * 92 * on * dt; V[j + q] *= Math.exp(-(on === 1 ? 11 : 3) * dt); P[j + q] += V[j + q] * dt; }
    }
    sc[b] += (ts - sc[b]) * k;
    const e = Math.abs(tmp[0] - P[j]) + Math.abs(tmp[1] - P[j + 1]) + Math.abs(tmp[2] - P[j + 2]);
    Q.setFromAxisAngle(ax[b], b >= MAX ? T * 1.4 + b : e > 0.03 ? Math.min(3.1, e * 0.9) : 0);
    M.compose(pv.set(P[j], P[j + 1], P[j + 2]), Q, sv.setScalar(Math.max(0.0001, sc[b]))); mesh.setMatrixAt(b, M);
    const t = pal[ci]; for (let q = 0; q < 3; q++) { C[j + q] += (t[q] - C[j + q]) * k; col[j + q] = C[j + q]; }
  }
  mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
  renderer.render(scene, cam);
}
$('#pause').addEventListener('click', (e) => { paused = !paused; document.documentElement.classList.toggle('paused', paused); e.currentTarget.textContent = paused ? 'Play motion' : 'Pause motion'; });
if (calm) $('#pause').hidden = true;
pal = secs[0].dataset.pal.split(',').map(hex);
document.documentElement.classList.add('ready'); measure(); document.fonts.ready.then(measure);
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
requestAnimationFrame(frame);
