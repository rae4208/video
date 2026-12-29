// Bộ nhân vật đầu bánh bao: vẽ hoàn toàn bằng mã. Gốc toạ độ ở bàn chân, cao khoảng 470.
const DEN = '#17130f', TAU = Math.PI * 2;
const kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mem = x => { x = kep(x); return x * x * (3 - 2 * x); }, tron = (a, b, k) => a + (b - a) * k;
const nay = x => { x = kep(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
// nét cọ: to ở giữa, nhọn hai đầu
function co(g, x0, y0, cx, cy, x1, y1, w, mau = DEN) {
  const A = [], B = [], n = 14; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), L = Math.hypot(dx, dy) || 1, r = w / 2 * Math.pow(Math.sin(Math.PI * (.06 + .88 * t)), .7); A.push([x - dy / L * r, y + dx / L * r]); B.unshift([x + dy / L * r, y - dx / L * r]); }
  g.fillStyle = mau; g.beginPath(); A.concat(B).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
}
const elip = (g, x, y, a, b, f, w = 0, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), r, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = DEN; g.stroke(); } };
const duong = (g, d, f, w = 0, s = DEN) => { const p = new Path2D(d); if (f) { g.fillStyle = f; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = s; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } };
// pha hai màu hex: k=0 lấy a, k=1 lấy b (dùng cho shading gradient)
const pha = (a, b, k) => { const h = x => { x = String(x || '#888'); if (x.length === 4) x = '#' + x[1] + x[1] + x[2] + x[2] + x[3] + x[3]; return [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) || 0); }, A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const grad = (g, x0, y0, x1, y1, mau, sang = .16, toi = .3) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, pha(mau, '#ffffff', sang)); q.addColorStop(.45, mau); q.addColorStop(1, pha(mau, '#0a0a12', toi)); return q; };
// vệt bóng + sợi tóc: chạy trong toạ độ đầu (đỉnh đầu khoảng y=-140)
function bongToc(g, mau) { co(g, -84, -102, -38, -134, 28, -132, 16, 'rgba(255,255,255,.13)'); co(g, -66, -84, -28, -112, 42, -108, 8, 'rgba(255,255,255,.09)'); co(g, -100, -58, -94, -8, -86, 32, 5, 'rgba(0,0,0,.22)'); co(g, 100, -58, 94, -8, 86, 32, 5, 'rgba(0,0,0,.22)'); }
// một con mắt có tròng nâu, mí trên đậm, mí dưới mảnh; nu=1 thêm đuôi mi
function matDep(g, x, y, a, b, dx = 4, dy = 2, nu = 0, mauMat = '#4a2a18') {
  elip(g, x, y, a, b, '#fff', 5);
  g.save(); g.beginPath(); g.ellipse(x, y, a - 2, b - 2, 0, 0, TAU); g.clip();
  const r = Math.min(a, b) * .62, q = g.createRadialGradient(x + dx - r * .3, y + dy - r * .35, r * .15, x + dx, y + dy, r);
  q.addColorStop(0, pha(mauMat, '#c98a4a', .55)); q.addColorStop(.55, mauMat); q.addColorStop(1, '#140a05');
  elip(g, x + dx, y + dy, r, r * 1.08, q); elip(g, x + dx, y + dy, r * .48, r * .55, '#0d0705');
  elip(g, x + dx - r * .34, y + dy - r * .42, r * .3, r * .3, '#fff'); elip(g, x + dx + r * .38, y + dy + r * .4, r * .15, r * .15, 'rgba(255,255,255,.85)');
  g.globalAlpha = .16; elip(g, x, y - b * .72, a, b * .5, '#8a6a55'); g.globalAlpha = 1; g.restore();
  co(g, x - a, y - b * .18, x, y - b * 1.12, x + a, y - b * .18, nu ? 10 : 8); // mí trên
  if (nu) { const s = x < 6 ? -1 : 1; co(g, x + s * a * .82, y - b * .42, x + s * (a + 9), y - b * .72, x + s * (a + 15), y - b * 1.05, 7); co(g, x + s * a * .9, y - b * .05, x + s * (a + 8), y - b * .2, x + s * (a + 12), y - b * .48, 5); }
  co(g, x - a * .62, y + b * .78, x, y + b * 1.02, x + a * .62, y + b * .78, 3.5, 'rgba(90,60,45,.55)'); // mí dưới
}

const AI = {
  chutich: { da: '#fdf3e6', ao: '#23283a', tay: '#23283a', quan: '#1b1f2d', giay: '#0f0f12', toc: 'vuot', do: 'vest', cavat: '#c8202c' },
  bach: { da: '#fdf3e6', ao: '#d9763a', tay: 0, quan: '#5c6b52', dui: 1, giay: '#e8d9a8', toc: 'vuot', do: 'baloo', ban: 1 },
  troly: { da: '#fdf3e6', ao: '#7d8798', tay: '#7d8798', quan: '#4a5160', giay: '#222', toc: 'nam', do: 'vest', cavat: '#2f62b0', kinh: 1 },
  me: { da: '#fbe9d6', ao: '#8c4f8f', tay: '#8c4f8f', quan: '#26222b', giay: '#c96f3a', toc: 'bui', do: 'hoa', nu: 1 },
  ongtu: { da: '#f6dfc6', ao: '#7a5a3c', tay: '#7a5a3c', quan: '#3f352c', giay: '#caa56a', toc: 'hoi', do: 'nut', rau: 1 },
  colanh: { da: '#fdeee0', ao: '#f1b63a', tay: '#f1b63a', quan: '#30354a', giay: '#d85b6a', toc: 'non', do: 'nut', nu: 1 },
  chuno: { da: '#f3d8ba', ao: '#c3283a', tay: '#c3283a', quan: '#1f1f26', giay: '#111', toc: 'troc', do: 'hoa', bung: 1, xich: 1, kinhden: 1, rau2: 1 },
};
function tocSau(g, k) {
  if (k === 'non') duong(g, 'M-108 -40C-140 60 -118 120 -84 128L84 128C118 120 140 60 108 -40Z', '#221b18', 7);
  if (k === 'bui') { elip(g, -14, -142, 44, 38, '#3b332f', 7); co(g, -44, -158, -18, -174, 12, -166, 7, 'rgba(255,255,255,.22)'); co(g, -40, -132, -14, -120, 16, -128, 5, 'rgba(0,0,0,.3)'); }
}
function tocTruoc(g, k) {
  const T = '#1d1816';
  if (k === 'vuot') { duong(g, 'M-120 -6C-138 -108 -66 -156 12 -150C88 -150 136 -98 120 -12C106 -34 100 -56 88 -78C48 -60 -6 -64 -46 -98C-64 -72 -92 -52 -100 -30C-106 -18 -112 -8 -120 -6Z', T, 6); duong(g, 'M-16 -142C6 -176 42 -184 68 -170C44 -166 38 -156 42 -142Z', T, 6); bongToc(g, T); co(g, -64, -88, -30, -112, 18, -110, 5, 'rgba(255,255,255,.16)'); }
  if (k === 'nam') { duong(g, 'M-122 4C-140 -108 -76 -150 6 -146C88 -146 136 -98 120 4C112 -16 106 -36 100 -54C40 -66 -48 -66 -94 -52C-104 -34 -112 -12 -122 4Z', '#332a26', 6); bongToc(g, '#332a26');[-58, -18, 24, 62].forEach(x => co(g, x, -54, x + 6, -82, x + 20, -104, 5, 'rgba(255,255,255,.15)')); }
  if (k === 'bui') { duong(g, 'M-120 0C-136 -102 -74 -144 2 -140C78 -142 136 -98 120 2C106 -34 58 -80 4 -94C-52 -80 -100 -38 -120 0Z', '#3b332f', 6); bongToc(g, '#3b332f'); co(g, 4, -94, 40, -114, 80, -106, 5, 'rgba(255,255,255,.2)'); co(g, 0, -94, -38, -116, -76, -100, 5, 'rgba(255,255,255,.2)'); }
  if (k === 'hoi') { duong(g, 'M-126 -6C-140 -50 -124 -80 -104 -86C-104 -56 -110 -30 -126 -6Z', '#d8d3cb', 6); duong(g, 'M126 -6C140 -50 124 -80 104 -86C104 -56 110 -30 126 -6Z', '#d8d3cb', 6); co(g, -30, -118, 0, -150, 34, -128, 6); }
  if (k === 'troc') { co(g, -50, -100, -20, -112, 10, -108, 5, '#c79c74'); g.globalAlpha = .5; elip(g, 44, -84, 22, 10, '#fff', 0, .5); g.globalAlpha = 1; }
  if (k === 'non') { duong(g, 'M-116 -30C-90 -60 -40 -70 0 -70C40 -70 90 -60 116 -30L110 -80L-110 -80Z', '#221b18'); duong(g, 'M-196 -52L-6 -204Q0 -210 6 -204L196 -52Q100 -86 0 -86Q-100 -86 -196 -52Z', '#ecd9a0', 7);[.3, .55, .8].forEach(q => duong(g, `M${-190 * q} ${-206 + 148 * q}Q0 ${-206 + 122 * q} ${190 * q} ${-206 + 148 * q}`, 0, 3, '#b3975a')); }
}
// nét mặt. m: độ mở miệng 0..1 ; mặt nhìn sang phải
function mat(g, e, m, c, t) {
  g.save(); g.translate(6, 6); const nhay = (t % 3.1) < .11 && !['soc', 'cuoi'].includes(e), D = (a, b) => ({ x: a, y: b });
  const L = D(-44, -18), R = D(44, -18);
  const mt = (p, a, b, r, dx = 4, dy = 2) => { if (nhay) return co(g, p.x - a, p.y, p.x, p.y + 7, p.x + a, p.y, 8); matDep(g, p.x, p.y, a, b, dx, dy, c.nu, c.mat); };
  const hoc = () => { co(g, -34, 24, -54, 42, -48, 64, 4.5, 'rgba(120,75,55,.6)'); co(g, 34, 24, 54, 42, 48, 64, 4.5, 'rgba(120,75,55,.6)'); };
  const mui = () => { co(g, 2, 0, 13, 22, 1, 28, 5.5, 'rgba(90,55,40,.8)'); co(g, -6, 29, 2, 33, 10, 29, 4, 'rgba(90,55,40,.5)'); };
  let my = 58, mx = 0;
  if (e === 'vua') { // vênh váo
    for (const p of [L, R]) { if (!nhay) { g.save(); g.beginPath(); g.rect(p.x - 40, p.y - 2, 80, 42); g.clip(); matDep(g, p.x, p.y + 2, 26, 20, 8, 3, c.nu, c.mat); g.restore(); } co(g, p.x - 30, p.y - 3, p.x, p.y - 10, p.x + 30, p.y - 2, 10); }
    co(g, -76, -48, -48, -58, -18, -44, 13); co(g, 16, -54, 46, -82, 78, -62, 13); mui(); hoc();
    if (m < .12) { co(g, -24, 62, 12, 74, 44, 44, 8); co(g, 42, 40, 52, 44, 52, 54, 5); }
  } else if (e === 'soc') {
    const r = 33 + 2 * Math.sin(t * 60); mt(L, r, r + 4, 7, 0, 0); mt(R, r, r + 4, 7, 0, 0); co(g, -80, -64, -48, -90, -20, -74, 11); co(g, 18, -74, 48, -90, 78, -64, 11); g.globalAlpha = .55;[-70, -54, -38, 60, 76].forEach((x, i) => co(g, x, -104, x, -84, x, -66 + (i % 2) * 8, 5, '#3d63a8')); g.globalAlpha = 1; m = Math.max(m, .75); my = 66;
    duong(g, 'M100 -42C89 -22 89 -9 100 -9C111 -9 111 -22 100 -42Z', '#8fd0f5', 5); elip(g, 96, -20, 3, 6, 'rgba(255,255,255,.8)');
  } else if (e === 'gian') {
    mt(L, 24, 17, 8); mt(R, 24, 17, 8); co(g, -78, -66, -46, -52, -14, -30, 15); co(g, 78, -66, 46, -52, 14, -30, 15); co(g, -5, -34, -2, -46, -4, -56, 5); co(g, 5, -34, 2, -46, 4, -56, 5); mui(); hoc(); if (m < .12) co(g, -22, 68, 0, 50, 30, 68, 9);
    g.save(); g.translate(80, -88); g.scale(.8, .8); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); co(g, 6, 18, 8, 8, 18, 6, 8, '#d3222f'); } g.restore();
  } else if (e === 'ngo') { // ngơ ngác
    mt(L, 29, 31, 8, 2, 0); mt(R, 20, 21, 6, 2, 0); co(g, -78, -60, -48, -82, -18, -64, 10); co(g, 16, -42, 44, -52, 68, -40, 11); mui(); if (m < .12) { co(g, -15, 60, 0, 50, 13, 60, 7); co(g, 11, 60, 22, 68, 34, 56, 7); }
  } else if (e === 'cuoi') {
    co(g, L.x - 27, L.y + 8, L.x, L.y - 27, L.x + 27, L.y + 8, 10); co(g, R.x - 27, R.y + 8, R.x, R.y - 27, R.x + 27, R.y + 8, 10); co(g, -74, -56, -46, -72, -18, -58, 8); co(g, 18, -58, 46, -72, 72, -56, 8); mui(); m = Math.max(m, .42); g.globalAlpha = .38; elip(g, -68, 26, 19, 11, '#f08a7c'); elip(g, 68, 26, 19, 11, '#f08a7c'); g.globalAlpha = 1;
  } else if (e === 'thuong') { // ái ngại, thương hại
    mt(L, 22, 24, 11, 5, 4); mt(R, 22, 24, 11, 5, 4); co(g, -76, -46, -47, -66, -18, -68, 9); co(g, 18, -68, 47, -66, 74, -46, 9); mui(); if (m < .12) co(g, -14, 64, 0, 54, 22, 64, 7);
  } else { mt(L, 23, 25, 12); mt(R, 23, 25, 12); co(g, -74, -56, -45, -69, -17, -58, 10); co(g, 17, -58, 45, -69, 72, -56, 10); mui(); if (m < .12) co(g, -17, 60, 1, 69, 26, 58, 7.5); }
  if (m >= .12) { // miệng nói
    const a = 24 + (e === 'soc' ? 7 : 7 * (1 - m)), b = 5 + 27 * m; g.save(); g.beginPath(); g.ellipse(mx, my + 4, a, b, 0, 0, TAU); g.fillStyle = '#5d1420'; g.fill(); g.clip(); elip(g, mx + 2, my + 4 + b * .95, a * .75, b * .6, '#e0616b'); g.fillStyle = '#fff'; g.fillRect(mx - a, my + 4 - b, a * 2, Math.min(9, b * .45)); g.restore(); g.beginPath(); g.ellipse(mx, my + 4, a, b, 0, 0, TAU); g.lineWidth = 6; g.strokeStyle = DEN; g.stroke();
  }
  if (c.kinh) { g.lineWidth = 5; g.strokeStyle = '#3a2c22'; for (const p of [L, R]) { g.beginPath(); g.roundRect(p.x - 34, p.y - 27, 68, 55, 16); g.stroke(); g.globalAlpha = .14; duong(g, `M${p.x - 24} ${p.y + 20}L${p.x + 6} ${p.y - 24}L${p.x + 20} ${p.y - 24}L${p.x - 8} ${p.y + 20}Z`, '#bfe0f5'); g.globalAlpha = 1; } g.beginPath(); g.moveTo(-10, -22); g.quadraticCurveTo(0, -28, 10, -22); g.stroke(); co(g, -78, -26, -96, -30, -108, -22, 5, '#3a2c22'); co(g, 78, -26, 96, -30, 108, -22, 5, '#3a2c22'); }
  if (c.kinhden) { g.save(); g.translate(0, -6); const kg = g.createLinearGradient(0, -38, 0, 16); kg.addColorStop(0, '#2c3038'); kg.addColorStop(.5, '#0c0d10'); kg.addColorStop(1, '#1c1f26'); duong(g, 'M-86 -34L86 -34L80 4C74 20 30 20 20 2L12 -12L-12 -12L-20 2C-30 20 -74 20 -80 4Z', kg, 5); g.globalAlpha = .5; duong(g, 'M-68 -27L-44 -27L-60 6L-73 0Z', '#cfe6f5'); duong(g, 'M32 -27L56 -27L40 6L27 -1Z', '#cfe6f5'); g.globalAlpha = 1; g.restore(); co(g, -80, -52, -46, -46, -14, -34, 12); co(g, 80, -52, 46, -46, 14, -34, 12); }
  if (c.rau) { duong(g, 'M-48 44C-20 34 -6 40 0 46C8 38 28 36 50 44C34 56 16 56 0 52C-16 58 -34 56 -48 44Z', '#f1eee8', 5); duong(g, 'M-24 92C-22 146 -8 172 2 178C12 156 26 136 30 92Z', '#f1eee8', 6); }
  if (c.rau2) duong(g, 'M-14 96C-10 116 12 116 16 96C6 104 -4 104 -14 96Z', DEN, 5);
  g.restore();
}
function chi(g, x, y, a, b, side, l1, l2, wd, mau, da, tayao) { // tay hai khúc: bắp tay to, cổ tay thon, bàn tay có ngón
  const x1 = x + Math.sin(a) * l1 * side, y1 = y + Math.cos(a) * l1, x2 = x1 + Math.sin(a + b) * l2 * side, y2 = y1 + Math.cos(a + b) * l2;
  const doan = (xa, ya, xb, yb, w0, w1, s) => { const dx = xb - xa, dy = yb - ya, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; g.fillStyle = s; g.beginPath(); g.moveTo(xa + nx * w0 / 2, ya + ny * w0 / 2); g.lineTo(xb + nx * w1 / 2, yb + ny * w1 / 2); g.quadraticCurveTo(xb + dx / L * w1 * .32, yb + dy / L * w1 * .32, xb - nx * w1 / 2, yb - ny * w1 / 2); g.lineTo(xa - nx * w0 / 2, ya - ny * w0 / 2); g.quadraticCurveTo(xa - dx / L * w0 * .3, ya - dy / L * w0 * .3, xa + nx * w0 / 2, ya + ny * w0 / 2); g.fill(); };
  const tay = (w0, s) => { doan(x, y, x1, y1, w0 + 4, w0 - 3, s); doan(x1, y1, x2, y2, w0 - 3, w0 - 10, s); };
  tay(wd + 12, DEN); tay(wd, mau || da);
  if (mau) { g.globalAlpha = .22; doan(x + 3 * side, y, x1 + 3 * side, y1, wd * .42, wd * .3, '#000'); doan(x1 + 3 * side, y1, x2 + 2 * side, y2, wd * .3, wd * .2, '#000'); g.globalAlpha = 1; }
  const goc = Math.atan2(y2 - y1, x2 - x1);
  if (tayao) { elip(g, tron(x1, x2, .74), tron(y1, y2, .74), 21, 16, DEN, 0, goc); elip(g, tron(x1, x2, .74), tron(y1, y2, .74), 16, 12, tayao, 0, goc); }
  // bàn tay: lòng tay + ngón cái + hai nếp ngón
  g.save(); g.translate(x2, y2); g.rotate(goc); const hr = wd * .58;
  elip(g, 2, 0, hr + 5, hr * .86 + 5, DEN); elip(g, 2, 0, hr, hr * .86, da);
  elip(g, hr * .55, -hr * .62 * side, hr * .42 + 3, hr * .34 + 3, DEN, 0, -.6 * side); elip(g, hr * .55, -hr * .62 * side, hr * .42, hr * .34, da, 0, -.6 * side);
  co(g, hr * .72, -hr * .34, hr * .95, -hr * .1, hr * .8, hr * .2, 3, 'rgba(120,75,55,.65)'); co(g, hr * .6, hr * .3, hr * .85, hr * .42, hr * .66, hr * .66, 3, 'rgba(120,75,55,.65)');
  g.restore();
  return [x2, y2, a + b];
}
// p: {x,y,s,lat,e,m,t,tayT:[a,b],tayP:[a,b],di,nghieng,dau,cam(g,x,y,goc)}
function nguoi(g, ten, p) {
  const c = AI[ten], t = p.t || 0, s = p.s || 1, bung = c.bung ? (c.bung === 1 ? 1.32 : c.bung) : 1, m = p.m || 0; g.save(); g.translate(p.x, p.y); if (!p.bay) { g.globalAlpha = .16; elip(g, 0, 5, 104 * s * bung, 17 * s, '#1a0f14'); g.globalAlpha = .3; elip(g, 0, 3, 76 * s * bung, 12 * s, '#1a0f14'); g.globalAlpha = 1; } g.scale(s * (p.lat ? -1 : 1), s);
  if (p.xoay) { g.translate(0, -230); g.rotate(p.xoay); g.translate(0, 230); }
  const tho = Math.sin(t * 3.2) * 2.5, di = p.di || 0, w = di ? Math.sin(t * di) : 0; g.translate(0, di ? -Math.abs(Math.cos(t * di)) * 9 : 0);
  const daiToc = c.voan || ['dai', 'xoan', 'co_nu', 'dai_nam'].includes(c.toc); if (daiToc) { g.save(); g.translate(0, -90); g.rotate(p.nghieng || 0); g.translate(0, 90 - 214 + tho); g.rotate(p.dau || 0); g.translate(0, -112); g.scale(.93, .96); tocSau(g, c.toc, c); g.restore(); }
  if (c.choang) duong(g, `M-50 -208C-110 -150 -${112 + w * 8} -60 -${104 + w * 10} -14L${104 - w * 10} -14C${112 - w * 8} -60 110 -150 50 -208Z`, c.choang, 7);
  if (c.gio) { duong(g, 'M-104 -206h70v110h-70z', '#b98a4a', 7); for (let y = -190; y < -100; y += 18) co(g, -100, y, -70, y + 5, -40, y, 4, '#7d5a28'); [-92, -72, -52].forEach((x, i) => elip(g, x, -214 - (i % 2) * 10, 13, 20, '#5fa75a', 5, (i - 1) * .4)); }
  if (c.balo) { duong(g, 'M-92 -196Q-92 -214 -70 -214L70 -214Q92 -214 92 -196L88 -92Q86 -80 72 -80L-72 -80Q-86 -80 -88 -92Z', c.balo, 7); duong(g, 'M-20 -214Q0 -240 20 -214', 0, 8); }
  // chân
  for (const [sd, q] of [[-1, w], [1, -w]]) { const x0 = 25 * sd * bung, x1 = x0 + (p.chan ? p.chan[sd < 0 ? 0 : 1] : q * 42), y1 = -14 - (di ? Math.max(0, q * sd) * 15 : 0); g.lineCap = 'round'; const v = (w0, s0, k = 1, dx = 0) => { g.lineWidth = w0; g.strokeStyle = s0; g.beginPath(); g.moveTo(x0 + dx, -96); g.lineTo(tron(x0, x1, k) + dx, tron(-96, y1, k)); g.stroke(); }; v(43, DEN); v(31, c.dui ? c.da : c.quan); if (c.dui) v(31, c.quan, .4); else { v(7, pha(c.quan, '#000000', .3), .96, 8 * sd); v(3.5, pha(c.quan, '#ffffff', .22), .92, -5 * sd); }
    if (c.got || (c.nu && c.vay)) { // giày cao gót mũi nhọn
      duong(g, `M${x1 - 17} ${y1 - 16}C${x1 - 4} ${y1 - 20} ${x1 + 14} ${y1 - 14} ${x1 + 30} ${y1 - 4}C${x1 + 34} ${y1} ${x1 + 28} ${y1 + 3} ${x1 + 18} ${y1 + 3}L${x1 - 8} ${y1 + 3}L${x1 - 13} ${y1 + 13}L${x1 - 19} ${y1 + 13}L${x1 - 17} ${y1 - 4}Z`, grad(g, x1 - 18, y1 - 18, x1 + 30, y1 + 12, c.giay, .2, .25), 5);
      elip(g, x1 + 4, y1 - 13, 9, 3.5, 'rgba(255,255,255,.5)', 0, -.25);
    } else { // giày tây mũi thuôn, có vệt bóng
      duong(g, `M${x1 - 22} ${y1 - 9}C${x1 - 6} ${y1 - 15} ${x1 + 16} ${y1 - 11} ${x1 + 32} ${y1 - 3}C${x1 + 38} ${y1 + 1} ${x1 + 34} ${y1 + 7} ${x1 + 24} ${y1 + 7}L${x1 - 18} ${y1 + 7}C${x1 - 26} ${y1 + 4} ${x1 - 27} ${y1 - 4} ${x1 - 22} ${y1 - 9}Z`, grad(g, x1 - 22, y1 - 14, x1 + 34, y1 + 8, c.giay, .22, .2), 5.5);
      co(g, x1 - 8, y1 - 10, x1 + 8, y1 - 11, x1 + 24, y1 - 5, 4, 'rgba(255,255,255,.45)');
    } }
  if (c.vay) { const om = c.vayOm, x = om ? 57 : c.xoe ? 110 : c.do === 'bao' || c.do === 'giap' ? 86 : 78, d = om ? -30 : c.xoe || c.do === 'bao' || c.do === 'giap' ? -10 : -36, z = w * 12, vg = grad(g, -x, -116, x, d, c.vay, .15, .3);
    duong(g, `M-54 -114L54 -114C${om ? 58 : 72} -72 ${x} -52 ${x + z} ${d}Q0 ${d + (om ? 7 : 16)} ${-x + z} ${d}C${-x} -52 ${om ? -58 : -72} -72 -54 -114Z`, vg, 7);
    if (om) { co(g, 30, -104, 38, -66, 40 + z, d - 2, 4, 'rgba(0,0,0,.3)'); co(g, -34, -104, -40, -66, -42 + z, d - 2, 4, 'rgba(255,255,255,.14)'); duong(g, `M${8 + z} ${d + 4}L${16 + z} ${d - 26}`, 0, 4, 'rgba(0,0,0,.45)'); }
    else { [-38, -14, 14, 38].forEach((fx, i) => co(g, fx * .72, -96, fx, -62, fx * 1.28 + z, d - 3, 4.5, i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.26)')); g.globalAlpha = .2; duong(g, `M${-x + z + 4} ${d - 14}Q0 ${d + 2} ${x + z - 4} ${d - 14}L${x + z - 2} ${d - 2}Q0 ${d + 13} ${-x + z + 2} ${d - 2}Z`, '#000'); g.globalAlpha = 1; }
    if (c.vien && c.do === 'bao') co(g, 4, -88, 6, -50, 6 + z, d + 2, 13, c.vien); }
  g.save(); g.translate(0, -90); g.rotate((p.nghieng || 0) + w * .03); g.translate(0, 90);
  const vaiY = -196 + tho * .5, tt = p.tayT || [.22, .1], tp = p.tayP || [.22, .1], dw = di ? w * .5 : 0;
  const vr = (c.vaiRong || 1) * bung, sau = p.tayTruoc ? 0 : 1; if (sau) chi(g, -54 * vr, vaiY, tt[0] - dw, tt[1], -1, 56, 54, 26, c.tay, c.gang || c.da, c.do === 'bao' ? c.vien : c.do === 'vest' ? '#f4f1ea' : 0);
  // thân
  duong(g, 'M-15 -232L27 -232L22 -194Q6 -186 -10 -194Z', pha(c.da, '#c98a63', .38), 5); // cổ
  const B = `M${-58 * vr} -202Q0 -222 ${58 * vr} -202Q${64 * vr} -158 ${52 * bung} -116Q${50 * bung} -92 ${55 * bung} -80Q0 -70 ${-55 * bung} -80Q${-50 * bung} -92 ${-52 * bung} -116Q${-64 * vr} -158 ${-58 * vr} -202Z`; duong(g, B, grad(g, -62, -220, 62, -72, c.ao, .15, .3), 7); g.save(); g.clip(new Path2D(B));
  g.globalAlpha = .18; duong(g, `M${-64 * vr} -206Q${-58 * vr} -140 ${-50 * bung} -76L${-30 * bung} -76Q${-40 * bung} -150 ${-38 * vr} -214Z`, '#000'); duong(g, `M${64 * vr} -206Q${58 * vr} -140 ${50 * bung} -76L${34 * bung} -76Q${42 * bung} -150 ${40 * vr} -214Z`, '#000'); g.globalAlpha = .13; duong(g, 'M-24 -220Q4 -226 30 -218Q18 -150 14 -78L-14 -78Q-20 -150 -24 -220Z', '#fff'); g.globalAlpha = 1;
  if (c.do === 'vest') { duong(g, 'M-22 -224L6 -128L34 -224Z', grad(g, -22, -224, 34, -128, '#fbf8f1', .04, .14), 5);
    duong(g, 'M-22 -224L6 -128L-8 -118L-34 -196L-44 -210Z', pha(c.ao, '#000000', .22), 4); duong(g, 'M34 -224L6 -128L20 -118L46 -196L56 -210Z', pha(c.ao, '#000000', .22), 4); // ve áo
    co(g, -30, -202, -18, -162, -6, -126, 3.5, pha(c.ao, '#ffffff', .3)); co(g, 42, -202, 30, -162, 18, -126, 3.5, pha(c.ao, '#ffffff', .3));
    duong(g, 'M-3 -214L15 -214L12 -196L0 -196Z', pha(c.cavat, '#000000', .18), 3.5); duong(g, 'M0 -196L12 -196L16 -142L6 -128L-4 -142Z', grad(g, -4, -196, 16, -128, c.cavat, .22, .3), 3.5); co(g, 3, -190, 5, -162, 6, -140, 3, 'rgba(255,255,255,.35)');
    duong(g, 'M6 -126L6 -74', 0, 4.5); elip(g, 17, -112, 4.2, 4.2, '#e9c25a', 2.5); elip(g, 17, -92, 4.2, 4.2, '#e9c25a', 2.5);
    if (c.khanTui) duong(g, 'M-44 -168L-24 -172L-30 -156L-40 -158Z', c.khanTui, 3.5); else duong(g, 'M-42 -166l17 -4', 0, 4.5, '#e8e2d4');
    duong(g, 'M-56 -84L56 -84L56 -72L-56 -72Z', pha(c.ao, '#000000', .35)); duong(g, 'M-4 -84h20v12h-20z', 0, 3.5, '#c9a24a'); }
  if (c.do === 'baloo') { duong(g, 'M-26 -226Q4 -168 34 -226Z', c.da, 6); duong(g, 'M-58 -100l22 4l-4 20', 0, 4, '#8a4319'); g.globalAlpha = .5; elip(g, 30, -128, 15, 10, '#d8d2c6'); elip(g, -30, -150, 10, 8, '#d8d2c6'); elip(g, -8, -104, 12, 7, '#d8d2c6'); g.globalAlpha = 1; }
  if (c.do === 'hoa') { const h = c.xich ? '#f6d04a' : '#f0a9d0'; for (let i = 0; i < 14; i++) { const x = -78 + (i * 47) % 160, y = -200 + ((i * 31) % 124); for (let k = 0; k < 5; k++) elip(g, x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7, 5, 5, h); elip(g, x, y, 4, 4, '#fff'); } duong(g, 'M6 -214L6 -76', 0, 4); if (c.xich) { duong(g, 'M-22 -226L6 -168L34 -226Z', c.da, 5); duong(g, 'M-34 -214Q6 -128 46 -214', 0, 13); duong(g, 'M-34 -214Q6 -128 46 -214', 0, 7, '#ffcf33'); elip(g, 6, -160, 15, 15, '#ffcf33', 5); } }
  if (c.do === 'nut') { duong(g, 'M6 -214L6 -76', 0, 5);[-180, -148, -116].forEach(y => elip(g, 15, y, 4, 4, '#fff', 2)); duong(g, 'M-14 -216L6 -196L28 -216', 0, 5); }
  if (typeof aoThem === 'function') aoThem(g, c, bung);
  g.restore();
  const T2 = chi(g, 54 * vr, vaiY, tp[0] + dw, tp[1], 1, 56, 54, 26, c.tay, c.gang || c.da, c.do === 'bao' ? c.vien : c.do === 'vest' ? '#f4f1ea' : 0);
  if (c.dongho) { const hx = tron(54 * vr + Math.sin(tp[0] + dw) * 56, T2[0], .66), hy = tron(vaiY + Math.cos(tp[0] + dw) * 56, T2[1], .66); g.save(); g.translate(hx, hy); g.rotate(-(tp[0] + tp[1])); duong(g, 'M-10 -6h20v12h-20z', '#2b2118', 3); elip(g, 0, 0, 8.5, 8.5, '#e9c25a', 3); elip(g, 0, 0, 5.5, 5.5, '#171c28'); co(g, 0, 0, 0, -2, 2.5, -3.5, 2, '#ffd93b'); g.restore(); }
  if (c.vongtay) { const hx = tron(54 * vr + Math.sin(tp[0] + dw) * 56, T2[0], .82), hy = tron(vaiY + Math.cos(tp[0] + dw) * 56, T2[1], .82); g.strokeStyle = DEN; g.lineWidth = 6; g.beginPath(); g.ellipse(hx, hy, 10, 8, -(tp[0] + tp[1]), 0, TAU); g.stroke(); g.strokeStyle = c.vongtay; g.lineWidth = 3.5; g.beginPath(); g.ellipse(hx, hy, 10, 8, -(tp[0] + tp[1]), 0, TAU); g.stroke(); }
  if (p.cam) { g.save(); g.translate(T2[0], T2[1]); p.cam(g, T2[2]); g.restore(); }
  // đầu
  g.save(); g.translate(0, -214 + tho); g.rotate((p.dau || 0) + (m > .1 ? Math.sin(t * 17) * .018 : 0)); g.translate(0, -112 - m * 5); g.scale(.93 + m * .014, .96 - m * .012);
  if (!daiToc) tocSau(g, c.toc, c); if (c.toc !== 'non') { elip(g, -112, 14, 17, 24, pha(c.da, '#d99a72', .25), 6); elip(g, 112, 14, 15, 22, pha(c.da, '#d99a72', .25), 6); co(g, -114, 2, -106, 14, -112, 28, 3.5, 'rgba(140,85,60,.6)'); co(g, 112, 2, 106, 14, 110, 26, 3.5, 'rgba(140,85,60,.6)'); }
  const H = 'M-112 -8C-116 -88 -60 -126 4 -126C68 -126 118 -86 112 -2C110 36 98 72 68 96C40 116 -34 116 -64 100C-98 84 -110 38 -112 -8Z';
  const dg = g.createRadialGradient(-34, -66, 30, 6, 6, 190); dg.addColorStop(0, pha(c.da, '#ffffff', .34)); dg.addColorStop(.55, c.da); dg.addColorStop(1, pha(c.da, '#cf8a5f', .34)); duong(g, H, dg, 8);
  g.save(); g.clip(new Path2D(H));
  g.globalAlpha = .14; duong(g, 'M-126 -10C-108 66 -48 108 66 104L66 140L-140 140Z', '#a0522d'); g.globalAlpha = .1; elip(g, 88, 30, 44, 78, '#a0522d'); g.globalAlpha = 1;
  if (c.nu) { g.globalAlpha = .2; elip(g, -62, 34, 24, 13, '#f28b82'); elip(g, 74, 34, 24, 13, '#f28b82'); g.globalAlpha = 1; }
  if (c.ban) { g.globalAlpha = .5; elip(g, -78, 46, 15, 8, '#a8a196', 0, .4); elip(g, 80, -48, 10, 6, '#a8a196'); g.globalAlpha = 1; } g.restore();
  if (p.sau) { // quay lưng: tóc phủ kín mặt, chỉ thấy gáy + tai
    const tm = c.mau || '#211a18'; duong(g, 'M-118 -2C-124 -96 -60 -136 6 -134C74 -134 124 -92 118 2C116 52 104 96 72 112C40 126 -38 124 -72 108C-106 90 -116 44 -118 -2Z', grad(g, -110, -130, 110, 120, tm, .12, .32), 8);
    bongToc(g, tm); [-72, -36, 0, 36, 72].forEach(x => co(g, x, -104, x * 1.08, -30, x * 1.02, 62, 4.5, 'rgba(0,0,0,.3)')); co(g, -52, 96, 0, 112, 56, 94, 5, 'rgba(255,255,255,.14)');
    if (c.toc === 'bui') { elip(g, -8, -140, 42, 36, grad(g, -50, -172, 34, -108, tm, .14, .3), 7); }
  } else mat(g, p.e || 'vua', m, c, t);
  if (!p.sau) tocTruoc(g, c.toc, c);
  if (c.khuyen) [-110, 112].forEach(x => { elip(g, x, 44, 7, 10, c.khuyen, 3.5); elip(g, x - 2, 40, 2.2, 3, '#fff'); });
  if (c.tai) { elip(g, 112, 16, 7, 9, '#17171c', 3); duong(g, 'M112 24C120 62 106 94 88 122', 0, 4.5, '#e8e2d4'); elip(g, 88, 124, 5, 7, '#17171c', 3); } g.restore(); if (c.gay && !p.cam) { duong(g, `M${T2[0]} ${T2[1] - 24}L${T2[0] + 6} -2`, 0, 17); duong(g, `M${T2[0]} ${T2[1] - 24}L${T2[0] + 6} -2`, 0, 9, '#7a4a22'); elip(g, T2[0], T2[1] - 24, 15, 13, '#e8b42e', 5); }
  if (!sau) { const Q = chi(g, -54 * vr, vaiY, tt[0], tt[1], -1, 56, 54, 26, c.tay, c.gang || c.da, c.do === 'bao' ? c.vien : c.do === 'vest' ? '#f4f1ea' : 0); if (p.camT) { g.save(); g.translate(Q[0], Q[1]); p.camT(g, Q[2]); g.restore(); } }
  g.restore(); g.restore();
}
function voChuoi(g, x, y, s = 1, r = 0) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); duong(g, 'M-6 -26C-20 -10 -50 -8 -62 8C-40 12 -20 8 -6 -4C-10 10 -8 22 4 30C10 18 12 6 10 -4C24 8 44 12 62 4C48 -8 22 -10 12 -26Z', '#ffd93b', 7); duong(g, 'M-8 -24L-4 -44L10 -44L12 -24Z', '#caa02a', 6); co(g, -4, -10, -24, -2, -44, 4, 4, '#b98a1c'); co(g, 10, -10, 26, -2, 44, 2, 4, '#b98a1c'); g.restore(); }
function lon(g, x, y, s, t, lat) { g.save(); g.translate(x, y); g.globalAlpha = .28; elip(g, 0, 2, 120 * s, 14 * s, '#000'); g.globalAlpha = 1; g.scale(s * (lat ? -1 : 1), s); g.translate(0, -Math.abs(Math.sin(t * 9)) * 6); const D = '#f6a9b4';[-62, -28, 34, 66].forEach((a, i) => { duong(g, `M${a - 12} -50L${a - 11} 0L${a + 13} 0L${a + 12} -50Z`, i % 2 ? D : '#e58d9b', 7); }); elip(g, 0, -88, 104, 62, D, 8); duong(g, `M-100 -100q-26 -6 -20 -24q14 -12 20 4q2 14 -16 10`, 0, 7); g.save(); g.translate(84, -112); g.rotate(Math.sin(t * 6) * .05); duong(g, 'M-34 -36L-44 -78L-4 -52Z', '#e58d9b', 7); duong(g, 'M20 -50L42 -82L46 -36Z', '#e58d9b', 7); elip(g, 4, 0, 56, 52, D, 8); elip(g, 38, 12, 25, 21, '#ef8d9d', 7); elip(g, 31, 12, 4, 7, DEN); elip(g, 47, 12, 4, 7, DEN); elip(g, -4, -14, 7, 9, DEN); elip(g, 26, -16, 7, 9, DEN); elip(g, -6, -17, 2.5, 2.5, '#fff'); elip(g, 24, -19, 2.5, 2.5, '#fff'); co(g, 2, 32, 18, 46, 36, 38, 6); g.restore(); g.restore(); }

// tiền cảnh quay qua vai: chỉ đầu sau + vai, gốc ở bàn chân như nguoi()
function nguoiSau(g, ten, p) {
  const c = AI[ten], s = p.s || 1; g.save(); g.translate(p.x, p.y); g.scale(s * (p.lat ? -1 : 1), s);
  const tm = c.mau || (['vuot', 'nam', 'nguoc', 'cua', 'roi'].includes(c.toc) ? '#211a18' : '#2b1d16');
  duong(g, 'M-196 6C-190 -120 -120 -196 -52 -218L64 -218C132 -196 196 -118 202 6Z', grad(g, -190, -220, 200, 0, c.ao, .1, .42), 9); // vai + lưng áo
  co(g, -150, -150, -120, -70, -128, -6, 6, 'rgba(0,0,0,.3)'); co(g, 152, -150, 122, -70, 130, -6, 6, 'rgba(0,0,0,.3)');
  if (c.do === 'vest' || c.do === 'vestmo') { duong(g, 'M-44 -222L6 -188L56 -222L44 -236L6 -212L-32 -236Z', pha(c.ao, '#000000', .3), 5); duong(g, 'M-30 -230L6 -206L42 -230L34 -240L6 -222L-22 -240Z', '#f4f1ea', 4); }
  duong(g, 'M-22 -238L34 -238L28 -202Q6 -194 -16 -202Z', pha(c.da, '#c98a63', .4), 6); // gáy
  elip(g, -112, -316, 17, 24, pha(c.da, '#d99a72', .3), 6); elip(g, 112, -316, 15, 22, pha(c.da, '#d99a72', .3), 6);
  g.save(); g.translate(0, -326);
  const dai = ['dai', 'xoan', 'co_nu', 'dai_nam', 'bob', 'non'].includes(c.toc) || c.voan;
  duong(g, dai ? 'M-122 -6C-132 -100 -62 -140 6 -138C76 -138 128 -94 122 0C120 74 104 138 66 168C34 190 -34 188 -68 164C-108 134 -120 62 -122 -6Z' : 'M-118 -4C-124 -98 -60 -138 6 -136C74 -136 124 -94 118 0C116 50 102 92 70 108C40 122 -38 120 -70 104C-104 86 -116 42 -118 -4Z', grad(g, -115, -135, 115, 150, tm, .13, .34), 8);
  bongToc(g, tm); [-76, -38, 0, 38, 76].forEach(x => co(g, x, -108, x * 1.1, -24, x * 1.04, dai ? 118 : 66, 4.5, 'rgba(0,0,0,.18)'));
  if (c.toc === 'bui') { elip(g, -8, -142, 44, 38, grad(g, -52, -176, 36, -108, tm, .15, .3), 7); co(g, -40, -158, -12, -172, 18, -164, 7, 'rgba(255,255,255,.22)'); }
  if (c.tai) { elip(g, 112, -306 + 326, 7, 9, '#17171c', 3); }
  g.restore(); g.restore();
}
