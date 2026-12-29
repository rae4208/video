// Máy vẽ Three.js: kịch bản (đã có giờ từng câu) -> khung hình 3D.
// window.datKB(data): nhận {T, ten, vai:{tên:mô tả}, cau:[{t0,t1,ten,loi,cu,canh}], env:[...]}
// window.ve(t): vẽ khung ở giây t, trả dataURL jpeg. Mọi chuyển động tính theo t (tất định).
import * as THREE from './three.module.min.js';

const Q = new URLSearchParams(location.search);
const W = +Q.get('w') || 1080, H = +Q.get('h') || 1920;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf2b183, 18, 46);
const camera = new THREE.PerspectiveCamera(42, W / H, .1, 120);

// ---------- tiện ích ----------
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const mat = (c, r = .85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
function mesh(geo, m, x = 0, y = 0, z = 0, parent = scene) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z);
  o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
}
const sph = (r, w = 24, h = 18) => new THREE.SphereGeometry(r, w, h);
const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
const cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n);

// ---------- trời, nắng ----------
{
  const c = document.createElement('canvas'); c.width = 4; c.height = 512;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#2e3a75'); gr.addColorStop(.42, '#6f5fae'); gr.addColorStop(.58, '#d97a6b');
  gr.addColorStop(.68, '#ffb26b'); gr.addColorStop(.74, '#ffd9a0'); gr.addColorStop(1, '#7da95c');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(55, 24, 16),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false }));
  sky.material.map.colorSpace = THREE.SRGBColorSpace; scene.add(sky);
}
const sun = new THREE.DirectionalLight(0xffc98a, 2.6);
sun.position.set(-9, 7, -6); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 40 });
sun.shadow.bias = -0.0006; scene.add(sun);
scene.add(new THREE.HemisphereLight(0xffe0b8, 0x5a6b4a, .85));
const fill = new THREE.DirectionalLight(0xbfd4ff, .5); fill.position.set(6, 5, 9); scene.add(fill);

// mặt trời + quầng sáng
function glowSprite(color, scale, opacity = .8) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, color); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity, depthWrite: false, fog: false }));
  s.scale.setScalar(scale); return s;
}
const sunBall = glowSprite('rgba(255,170,80,.85)', 13, .95); sunBall.position.set(-13, 5.2, -30); scene.add(sunBall);
const sunCore = glowSprite('rgba(255,220,160,1)', 4.5, 1); sunCore.position.copy(sunBall.position); scene.add(sunCore);

// mây hồng
const clouds = [];
for (let i = 0; i < 9; i++) {
  const cl = new THREE.Group(), m = mat(i % 2 ? 0xffc9d6 : 0xffdcc4, 1);
  m.emissive = new THREE.Color(0xcc7755); m.emissiveIntensity = .07;
  const n = 4 + (rnd() * 3 | 0);
  for (let j = 0; j < n; j++) {
    const s = mesh(sph(.7 + rnd() * .8), m, j * .95 - n * .45, rnd() * .35, rnd() * .4, cl);
    s.scale.y = .78; s.castShadow = s.receiveShadow = false;
  }
  cl.position.set(-16 + rnd() * 32, 6.5 + rnd() * 4.5, -20 - rnd() * 8);
  cl.userData.v = .05 + rnd() * .08; scene.add(cl); clouds.push(cl);
}

// ---------- mặt đất, sông, đường ----------
const ground = mesh(new THREE.CircleGeometry(30, 40), mat(0x7da95c, 1), 0, 0, -4);
ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
{ // bãi cỏ loang màu
  const m2 = mat(0x8fbc68, 1);
  for (let i = 0; i < 14; i++) {
    const p = mesh(new THREE.CircleGeometry(.8 + rnd() * 1.8, 20), m2, -8 + rnd() * 16, .012, -1 + rnd() * 7);
    p.rotation.x = -Math.PI / 2; p.castShadow = false;
  }
}
const path = mesh(box(1.55, .03, 9), mat(0xbf9a68, 1), .1, .015, 2.2); path.castShadow = false;
for (let i = 0; i < 12; i++) { // đá lát
  const s = mesh(cyl(.16 + rnd() * .14, .2 + rnd() * .14, .05, 9), mat(0xb8a88e, 1), -.6 + rnd() * 1.5, .04, -1.2 + i * .68);
  s.castShadow = false;
}
// sông: mặt nước có vệt sáng chạy
let riverTex;
{
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#4a7fa5'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${255},${190 + rnd() * 50 | 0},${120 + rnd() * 60 | 0},${.12 + rnd() * .4})`;
    g.fillRect(rnd() * 256, rnd() * 256, 6 + rnd() * 26, 1.6);
  }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(220,240,255,${.1 + rnd() * .3})`; g.fillRect(rnd() * 256, rnd() * 256, 4 + rnd() * 14, 1.4); }
  riverTex = new THREE.CanvasTexture(c);
  riverTex.wrapS = riverTex.wrapT = THREE.RepeatWrapping; riverTex.repeat.set(3, 1.4);
  riverTex.colorSpace = THREE.SRGBColorSpace;
}
const river = new THREE.Mesh(new THREE.PlaneGeometry(60, 13),
  new THREE.MeshStandardMaterial({ map: riverTex, roughness: .25, metalness: .35, emissive: 0x2a4a66, emissiveIntensity: .35 }));
river.rotation.x = -Math.PI / 2; river.position.set(0, .02, -8.6); river.receiveShadow = true; scene.add(river);
// bờ sông cát + cỏ lau
const bank = mesh(box(60, .22, 1.5), mat(0xd9b57e, 1), 0, .05, -2.35); bank.castShadow = false;
const grassMat = mat(0x5f9e4e, 1), grassMat2 = mat(0x86c15e, 1);
for (let i = 0; i < 170; i++) {
  const x = -11 + rnd() * 22, z = -2.1 + rnd() * 8.5;
  if (Math.abs(x - .1) < 1.25 && z > -1.6) continue;
  const h = .22 + rnd() * .4;
  const gcone = mesh(new THREE.ConeGeometry(.07, h, 6), rnd() > .5 ? grassMat : grassMat2, x, h / 2, z);
  gcone.rotation.z = (rnd() - .5) * .35; gcone.castShadow = false;
}
for (let i = 0; i < 26; i++) { // hoa dại
  const f = mesh(sph(.045, 8, 6), mat([0xffd166, 0xff8fab, 0xffffff][i % 3], .6), -6 + rnd() * 12, .16 + rnd() * .14, -1.4 + rnd() * 5);
  f.castShadow = false;
}
// cây
function tree(x, z, s = 1, tone = 0x4e8f4a) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); scene.add(t);
  const trunk = mesh(cyl(.13, .2, 1.7, 9), mat(0x7a5230, 1), 0, .85, 0, t); trunk.rotation.z = (rnd() - .5) * .14;
  const m = mat(tone, .95); m.emissive = new THREE.Color(0x1d3d16); m.emissiveIntensity = .25;
  [[0, 2.25, 0, 1.05], [-.62, 1.8, .15, .72], [.62, 1.85, -.1, .78], [.1, 2.75, .1, .7]].forEach(([a, b, c2, r]) => mesh(sph(r, 18, 14), m, a, b, c2, t));
  return t;
}
tree(-4.9, -2.6, .95); tree(5.2, -2.8, .85, 0x5da050); tree(-7.8, -4.2, 1.1, 0x477f42);
tree(8.2, -4.4, 1.05); tree(-3.8, 2.8, .62, 0x69a854); tree(7, 2, .66);
for (let i = 0; i < 10; i++) tree(-20 + i * 4.4 + rnd() * 2, -16.5 - rnd() * 2, 1.25 + rnd() * .6, 0x4a7d58); // hàng cây bờ bên kia
// nhà tranh xa
{
  const h = new THREE.Group(); h.position.set(-6.4, 0, -6.5); h.rotation.y = .5; scene.add(h);
  mesh(box(2.4, 1.5, 1.9), mat(0xe8d3a8, 1), 0, .75, 0, h);
  const roof = mesh(cyl(.01, 1.95, 1.15, 4), mat(0xb5813f, 1), 0, 2.05, 0, h);
  roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, .95);
  const win = mesh(box(.5, .55, .06), new THREE.MeshStandardMaterial({ color: 0xffca7a, emissive: 0xffa63d, emissiveIntensity: 1.4 }), .45, .85, .98, h);
  win.castShadow = false;
  mesh(box(.55, 1.05, .06), mat(0x6b4423, 1), -.55, .55, .98, h);
}
// thuyền gỗ
const boat = new THREE.Group(); boat.position.set(2.9, .06, -3.6); boat.rotation.y = -.35; scene.add(boat);
{
  const wood = mat(0x8a5a33, .9), wood2 = mat(0x6f4525, .9);
  const hull = mesh(cyl(.42, .16, 3.1, 10), wood, 0, .3, 0, boat);
  hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, .62);
  const rim = mesh(box(3.15, .09, .78), wood2, 0, .56, 0, boat);
  mesh(box(.5, .07, .6), wood2, -.7, .62, 0, boat); mesh(box(.5, .07, .6), wood2, .75, .62, 0, boat);
  const basket = mesh(cyl(.3, .22, .42, 12), mat(0xc9a15e, 1), .1, .82, 0, boat);
  const pole = mesh(cyl(.035, .045, 2.6, 8), wood2, -1.5, .8, .3, boat); pole.rotation.z = .5;
}
// đống củi + gốc cây chặt
{
  const stump = mesh(cyl(.42, .5, .55, 14), mat(0x9a6b3d, 1), -2.5, .27, .4);
  mesh(cyl(.4, .4, .04, 14), mat(0xd9b57e, 1), -2.5, .56, .4);
  for (let i = 0; i < 7; i++) {
    const log = mesh(cyl(.09, .09, .95, 9), mat(0x8a5a33, 1), -3.3 + (i % 3) * .24, .12 + (i / 3 | 0) * .19, 1.15);
    log.rotation.x = Math.PI / 2; log.rotation.z = (rnd() - .5) * .2;
  }
}
// hạt bụi / đom đóm
let dust, dustBase;
{
  const N = 130, pos = new Float32Array(N * 3); dustBase = [];
  for (let i = 0; i < N; i++) {
    const x = -7 + rnd() * 14, y = .3 + rnd() * 3.4, z = -3 + rnd() * 6;
    dustBase.push([x, y, z, rnd() * 9]); pos.set([x, y, z], i * 3);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd9a0, size: .055, transparent: true, opacity: .75, depthWrite: false }));
  scene.add(dust);
}

// ---------- nhân vật chibi ----------
function lamNhanVat(ten, moTa) {
  const s = (ten + ' ' + (moTa || '')).toLowerCase();
  const laBut = /bụt|tiên|phật/.test(s), gia = laBut || /ông|bà|mẹ|cha|lão|già/.test(s);
  const nu = /mẹ|bà|cô|chị|em gái|nàng|công chúa|vợ|tấm|cám|thị/.test(s);
  const beo = /phú ông|quan|vua|béo|mập/.test(s);
  const skin = mat(0xffd9b3, .65);
  const ao = mat(laBut ? 0xf5efe2 : beo ? 0x7a4a8a : nu ? 0xc96f8a : gia ? 0x8a7a5c : 0x9a6b3d, .9);
  const quan = mat(laBut ? 0xe8e0cc : 0x5c4a33, .95);
  const toc = mat(laBut ? 0xf2f2f2 : gia ? 0xb8b8b8 : 0x2e2118, .8);
  const g = new THREE.Group(); scene.add(g);
  const than = new THREE.Group(); g.add(than);               // thân trên (gập/cúi)
  // chân
  const mkLeg = x => {
    const hip = new THREE.Group(); hip.position.set(x, .62, 0); g.add(hip);
    mesh(cyl(.11, .09, .55, 10), quan, 0, -.27, 0, hip);
    const foot = mesh(box(.17, .09, .3), mat(0x4a3520, .9), 0, -.57, .06, hip);
    return hip;
  };
  const legL = mkLeg(-.17), legR = mkLeg(.17);
  // thân áo
  const body = mesh(cyl(.34, .46, .82, 18), ao, 0, 1.02, 0, than);
  if (beo) { const bung = mesh(sph(.44), ao, 0, .92, .1, than); bung.scale.set(1, .9, .95); }
  if (nu || laBut) { const vay = mesh(cyl(.36, .62, .95, 18), ao, 0, .62, 0, than); }
  const dai = mesh(box(.72, .13, .72), mat(laBut ? 0xd9c9a0 : 0x6b4a26, .9), 0, .68, 0, than);
  dai.scale.set(1, 1, .82);
  // vạt áo chéo
  const vat = mesh(box(.1, .78, .03), mat(0xf0e2c8, .9), .05, 1.05, .4, than); vat.rotation.z = .5;
  // tay: vai -> cánh tay -> bàn tay
  const mkArm = side => {
    const sh = new THREE.Group(); sh.position.set(.4 * side, 1.32, 0); than.add(sh);
    mesh(cyl(.13, .105, .52, 12), ao, 0, -.24, 0, sh);
    const hand = mesh(sph(.115, 14, 10), skin, 0, -.55, 0, sh);
    sh.rotation.z = .18 * side;
    return { sh, hand };
  };
  const armL = mkArm(-1), armR = mkArm(1);
  // đầu
  const headG = new THREE.Group(); headG.position.set(0, 1.52, 0); than.add(headG);
  const head = mesh(sph(.54, 30, 24), skin, 0, .34, 0, headG); head.scale.set(.96, 1, .94);
  // tóc: chỏm + búi
  const hair = mesh(sph(.565, 30, 24), toc, 0, .52, -.1, headG); hair.scale.set(.98, .85, .96);
  const faceCut = mesh(sph(.53, 30, 24), skin, 0, .28, .13, headG); faceCut.scale.set(.92, .95, .9);
  mesh(sph(.17, 16, 12), toc, 0, 1.0, -.1, headG);                       // búi tóc
  if (nu && !gia) { const dai2 = mesh(box(.72, 1.0, .22), toc, 0, .05, -.42, headG); dai2.rotation.x = .08; }
  if (beo) { mesh(cyl(.34, .38, .3, 16), mat(0x3a2a4a, .85), 0, .92, 0, headG);
             mesh(cyl(.55, .55, .05, 20), mat(0x3a2a4a, .85), 0, .79, 0, headG); }
  // mặt
  const eyeM = mat(0x2a1c12, .35);
  const mkEye = x => {
    const e = new THREE.Group(); e.position.set(x, .38, .60); headG.add(e);
    const w = mesh(sph(.105, 16, 12), mat(0xffffff, .3), 0, 0, 0, e); w.scale.set(.85, 1.15, .45); w.castShadow = false;
    const p = mesh(sph(.062, 14, 10), eyeM, 0, -.01, .045, e); p.scale.set(.9, 1.25, .5); p.castShadow = false;
    const hl = mesh(sph(.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), .025, .045, .085, e); hl.castShadow = false;
    return e;
  };
  const eyeL = mkEye(-.19), eyeR = mkEye(.19);
  const browM = mat(0x3a2818, .8);
  const browL = mesh(box(.17, .035, .03), browM, -.19, .56, .62, headG);
  const browR = mesh(box(.17, .035, .03), browM, .19, .56, .62, headG);
  const nose = mesh(sph(.045, 10, 8), mat(0xf2c49b, .65), 0, .26, .64, headG); nose.castShadow = false;
  const mouth = mesh(sph(.055, 14, 10), mat(0xa05244, .6), 0, .1, .62, headG);
  mouth.scale.set(1.15, .45, .4); mouth.castShadow = false;
  const blushM = new THREE.MeshBasicMaterial({ color: 0xff9d8a, transparent: true, opacity: .55 });
  [-.33, .33].forEach(x => { const b = mesh(sph(.085, 12, 8), blushM, x, .2, .56, headG); b.scale.set(1, .65, .3); b.castShadow = false; });
  if (gia || laBut) { // râu trắng
    const rau = mesh(new THREE.ConeGeometry(.34, 1.05, 16), toc, 0, -.3, .46, headG);
    rau.rotation.x = .18; rau.scale.z = .62;
    mesh(sph(.3, 18, 14), toc, 0, -.14, .4, headG).scale.set(1.05, .8, .7);
    browL.material = browR.material = toc;
  }
  // nước mắt
  const tears = new THREE.Group(); headG.add(tears); tears.visible = false;
  const tearM = new THREE.MeshBasicMaterial({ color: 0x9fd4ff, transparent: true, opacity: .9 });
  const tearMeshes = [];
  for (let i = 0; i < 8; i++) {
    const tm = mesh(sph(.035, 8, 6), tearM, (i % 2 ? .19 : -.19), .3, .66, tears);
    tm.scale.y = 1.7; tm.castShadow = false; tearMeshes.push(tm);
  }
  // rìu (gắn vào tay phải, có thể rời ra rơi xuống sông)
  const axe = new THREE.Group();
  const handle = mesh(cyl(.035, .04, .95, 10), mat(0x8a5a33, .9), 0, 0, 0, axe);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, .16); bladeShape.quadraticCurveTo(.34, .2, .38, .02);
  bladeShape.quadraticCurveTo(.34, -.2, 0, -.2); bladeShape.lineTo(0, .16);
  const blade = mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: .055, bevelEnabled: true, bevelSize: .012, bevelThickness: .012 }),
    new THREE.MeshStandardMaterial({ color: 0xb9c4cc, roughness: .35, metalness: .75 }), .02, .34, -.03, axe);
  axe.visible = false; scene.add(axe);
  // gậy cho Bụt
  let staff = null;
  if (laBut) {
    staff = new THREE.Group();
    mesh(cyl(.035, .045, 2.3, 10), mat(0x7a5230, .9), 0, 0, 0, staff);
    mesh(sph(.09, 12, 10), mat(0xd9a83d, .4), 0, 1.2, 0, staff);
    staff.visible = false; scene.add(staff);
  }
  const glow = glowSprite('rgba(255,215,130,.9)', 3.4, 0); glow.position.y = 1.3; g.add(glow);
  return { ten, g, than, headG, armL, armR, legL, legR, eyeL, eyeR, browL, browR, mouth, tears, tearMeshes, axe, staff, glow, laBut, nu, gia, x: 0, slot: 0, xuatHien: 0 };
}

// ---------- tư thế theo cử chỉ ----------
const POSE0 = { aLx: 0, aLz: -.18, aRx: 0, aRz: .18, hX: 0, hZ: 0, bY: 0, bX: 0, kneel: 0, mY: .45, brow: 0, eye: 1 };
const POSES = [
  [/ôm đầu|sốc|hoảng/, { aLx: -2.5, aLz: -.55, aRx: -2.5, aRz: .55, hX: -.15, mY: 1.5, brow: -.5, eye: 1.25 }],
  [/quỳ|khóc|nức nở/, { kneel: 1, aLx: -.5, aRx: -.5, aLz: -.1, aRz: .1, hX: .42, mY: .8, brow: .45, eye: .55 }],
  [/cầm rìu|đốn|chặt|vung/, { aRx: -.85, aRz: .35, aLx: -.25, hX: .06 }],
  [/làm phép|phất tay|ban|hóa/, { aRx: -2.2, aRz: .7, aLx: -.6, aLz: -.7, hX: -.12, mY: .7 }],
  [/đưa|trao|tặng|chìa/, { aRx: -1.35, aRz: .12, aLx: -.3, hX: .08, mY: .65 }],
  [/lắc đầu/, { aLx: -.35, aRx: -.35, hZ: .14, hX: .18, brow: .3, eye: .8 }],
  [/gật đầu|đồng ý/, { hX: .22, mY: .7, eye: .85 }],
  [/cười|vui|mừng/, { aLz: -.5, aRz: .5, aLx: -.3, aRx: -.3, hX: -.08, mY: .95, eye: .6 }],
  [/lo|sợ|buồn|thở dài/, { aLx: -.45, aRx: -.45, aLz: -.05, aRz: .05, hX: .3, brow: .4, eye: .75 }],
  [/ngạc nhiên|ngỡ ngàng|há hốc/, { aLx: -1.1, aRx: -1.1, aLz: -.8, aRz: .8, hX: -.18, mY: 1.5, brow: -.5, eye: 1.3 }],
  [/chống nạnh|vênh|kiêu|tức|giận/, { aLz: -1.05, aRz: 1.05, aLx: .25, aRx: .25, hX: -.1, brow: .55, mY: .3 }],
  [/chỉ tay|chỉ vào/, { aRx: -1.5, aRz: .05, hX: .05, brow: .3 }],
  [/vẫy|chào/, { aRx: -2.7, aRz: .5, mY: .9, eye: .8 }],
  [/ôm|dỗ|vỗ/, { aLx: -1.0, aRx: -1.0, aLz: -.25, aRz: .25, hX: .12, mY: .6 }],
  [/cúi|lạy|xin/, { bX: .5, aLx: -.7, aRx: -.7, hX: .3, eye: .7 }],
  [/ngủ|mệt/, { hZ: .22, hX: .25, eye: .12, mY: .35 }],
  [/suy nghĩ|ngẫm/, { aRx: -1.9, aRz: -.35, hX: .2, brow: .25, eye: .8 }],
];
function poseCua(cu, loi) {
  const s = ((cu || '') + ' ' + (loi || '')).toLowerCase();
  for (const [rx, p] of POSES) if (rx.test(s)) return { ...POSE0, ...p };
  return { ...POSE0 };
}

// ---------- dòng thời gian ----------
let KB = null, NV = {}, DSNV = [], roiRiu = null, vaoLuc = {};
const out = document.createElement('canvas'); out.width = W; out.height = H;
const og = out.getContext('2d');
// tia nước + vòng sóng khi rìu rơi
const splash = new THREE.Group(); scene.add(splash);
const splashP = [];
for (let i = 0; i < 46; i++) {
  const p = mesh(sph(.035 + rnd() * .035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: .95 }), 0, -5, 0, splash);
  p.castShadow = false;
  splashP.push({ p, vx: (rnd() - .5) * 2.4, vy: 2 + rnd() * 2.2, vz: (rnd() - .5) * 1.4, d: rnd() * .12 });
}
const ripples = [];
for (let i = 0; i < 3; i++) {
  const r = new THREE.Mesh(new THREE.RingGeometry(.3, .38, 40),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  r.rotation.x = -Math.PI / 2; r.position.y = .06; scene.add(r); ripples.push(r);
}
const burst = glowSprite('rgba(255,225,150,1)', 1, 0); scene.add(burst);

window.datKB = d => {
  KB = d; NV = {}; DSNV = []; roiRiu = null; vaoLuc = {};
  const slotX = [-1.05, 1.25, 0, -2.4, 2.5, -3.4];
  const tenDs = Object.keys(d.vai || {});
  for (const c of d.cau) if (c.ten && c.ten !== 'KỂ' && !tenDs.includes(c.ten)) tenDs.push(c.ten);
  tenDs.forEach((ten, i) => {
    const nv = lamNhanVat(ten, (d.vai || {})[ten]);
    nv.slot = slotX[i % slotX.length]; nv.phase = i * 1.7;
    NV[ten] = nv; DSNV.push(nv);
    const first = d.cau.find(c => c.ten === ten);
    vaoLuc[ten] = i === 0 ? 0 : (first ? first.t0 : 0);
    if (nv.laBut) { nv.g.visible = false; if (nv.staff) nv.staff.visible = false; }
  });
  // rìu thuộc về người đầu tiên nhắc tới rìu / tiều phu
  let chu = DSNV.find(n => /tiều|rìu/.test(((d.vai || {})[n.ten] || '') + n.ten)) || DSNV[0];
  if (chu) chu.coRiu = true;
  const cauRoi = d.cau.find(c => /rơi/.test((c.loi + ' ' + (c.cu || '')).toLowerCase()) && /rìu/.test((c.loi + ' ' + (c.cu || '')).toLowerCase()));
  if (cauRoi && chu) roiRiu = { t0: cauRoi.t0 + .25, chu };
  return { nv: tenDs, T: d.T };
};

function apPose(nv, p, t, dangNoi, env) {
  const bob = Math.sin(t * 2.1 + nv.phase) * .022;
  nv.armL.sh.rotation.set(p.aLx + Math.sin(t * 1.7 + nv.phase) * .05, 0, p.aLz);
  nv.armR.sh.rotation.set(p.aRx + Math.sin(t * 1.7 + nv.phase + 1) * .05, 0, p.aRz);
  nv.headG.rotation.set(p.hX + Math.sin(t * 1.3 + nv.phase) * .03, Math.sin(t * .6 + nv.phase) * .09, p.hZ);
  nv.than.rotation.x = p.bX + p.kneel * .22;
  nv.than.position.y = -p.kneel * .52 + bob * (1 - p.kneel);
  nv.legL.rotation.x = p.kneel * -1.5; nv.legR.rotation.x = p.kneel * -1.5;
  const blink = (Math.sin(t * .9 + nv.phase * 3) > .985) ? .12 : 1;
  const eyeS = p.eye * blink;
  nv.eyeL.scale.y = nv.eyeR.scale.y = eyeS;
  nv.browL.rotation.z = p.brow * .5; nv.browR.rotation.z = -p.brow * .5;
  nv.browL.position.y = nv.browR.position.y = .56 - Math.abs(p.brow) * .05;
  const flap = dangNoi ? .35 + env * 1.5 : 0;
  nv.mouth.scale.set(1.15 - flap * .25, Math.max(.18, p.mY + flap), .4);
  const khoc = p.kneel > .5;
  nv.tears.visible = khoc;
  if (khoc) nv.tearMeshes.forEach((tm, i) => {
    const k = ((t * 1.4 + i * .37) % 1);
    tm.position.y = .3 - k * .75; tm.material.opacity = .95 * (1 - k);
  });
}

function ve(t) {
  if (!KB) return '';
  const cau = KB.cau, env = KB.env || [];
  let i = cau.findIndex(c => t >= c.t0 && t < c.t1); if (i < 0) i = t < (cau[0]?.t0 || 0) ? 0 : cau.length - 1;
  const c = cau[i], prev = cau[Math.max(0, i - 1)];
  const blend = seg(t, c.t0, c.t0 + .45);
  // nhân vật
  for (const nv of DSNV) {
    const laNguoiNoi = c.ten === nv.ten;
    const poseMoi = laNguoiNoi ? poseCua(c.cu, c.loi) : poseCua('', '');
    const poseCu = prev.ten === nv.ten ? poseCua(prev.cu, prev.loi) : poseCua('', '');
    const p = {}; for (const k in POSE0) p[k] = lerp(poseCu[k], poseMoi[k], blend);
    // vào cảnh: đi bộ từ mép vào vị trí
    const tVao = vaoLuc[nv.ten] ?? 0;
    if (nv.laBut) {
      const k = seg(t, tVao - .1, tVao + .9);
      nv.g.visible = t >= tVao - .1;
      nv.g.position.set(nv.slot, (1 - k) * .55 + Math.sin(t * 1.6) * .05 * k, -.3);
      nv.g.scale.setScalar(.55 + .45 * k);
      nv.glow.material.opacity = .75 * Math.sin(Math.min(1, k) * Math.PI) + .18 * k;
      if (nv.staff) {
        nv.staff.visible = nv.g.visible;
        nv.staff.position.set(nv.slot + .62, 1.05 + nv.g.position.y, -.15);
        nv.staff.rotation.z = .1;
      }
      if (t >= tVao - .1 && t < tVao + 1.1) {
        burst.position.set(nv.slot, 1.5, -.2);
        const bk = (t - tVao + .1) / 1.2;
        burst.scale.setScalar(1 + bk * 6); burst.material.opacity = .85 * (1 - bk);
      } else burst.material.opacity = 0;
    } else {
      const tDi = Math.max(0, tVao - 2.4), k = seg(t, tDi, tDi + 2.4);
      const x0 = nv.slot - 2.0;
      nv.g.position.x = lerp(x0, nv.slot, k);
      const dangDi = k > 0 && k < 1;
      nv.g.position.y = dangDi ? Math.abs(Math.sin(t * 7)) * .07 : 0;
      nv.g.rotation.y = dangDi ? .35 : Math.sin(t * .5 + nv.phase) * .06;
      if (dangDi) {
        nv.legL.rotation.x = Math.sin(t * 7) * .65; nv.legR.rotation.x = -Math.sin(t * 7) * .65;
        p.aLx += Math.sin(t * 7) * .4; p.aRx += -Math.sin(t * 7) * .3;
      }
    }
    if (nv.coRiu && !(roiRiu && t >= roiRiu.t0) && p.aRx > -1) p.aRx = Math.min(p.aRx, -.55);
    apPose(nv, p, t, laNguoiNoi, env[Math.floor(t * 60)] || 0);
    if (nv.g.position.y && !nv.laBut) { /* giữ nguyên */ }
    // rìu trong tay
    if (nv.coRiu) {
      const daRoi = roiRiu && t >= roiRiu.t0;
      if (!daRoi) {
        nv.axe.visible = true;
        const tay = new THREE.Vector3(); nv.armR.hand.getWorldPosition(tay);
        nv.axe.position.copy(tay).add(new THREE.Vector3(.05, .18, .12));
        nv.axe.rotation.set(.25, 0, -.5 + Math.sin(t * 1.7) * .05);
      }
    }
  }
  // rìu rơi xuống sông
  if (roiRiu) {
    const { t0, chu } = roiRiu, k = clamp((t - t0) / 1.05, 0, 1);
    if (t >= t0) {
      chu.axe.visible = k < 1;
      const x0 = chu.slot + .55, x1 = chu.slot + 1.15;
      chu.axe.position.set(lerp(x0, x1, k), lerp(1.75, .05, k * k), lerp(.25, -3.3, ease(k)));
      chu.axe.rotation.set(k * 5.5, 0, -.5 + k * 2.2);
      const ts = t - t0 - 1.05;                       // chạm nước
      splashP.forEach(s => {
        const tt = ts - s.d;
        if (tt > 0 && tt < .85) {
          s.p.position.set(x1 + s.vx * tt, .08 + s.vy * tt - 4.6 * tt * tt, -3.3 + s.vz * tt);
          s.p.material.opacity = .95 * (1 - tt / .85);
        } else s.p.position.y = -5;
      });
      ripples.forEach((r, j) => {
        const rk = clamp((ts - j * .35) / 1.8, 0, 1);
        r.position.x = x1; r.position.z = -3.3;
        r.scale.setScalar(.4 + rk * 3.2); r.material.opacity = .55 * (1 - rk) * (ts > 0 ? 1 : 0);
      });
    }
  }
  // cảnh sống: mây trôi, nước chảy, thuyền nhấp nhô, bụi bay
  clouds.forEach(cl => { cl.position.x += Math.sin(t * .05) * .001 + cl.userData.v * .004; if (cl.position.x > 22) cl.position.x = -22; });
  riverTex.offset.x = t * .018; riverTex.offset.y = Math.sin(t * .4) * .012;
  boat.position.y = .06 + Math.sin(t * 1.15) * .045; boat.rotation.z = Math.sin(t * .9) * .022;
  const dp = dust.geometry.attributes.position;
  dustBase.forEach(([x, y, z, ph], j) => dp.setXYZ(j, x + Math.sin(t * .5 + ph) * .35, y + Math.sin(t * .8 + ph * 2) * .22, z));
  dp.needsUpdate = true;
  // máy quay: theo người nói, xen toàn/cận, trôi nhẹ
  const speaker = NV[c.ten];
  const focusX = (speaker ? speaker.slot : (DSNV[0] ? DSNV[0].slot : 0)) * .55;
  const close = i % 2 === 1;
  const camMoi = { x: focusX + Math.sin(t * .22) * .3, y: close ? 1.95 : 2.2, z: close ? 5.7 : 7.4, lx: focusX, ly: 1.3 };
  const pSpeaker = NV[prev.ten];
  const pFocus = (pSpeaker ? pSpeaker.slot : (DSNV[0] ? DSNV[0].slot : 0)) * .55, pClose = (i - 1) % 2 === 1;
  const camCu = { x: pFocus, y: pClose ? 1.95 : 2.2, z: pClose ? 5.7 : 7.4, lx: pFocus, ly: 1.3 };
  const ck = i === 0 ? 1 : blend;
  camera.position.set(lerp(camCu.x, camMoi.x, ck), lerp(camCu.y, camMoi.y, ck), lerp(camCu.z, camMoi.z, ck));
  camera.lookAt(lerp(camCu.lx, camMoi.lx, ck), lerp(camCu.ly, camMoi.ly, ck), 0);
  renderer.render(scene, camera);
  // phụ đề + tiêu đề
  og.drawImage(cv, 0, 0);
  const chu = (txt, y, size, mau = '#fff') => {
    og.font = `800 ${size}px "Noto Sans","DejaVu Sans",sans-serif`;
    og.textAlign = 'center'; og.lineJoin = 'round';
    const words = txt.split(' '), lines = []; let line = '';
    for (const w of words) { if (og.measureText(line + ' ' + w).width > W * .88 && line) { lines.push(line); line = w; } else line = line ? line + ' ' + w : w; }
    if (line) lines.push(line);
    lines.forEach((L, j) => {
      og.strokeStyle = 'rgba(40,20,8,.92)'; og.lineWidth = size * .16;
      og.strokeText(L, W / 2, y + j * size * 1.22);
      og.fillStyle = mau; og.fillText(L, W / 2, y + j * size * 1.22);
    });
    return lines.length;
  };
  if (KB.ten && t < 1.5) {
    og.globalAlpha = clamp(Math.min(t / .35, (1.5 - t) / .4), 0, 1);
    chu(KB.ten.toUpperCase(), H * .16, W * .062, '#ffe9b8'); og.globalAlpha = 1;
  }
  if (c.ket) {
    chu(c.ket[0], H * .42, W * .075, '#ffe9b8');
    if (c.ket[1]) chu(c.ket[1], H * .42 + W * .1, W * .05);
  } else if (c.loi) {
    const txt = c.ten && c.ten !== 'KỂ' ? `“${c.loi}”` : c.loi;
    chu(txt, H * .855, W * .047);
  }
  return out.toDataURL('image/jpeg', .92);
}
window.ve = ve;
window.renderFrame = ve;
window.san = () => true;
