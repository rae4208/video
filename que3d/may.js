// Máy vẽ "Người que 3D": canvas 2D thuần, giả 3D bằng ống bo tròn đổ bóng,
// sàn phối cảnh, khối hộp đạo cụ và camera zoom vào người đang nói.
// Giao diện giống các máy khác: window.san(), datKB(du_lieu), ve(t) -> dataURL jpeg.
// Mọi chuyển động là hàm của t (không dùng Math.random) nên vẽ lại khung nào cũng khớp.
'use strict';

// ---------- khung hình ----------
const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1080), H = +(q.get('h') || 1920), U = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const x = cv.getContext('2d');

let KB = null;          // dữ liệu phim: {ten, T, vai, env, cau:[{t0,t1,ten,loi,cu,canh,ket}]}
let DANH = [];          // danh sách nhân vật (tối đa hiện 3 người trên khung)

// ---------- tiện ích ----------
const kep = (v, a, b) => Math.max(a, Math.min(b, v));
const tron = (a, b, k) => a + (b - a) * k;
const muot = k => { k = kep(k, 0, 1); return k * k * (3 - 2 * k); };
// bỏ dấu để khớp từ khóa cảnh / cử chỉ
const khongDau = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
// số giả ngẫu nhiên theo hạt giống, ổn định giữa các khung
const hat = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function mauToi(hex, k) { // k<1 tối đi, k>1 sáng lên
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => kep(Math.round(v * k), 0, 255));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
function hcn(a, b, w, h, r) { // hình chữ nhật bo góc
  x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
}

// ---------- nhân vật ----------
const AO = ['#31517d', '#c94f6d', '#7a4fa3', '#2a8f7d', '#b07a2e', '#4a6b8a'];
const QUAN = ['#33404f', '#4a3a4f', '#3d3750', '#33463c', '#46382a', '#39404f'];
const DA = ['#f2c79b', '#eebd93', '#f6d2ac', '#e8b088'];
const TOC = ['#241a14', '#3a2418', '#151312', '#5a3a22', '#8a8a8a'];

function dungDanhSach() {
  DANH = [];
  const vai = KB.vai || {};
  let ten = Object.keys(vai).filter(t => t !== 'KỂ');
  if (!ten.length) ten = [...new Set(KB.cau.map(c => c.ten).filter(t => t !== 'KỂ'))];
  ten.forEach((t, i) => {
    const mo = khongDau(t + ' ' + (vai[t] || ''));
    const nu = /\b(co|chi|nang|vo|me|ba|gai|nu|thu ky|tieu thu|cong chua)\b/.test(mo);
    DANH.push({
      ten: t, mo: vai[t] || '', nu, i,
      ao: AO[i % AO.length], quan: QUAN[i % QUAN.length],
      da: DA[i % DA.length], toc: /gia|lao|bac/.test(mo) ? '#9a9a9a' : TOC[i % TOC.length],
      caVat: /tong tai|ceo|giam doc|chu tich|sep|doanh nhan/.test(mo),
      kinh: /kinh/.test(mo),
      pha: i * 2.13, // lệch nhịp thở / chớp mắt giữa các người
    });
  });
}

// ---------- cảnh ----------
function loaiCanh(canh) {
  const s = khongDau(canh);
  if (/van phong|cong ty|phong hop|ban lam viec|tong tai/.test(s)) return 'vanphong';
  if (/benh vien|phong kham/.test(s)) return 'benhvien';
  if (/nha hang|quan an|cafe|ca phe|tiem/.test(s)) return 'quanan';
  if (/phong ngu|giuong/.test(s)) return 'phongngu';
  if (/mua|duong pho|ngoai troi|san thuong|cong vien|ben xe/.test(s)) return 'mua';
  return 'phong';
}
const BANG_MAU = {
  phong:    { tuong1: '#3d4a6b', tuong2: '#232c44', san: '#4a3a2e', sanKe: '#5d4a38', sang: '#ffd9a0' },
  vanphong: { tuong1: '#33506e', tuong2: '#1d2f45', san: '#3c4654', sanKe: '#4e5a6b', sang: '#bfe0ff' },
  benhvien: { tuong1: '#4a6b6e', tuong2: '#2a4245', san: '#54625f', sanKe: '#67766f', sang: '#d8fff2' },
  quanan:   { tuong1: '#6b4633', tuong2: '#42291c', san: '#54402c', sanKe: '#6b5338', sang: '#ffc98a' },
  phongngu: { tuong1: '#4a3a63', tuong2: '#2c2142', san: '#463a52', sanKe: '#584a66', sang: '#e6ccff' },
  mua:      { tuong1: '#2e3d55', tuong2: '#182233', san: '#2c3542', sanKe: '#3d4959', sang: '#a8c8e8' },
};

// khối hộp giả 3D: mặt trước + mặt trên + mặt hông
function hop(a, b, w, h, sau, mau) {
  const dx = sau * 0.55, dy = -sau * 0.38;
  x.fillStyle = mauToi(mau, 0.62); // hông phải
  x.beginPath(); x.moveTo(a + w, b); x.lineTo(a + w + dx, b + dy); x.lineTo(a + w + dx, b + dy + h); x.lineTo(a + w, b + h); x.closePath(); x.fill();
  x.fillStyle = mauToi(mau, 1.28); // mặt trên
  x.beginPath(); x.moveTo(a, b); x.lineTo(a + dx, b + dy); x.lineTo(a + w + dx, b + dy); x.lineTo(a + w, b); x.closePath(); x.fill();
  const g = x.createLinearGradient(a, b, a + w, b + h);
  g.addColorStop(0, mauToi(mau, 1.1)); g.addColorStop(1, mauToi(mau, 0.82));
  x.fillStyle = g; x.fillRect(a, b, w, h);
  x.strokeStyle = 'rgba(8,10,18,.45)'; x.lineWidth = 2.5 * U; x.strokeRect(a, b, w, h);
}

function veNen(loai, t) {
  const m = BANG_MAU[loai], chan = H * 0.625; // đường chân tường / mép sàn xa
  const x0 = -W * 0.3, x1 = W * 1.3;
  // tường gradient sâu
  let g = x.createLinearGradient(0, -H * 0.1, 0, chan);
  g.addColorStop(0, m.tuong1); g.addColorStop(1, m.tuong2);
  x.fillStyle = g; x.fillRect(x0, -H * 0.1, x1 - x0, chan + H * 0.1);
  if (NEN_ANH) { // ảnh nền phủ phần tường, sàn vẽ vẫn giữ để nhân vật đứng có bóng
    x.save(); x.beginPath(); x.rect(x0, -H * 0.1, x1 - x0, chan + H * 0.1); x.clip();
    x.drawImage(NEN_ANH, -W * 0.08, -H * 0.06, W * 1.16, H * 1.16);
    x.fillStyle = 'rgba(10,12,24,.14)'; x.fillRect(x0, -H * 0.1, x1 - x0, chan + H * 0.1);
    x.restore();
  }
  // vệt sáng hắt từ cửa sổ / đèn
  g = x.createRadialGradient(W * 0.78, H * 0.2, 10, W * 0.78, H * 0.2, W * 0.85);
  g.addColorStop(0, m.sang + '55'); g.addColorStop(1, m.sang + '00');
  x.fillStyle = g; x.fillRect(x0, -H * 0.1, x1 - x0, chan + H * 0.1);
  // sàn phối cảnh: kẻ hội tụ về điểm tụ + kẻ ngang thưa dần về xa
  g = x.createLinearGradient(0, chan, 0, H * 1.1);
  g.addColorStop(0, mauToi(m.san, 0.75)); g.addColorStop(1, mauToi(m.san, 1.15));
  x.fillStyle = g; x.fillRect(x0, chan, x1 - x0, H * 1.1 - chan);
  x.strokeStyle = m.sanKe; x.lineWidth = 3 * U;
  for (let i = -6; i <= 6; i++) {
    x.beginPath(); x.moveTo(W / 2 + i * W * 0.035, chan); x.lineTo(W / 2 + i * W * 0.34, H * 1.08); x.stroke();
  }
  for (let i = 1; i <= 6; i++) {
    const yy = chan + (H * 1.08 - chan) * Math.pow(i / 6, 1.9);
    x.beginPath(); x.moveTo(x0, yy); x.lineTo(x1, yy); x.stroke();
  }
  x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(x0, chan - 3 * U, x1 - x0, 6 * U); // chân tường

  if (loai !== 'mua') { // panel tường + đèn treo trần cho đỡ trống nửa trên
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 3 * U;
    for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(W * i / 4, -H * 0.05); x.lineTo(W * i / 4, chan); x.stroke(); }
    x.beginPath(); x.moveTo(x0, H * 0.055); x.lineTo(x1, H * 0.055); x.stroke();
    for (const fx of [0.24, 0.52, 0.80]) {
      const lx = W * fx, ly = H * 0.115 + Math.sin(t * 0.7 + fx * 9) * 2 * U;
      x.strokeStyle = '#10151f'; x.lineWidth = 4 * U;
      x.beginPath(); x.moveTo(lx, -H * 0.05); x.lineTo(lx, ly); x.stroke();
      const gg = x.createRadialGradient(lx, ly + 18 * U, 4, lx, ly + 18 * U, 120 * U);
      gg.addColorStop(0, 'rgba(255,214,150,.55)'); gg.addColorStop(1, 'rgba(255,214,150,0)');
      x.fillStyle = gg; x.beginPath(); x.arc(lx, ly + 18 * U, 120 * U, 0, 7); x.fill();
      x.fillStyle = '#2a3140'; x.beginPath();
      x.moveTo(lx - 42 * U, ly + 30 * U); x.lineTo(lx + 42 * U, ly + 30 * U); x.lineTo(lx + 18 * U, ly - 6 * U); x.lineTo(lx - 18 * U, ly - 6 * U); x.closePath(); x.fill();
      x.fillStyle = '#ffd98f'; x.beginPath(); x.ellipse(lx, ly + 30 * U, 40 * U, 8 * U, 0, 0, 7); x.fill();
    }
  }
  // ----- đạo cụ theo cảnh -----
  const cuaSo = (a, b, w, h, mua) => {
    x.fillStyle = '#101826'; x.fillRect(a - 8 * U, b - 8 * U, w + 16 * U, h + 16 * U);
    const gg = x.createLinearGradient(a, b, a, b + h);
    gg.addColorStop(0, mua ? '#5a708c' : '#9fc4e8'); gg.addColorStop(1, mua ? '#33465e' : '#5f86ad');
    x.fillStyle = gg; x.fillRect(a, b, w, h);
    x.fillStyle = 'rgba(16,24,38,.55)'; // nhà xa sau kính
    for (let i = 0; i < 5; i++) { const bw = w * (0.12 + hat(i * 7 + a) * 0.14), bh = h * (0.3 + hat(i * 13 + a) * 0.45); x.fillRect(a + i * w / 5 + 4 * U, b + h - bh, bw, bh); }
    if (mua) { x.strokeStyle = 'rgba(200,225,255,.6)'; x.lineWidth = 2 * U;
      for (let i = 0; i < 26; i++) { const rx = a + hat(i * 31) * w, ry = b + ((hat(i * 17) + t * 0.55) % 1) * h;
        x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 5 * U, ry + 22 * U); x.stroke(); } }
    x.strokeStyle = '#0c1220'; x.lineWidth = 7 * U;
    x.beginPath(); x.moveTo(a + w / 2, b); x.lineTo(a + w / 2, b + h); x.moveTo(a, b + h / 2); x.lineTo(a + w, b + h / 2); x.stroke();
  };
  const cua = (a, b, w, h) => {
    x.fillStyle = '#2a1f18'; x.fillRect(a - 7 * U, b - 7 * U, w + 14 * U, h + 7 * U);
    const gg = x.createLinearGradient(a, b, a + w, b);
    gg.addColorStop(0, '#6b4a33'); gg.addColorStop(0.5, '#7d583c'); gg.addColorStop(1, '#573c29');
    x.fillStyle = gg; x.fillRect(a, b, w, h);
    x.strokeStyle = 'rgba(20,12,6,.6)'; x.lineWidth = 3 * U;
    x.strokeRect(a + w * 0.14, b + h * 0.08, w * 0.72, h * 0.36); x.strokeRect(a + w * 0.14, b + h * 0.54, w * 0.72, h * 0.38);
    x.fillStyle = '#e8c877'; x.beginPath(); x.arc(a + w * 0.86, b + h * 0.52, 7 * U, 0, 7); x.fill();
  };
  const tranh = (a, b, w, h, mau) => {
    x.fillStyle = '#17120c'; x.fillRect(a - 6 * U, b - 6 * U, w + 12 * U, h + 12 * U);
    const gg = x.createLinearGradient(a, b, a, b + h);
    gg.addColorStop(0, mauToi(mau, 1.3)); gg.addColorStop(1, mauToi(mau, 0.7));
    x.fillStyle = gg; x.fillRect(a, b, w, h);
    x.fillStyle = 'rgba(255,240,200,.85)'; x.beginPath(); x.arc(a + w * 0.72, b + h * 0.3, w * 0.11, 0, 7); x.fill();
    x.fillStyle = 'rgba(10,16,26,.55)'; x.beginPath();
    x.moveTo(a, b + h); x.lineTo(a + w * 0.38, b + h * 0.45); x.lineTo(a + w * 0.62, b + h * 0.72); x.lineTo(a + w * 0.82, b + h * 0.5); x.lineTo(a + w, b + h); x.closePath(); x.fill();
  };
  const den = (a, b, cao) => {
    x.strokeStyle = '#141a26'; x.lineWidth = 7 * U;
    x.beginPath(); x.moveTo(a, b); x.lineTo(a, b - cao); x.stroke();
    const gg = x.createRadialGradient(a, b - cao, 4, a, b - cao, 150 * U);
    gg.addColorStop(0, 'rgba(255,214,150,.75)'); gg.addColorStop(1, 'rgba(255,214,150,0)');
    x.fillStyle = gg; x.beginPath(); x.arc(a, b - cao, 150 * U, 0, 7); x.fill();
    x.fillStyle = '#f4c87a'; x.beginPath();
    x.moveTo(a - 34 * U, b - cao + 26 * U); x.lineTo(a + 34 * U, b - cao + 26 * U); x.lineTo(a + 20 * U, b - cao - 26 * U); x.lineTo(a - 20 * U, b - cao - 26 * U); x.closePath(); x.fill();
  };
  const cay = (a, b, s) => {
    hop(a - 26 * U * s, b - 44 * U * s, 52 * U * s, 44 * U * s, 16 * U * s, '#8a4a38');
    x.strokeStyle = '#3d2c1c'; x.lineWidth = 7 * U * s;
    x.beginPath(); x.moveTo(a, b - 40 * U * s); x.lineTo(a, b - 110 * U * s); x.stroke();
    for (let i = 0; i < 7; i++) {
      const goc = -Math.PI / 2 + (i - 3) * 0.42 + Math.sin(t * 1.1 + i) * 0.03;
      const lx = a + Math.cos(goc) * 78 * U * s, ly = b - 105 * U * s + Math.sin(goc) * 78 * U * s;
      x.strokeStyle = i % 2 ? '#2e7d4f' : '#3a9d63'; x.lineWidth = 11 * U * s; x.lineCap = 'round';
      x.beginPath(); x.moveTo(a, b - 105 * U * s); x.quadraticCurveTo(a + Math.cos(goc) * 45 * U * s, b - 105 * U * s + Math.sin(goc) * 45 * U * s - 14 * U * s, lx, ly); x.stroke();
    }
  };

  if (loai === 'vanphong') {
    cuaSo(W * 0.60, H * 0.10, W * 0.34, H * 0.34, true);
    tranh(W * 0.06, H * 0.12, W * 0.20, H * 0.15, '#31517d');
    hop(W * 0.30, H * 0.565, W * 0.42, H * 0.085, 46 * U, '#4a3626'); // bàn làm việc
    hop(W * 0.44, H * 0.50, W * 0.13, H * 0.062, 8 * U, '#1c2432');   // màn hình
    x.fillStyle = '#7fb4e0'; x.fillRect(W * 0.452, H * 0.508, W * 0.106, H * 0.046);
    cay(W * 0.10, H * 0.68, 1.0); den(W * 0.93, H * 0.70, H * 0.20);
  } else if (loai === 'mua') {
    x.fillStyle = 'rgba(12,18,30,.8)'; // dãy nhà xa
    for (let i = 0; i < 7; i++) { const bw = W * (0.13 + hat(i * 3) * 0.08), bh = H * (0.22 + hat(i * 11) * 0.22);
      x.fillRect(-W * 0.05 + i * W * 0.16, chan - bh, bw, bh);
      x.fillStyle = 'rgba(255,214,150,.8)';
      for (let j = 0; j < 8; j++) if (hat(i * 41 + j * 7) > 0.45) x.fillRect(-W * 0.05 + i * W * 0.16 + 12 * U + hat(j * 3 + i) * (bw - 30 * U), chan - bh + 16 * U + j * bh / 9, 11 * U, 14 * U);
      x.fillStyle = 'rgba(12,18,30,.8)'; }
    den(W * 0.08, H * 0.72, H * 0.26); den(W * 0.94, H * 0.72, H * 0.26);
    for (let i = 0; i < 5; i++) { // vũng nước loang sáng
      const px = W * (0.12 + hat(i * 23) * 0.76), py = H * (0.70 + hat(i * 29) * 0.22), pr = (40 + hat(i * 7) * 70) * U;
      x.fillStyle = 'rgba(150,190,230,.20)'; x.beginPath(); x.ellipse(px, py, pr, pr * 0.24, 0, 0, 7); x.fill(); }
  } else if (loai === 'benhvien') {
    cua(W * 0.05, H * 0.16, W * 0.17, H * 0.42);
    cuaSo(W * 0.66, H * 0.11, W * 0.28, H * 0.28, false);
    hop(W * 0.34, H * 0.575, W * 0.36, H * 0.07, 40 * U, '#cfd8d4'); // giường / bàn khám
    hop(W * 0.34, H * 0.535, W * 0.13, H * 0.045, 34 * U, '#eef4f1');
    x.fillStyle = '#c94f4f'; const cx = W * 0.44, cy = H * 0.20; // dấu thập đỏ
    x.fillRect(cx - 9 * U, cy - 30 * U, 18 * U, 60 * U); x.fillRect(cx - 30 * U, cy - 9 * U, 60 * U, 18 * U);
  } else if (loai === 'quanan') {
    cuaSo(W * 0.05, H * 0.11, W * 0.30, H * 0.30, false);
    tranh(W * 0.68, H * 0.12, W * 0.22, H * 0.16, '#8a5a2e');
    hop(W * 0.32, H * 0.585, W * 0.38, H * 0.075, 44 * U, '#5d4030'); // bàn ăn
    hop(W * 0.24, H * 0.60, W * 0.07, H * 0.09, 20 * U, '#4a3325');   // ghế
    hop(W * 0.74, H * 0.60, W * 0.07, H * 0.09, 20 * U, '#4a3325');
    den(W * 0.92, H * 0.70, H * 0.22); cay(W * 0.08, H * 0.68, 0.9);
  } else if (loai === 'phongngu') {
    cuaSo(W * 0.64, H * 0.10, W * 0.30, H * 0.32, false);
    tranh(W * 0.08, H * 0.12, W * 0.20, H * 0.15, '#7a4fa3');
    hop(W * 0.26, H * 0.575, W * 0.50, H * 0.085, 48 * U, '#5a4a6e'); // giường
    hop(W * 0.26, H * 0.535, W * 0.16, H * 0.05, 40 * U, '#e8e2f2');
    hop(W * 0.42, H * 0.555, W * 0.34, H * 0.045, 44 * U, '#7a5a8a');
    den(W * 0.10, H * 0.70, H * 0.20);
  } else { // phòng mặc định
    cua(W * 0.045, H * 0.15, W * 0.18, H * 0.44);
    cuaSo(W * 0.68, H * 0.10, W * 0.27, H * 0.30, false);
    tranh(W * 0.36, H * 0.12, W * 0.24, H * 0.17, '#2a8f7d');
    hop(W * 0.30, H * 0.585, W * 0.42, H * 0.08, 42 * U, '#54456e'); // sofa
    hop(W * 0.30, H * 0.53, W * 0.42, H * 0.07, 30 * U, '#463a5e');
    den(W * 0.93, H * 0.70, H * 0.21); cay(W * 0.13, H * 0.69, 0.95);
  }

  if (loai === 'mua') { // mưa rơi toàn khung
    x.strokeStyle = 'rgba(190,220,255,.45)'; x.lineWidth = 2.4 * U; x.lineCap = 'round';
    for (let i = 0; i < 130; i++) {
      const rx = -W * 0.1 + hat(i * 37) * W * 1.2, ry = ((hat(i * 53) + t * (0.55 + hat(i) * 0.3)) % 1) * H;
      x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 7 * U, ry + 30 * U); x.stroke();
    }
  }
  // hạt bụi / đốm sáng trôi cho có chiều sâu
  for (let i = 0; i < 26; i++) {
    const px = hat(i * 61) * W + Math.sin(t * 0.24 + i * 1.7) * 16 * U;
    const py = H * 0.08 + hat(i * 71) * H * 0.6 + Math.cos(t * 0.19 + i) * 12 * U;
    x.fillStyle = `rgba(255,240,210,${0.05 + hat(i * 3) * 0.10})`;
    x.beginPath(); x.arc(px, py, (1.6 + hat(i * 5) * 2.6) * U, 0, 7); x.fill();
  }
}

// ---------- vẽ một người que 3D ----------
// ống bo tròn có đổ bóng: viền tối + thân màu + vệt sáng lệch về phía đèn + vệt tối phía khuất
function ong(a, b, c, d, w, mau) {
  x.lineCap = 'round';
  const duong = (dx, dy, ww, style) => {
    x.strokeStyle = style; x.lineWidth = ww;
    x.beginPath(); x.moveTo(a + dx, b + dy); x.lineTo(c + dx, d + dy); x.stroke();
  };
  duong(0, 0, w + 5 * U, 'rgba(10,12,20,.85)');
  duong(0, 0, w, mau);
  duong(w * 0.20, w * 0.10, w * 0.46, mauToi(mau, 0.82));        // bóng phía khuất
  duong(-w * 0.22, -w * 0.08, w * 0.34, mauToi(mau, 1.38));      // vệt sáng
}
const tay = (vai, khuyu, co, w, mau) => { ong(vai[0], vai[1], khuyu[0], khuyu[1], w, mau); ong(khuyu[0], khuyu[1], co[0], co[1], w * 0.88, mau); };
const chanVe = (hong, goi, co, w, mau) => { ong(hong[0], hong[1], goi[0], goi[1], w, mau); ong(goi[0], goi[1], co[0], co[1], w * 0.86, mau); };

function cuChi(cu) {
  const s = khongDau(cu);
  if (/om mat|che mat|boc mat/.test(s)) return 'ommat';
  if (/quy/.test(s)) return 'quy';
  if (/quay (di|lung|mat)|bo di/.test(s)) return 'quaydi';
  if (/chi|chi tay|chi vao/.test(s)) return 'chi';
  if (/gio tay|dua tay len|vay tay/.test(s)) return 'giotay';
  if (/khoanh tay/.test(s)) return 'khoanh';
  if (/lac dau/.test(s)) return 'lacdau';
  if (/gat/.test(s)) return 'gatdau';
  if (/tat|danh|dam|day/.test(s)) return 'tat';
  if (/khoc|nuoc mat/.test(s)) return 'khoc';
  if (/cuoi|cuoi lon/.test(s)) return 'cuoi';
  if (/om\b|om chat|vo vai|nam tay/.test(s)) return 'om';
  if (/dua|trao|chia tay/.test(s)) return 'dua';
  if (/run|so hai|hoang/.test(s)) return 'run';
  return '';
}

function veNguoi(nv, px, matDat, cao, t, trang) {
  // trang: {noi:0/1, cu:'chi'..., k:0..1 độ vào cử chỉ, huong:-1/1 phía người đối diện, mieng:0..1, nhin:-1..1}
  const ch = cao, R = ch * 0.140;
  const nhun = trang.noi ? Math.abs(Math.sin(t * 6.4 + nv.pha)) * ch * 0.013 : 0;
  const tho = Math.sin(t * 1.7 + nv.pha) * 2.2 * U;
  const lac = Math.sin(t * 0.9 + nv.pha) * 3 * U + (trang.cu === 'run' ? Math.sin(t * 26) * 2.4 * U * trang.k : 0);
  const gx = px + lac, gy = matDat - nhun;
  const k = trang.k, dir = trang.huong || 1;

  // bóng đổ ellipse dưới chân
  x.fillStyle = 'rgba(5,8,14,.42)';
  x.beginPath(); x.ellipse(px, matDat + 8 * U, ch * 0.21 * (1 - nhun / ch), ch * 0.038, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(5,8,14,.25)';
  x.beginPath(); x.ellipse(px, matDat + 8 * U, ch * 0.30 * (1 - nhun / ch), ch * 0.055, 0, 0, 7); x.fill();

  // khung xương (tọa độ tuyệt đối)
  let hongY = gy - ch * 0.380;
  if (trang.cu === 'quy') hongY = tron(hongY, gy - ch * 0.19, k);
  const vaiY = hongY - ch * 0.270 + tho - (trang.noi ? Math.sin(t * 6.4 + nv.pha) * 2 * U : 0);
  let dauX = gx, dauY = vaiY - R * 0.92, dauNghieng = Math.sin(t * 0.8 + nv.pha) * 0.035;
  if (trang.noi) dauNghieng += Math.sin(t * 3.1 + nv.pha) * 0.05;
  if (trang.cu === 'lacdau') dauNghieng += Math.sin(t * 8.5) * 0.20 * k;
  if (trang.cu === 'gatdau') { dauY += Math.abs(Math.sin(t * 5.2)) * R * 0.22 * k; dauNghieng += Math.sin(t * 5.2) * 0.08 * k; }
  if (trang.cu === 'ommat' || trang.cu === 'khoc' || trang.cu === 'quy') { dauY += R * 0.30 * k; dauNghieng += 0.10 * k * dir; }
  if (trang.cu === 'cuoi') { dauY -= R * 0.10 * k; dauNghieng -= 0.12 * k; }
  if (trang.cu === 'quaydi') { dauX += -dir * R * 0.46 * k; dauNghieng += -dir * 0.14 * k; }

  const vaiW = ch * 0.100;
  const vaiT = [gx - vaiW, vaiY + ch * 0.02], vaiP = [gx + vaiW, vaiY + ch * 0.02];
  // cổ tay mặc định: buông, đung đưa; người nói thì một tay vung theo nhịp
  const vung = Math.sin(t * (trang.noi ? 5.4 : 1.7) + nv.pha);
  let coT = [gx - ch * 0.170, hongY + ch * 0.03 + Math.sin(t * 1.7 + nv.pha) * 4 * U];
  let coP = [gx + ch * 0.170, hongY + ch * 0.03 - Math.sin(t * 1.7 + nv.pha) * 4 * U];
  if (trang.noi && !trang.cu) {
    const tayNoi = dir > 0 ? 'P' : 'T';
    const w = [gx + dir * ch * (0.24 + vung * 0.045), vaiY + ch * (0.16 - Math.abs(vung) * 0.07)];
    if (tayNoi === 'P') coP = w; else coT = w;
  }
  // cổ tay theo cử chỉ
  const dich = {
    chi:    dir > 0 ? [null, [gx + ch * 0.32, vaiY + ch * 0.015]] : [[gx - ch * 0.32, vaiY + ch * 0.015], null],
    giotay: dir > 0 ? [null, [gx + ch * 0.27 + Math.sin(t * 7) * ch * 0.035, vaiY - ch * 0.40]] : [[gx - ch * 0.27 + Math.sin(t * 7) * ch * 0.035, vaiY - ch * 0.40], null],
    ommat:  [[dauX - R * 0.42, dauY + R * 0.18], [dauX + R * 0.42, dauY + R * 0.18]],
    khoc:   [[dauX - R * 0.55, dauY + R * 0.55], [dauX + R * 0.55, dauY + R * 0.55]],
    khoanh: [[gx + ch * 0.13, vaiY + ch * 0.17], [gx - ch * 0.13, vaiY + ch * 0.205]],
    quaydi: [[gx + ch * 0.12, vaiY + ch * 0.17], [gx - ch * 0.12, vaiY + ch * 0.205]],
    quy:    [[gx - ch * 0.05, hongY + ch * 0.02], [gx + ch * 0.05, hongY + ch * 0.02]],
    om:     [[gx + dir * ch * 0.20, vaiY + ch * 0.13], [gx + dir * ch * 0.26, vaiY + ch * 0.20]],
    dua:    dir > 0 ? [null, [gx + ch * 0.36, vaiY + ch * 0.20]] : [[gx - ch * 0.36, vaiY + ch * 0.20], null],
    tat:    dir > 0 ? [null, [gx + dir * ch * (0.30 + Math.sin(t * 9) * 0.13), vaiY - ch * 0.05 + Math.cos(t * 9) * ch * 0.06]]
                    : [[gx + dir * ch * (0.30 + Math.sin(t * 9) * 0.13), vaiY - ch * 0.05 + Math.cos(t * 9) * ch * 0.06], null],
    cuoi:   [[gx - ch * 0.24, hongY - ch * 0.02], [gx + ch * 0.24, hongY - ch * 0.02]],
  }[trang.cu];
  if (dich && k > 0) {
    if (dich[0]) coT = [tron(coT[0], dich[0][0], k), tron(coT[1], dich[0][1], k)];
    if (dich[1]) coP = [tron(coP[0], dich[1][0], k), tron(coP[1], dich[1][1], k)];
  }
  const khuyu = (vai, co, ben) => [(vai[0] + co[0]) / 2 + ben * ch * 0.045, (vai[1] + co[1]) / 2 + ch * 0.055];
  const khT = khuyu(vaiT, coT, -1), khP = khuyu(vaiP, coP, 1);

  // chân
  const dung = ch * 0.092;
  let goiT = [gx - dung, (hongY + gy) / 2], coChanT = [gx - dung * 1.15, gy];
  let goiP = [gx + dung, (hongY + gy) / 2], coChanP = [gx + dung * 1.15, gy];
  if (trang.cu === 'quy' && k > 0) { // một gối chạm đất, chân kia chống
    goiP = [tron(goiP[0], gx + ch * 0.10, k), tron(goiP[1], gy - ch * 0.015, k)];
    coChanP = [tron(coChanP[0], gx + ch * 0.02, k), tron(coChanP[1], gy - ch * 0.01, k)];
    goiT = [tron(goiT[0], gx - ch * 0.16, k), tron(goiT[1], gy - ch * 0.16, k)];
    coChanT = [tron(coChanT[0], gx - ch * 0.17, k), gy];
  }
  const wChan = ch * 0.066, wTay = ch * 0.050;
  const giay = (c, ben) => {
    x.fillStyle = '#171b24'; x.beginPath();
    x.ellipse(c[0] + ben * ch * 0.028, c[1] - ch * 0.012, ch * 0.062, ch * 0.026, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.20)'; x.beginPath();
    x.ellipse(c[0] + ben * ch * 0.028 - ch * 0.02, c[1] - ch * 0.026, ch * 0.03, ch * 0.010, -0.3, 0, 7); x.fill();
  };
  const banTay = c => {
    const g = x.createRadialGradient(c[0] - 4 * U, c[1] - 5 * U, 2, c[0], c[1], ch * 0.040);
    g.addColorStop(0, mauToi(nv.da, 1.12)); g.addColorStop(1, mauToi(nv.da, 0.82));
    x.fillStyle = g; x.strokeStyle = 'rgba(10,12,20,.7)'; x.lineWidth = 2.5 * U;
    x.beginPath(); x.arc(c[0], c[1], ch * 0.038, 0, 7); x.fill(); x.stroke();
  };

  // tay xa -> chân -> thân -> tay gần -> đầu
  tay(vaiT, khT, coT, wTay, mauToi(nv.ao, 0.88)); banTay(coT);
  chanVe([gx - ch * 0.05, hongY], goiT, coChanT, wChan, mauToi(nv.quan, 0.9));
  chanVe([gx + ch * 0.05, hongY], goiP, coChanP, wChan, nv.quan);
  giay(coChanT, -1); giay(coChanP, 1);
  ong(gx, vaiY, gx, hongY + ch * 0.02, ch * 0.190, nv.ao); // thân áo ống to
  if (nv.nu) { // váy xòe ở hông cho vai nữ
    x.fillStyle = mauToi(nv.ao, 0.80); x.strokeStyle = 'rgba(10,12,20,.6)'; x.lineWidth = 2.5 * U;
    x.beginPath(); x.moveTo(gx - ch * 0.085, hongY - ch * 0.10); x.lineTo(gx + ch * 0.085, hongY - ch * 0.10);
    x.lineTo(gx + ch * 0.145, hongY + ch * 0.075); x.lineTo(gx - ch * 0.145, hongY + ch * 0.075); x.closePath(); x.fill(); x.stroke();
  } else { // thắt lưng
    x.fillStyle = '#171b24'; x.beginPath(); x.ellipse(gx, hongY - ch * 0.045, ch * 0.088, ch * 0.020, 0, 0, 7); x.fill();
    x.fillStyle = '#e8c877'; x.fillRect(gx - ch * 0.016, hongY - ch * 0.062, ch * 0.032, ch * 0.034);
  }
  // cổ áo + cà vạt / cổ tròn
  x.fillStyle = mauToi(nv.ao, 0.7);
  x.beginPath(); x.ellipse(gx, vaiY + ch * 0.012, ch * 0.075, ch * 0.028, 0, 0, Math.PI); x.fill();
  if (nv.caVat) {
    x.fillStyle = '#8e2434'; x.beginPath();
    x.moveTo(gx - ch * 0.020, vaiY + ch * 0.02); x.lineTo(gx + ch * 0.020, vaiY + ch * 0.02);
    x.lineTo(gx + ch * 0.013, vaiY + ch * 0.20); x.lineTo(gx, vaiY + ch * 0.245); x.lineTo(gx - ch * 0.013, vaiY + ch * 0.20);
    x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.85)'; // sơ mi trắng hai bên cà vạt
    x.beginPath(); x.moveTo(gx - ch * 0.055, vaiY); x.lineTo(gx - ch * 0.018, vaiY + ch * 0.02); x.lineTo(gx - ch * 0.04, vaiY + ch * 0.09); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(gx + ch * 0.055, vaiY); x.lineTo(gx + ch * 0.018, vaiY + ch * 0.02); x.lineTo(gx + ch * 0.04, vaiY + ch * 0.09); x.closePath(); x.fill();
  } else {
    x.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(gx, vaiY + ch * (0.09 + i * 0.075), 3.4 * U, 0, 7); x.fill(); }
  }
  tay(vaiP, khP, coP, wTay, nv.ao); banTay(coP);
  ong(gx, vaiY - ch * 0.01, dauX, dauY + R * 0.72, ch * 0.062, nv.da); // cổ

  // ----- đầu tròn to -----
  x.save(); x.translate(dauX, dauY); x.rotate(dauNghieng);
  if (nv.nu) { // tóc dài hai bên vai
    x.fillStyle = nv.toc;
    for (const ben of [-1, 1]) {
      x.beginPath();
      x.ellipse(ben * R * 0.88, R * 0.42, R * 0.34, R * 0.95, ben * 0.10, 0, 7); x.fill();
    }
  }
  for (const ben of [-1, 1]) { // tai
    x.fillStyle = mauToi(nv.da, 0.92); x.strokeStyle = 'rgba(10,12,20,.55)'; x.lineWidth = 2.5 * U;
    x.beginPath(); x.arc(ben * R * 0.98, R * 0.08, R * 0.17, 0, 7); x.fill(); x.stroke();
  }
  let g = x.createRadialGradient(-R * 0.38, -R * 0.42, R * 0.15, 0, 0, R * 1.25);
  g.addColorStop(0, mauToi(nv.da, 1.14)); g.addColorStop(0.65, nv.da); g.addColorStop(1, mauToi(nv.da, 0.76));
  x.fillStyle = g; x.strokeStyle = 'rgba(10,12,20,.8)'; x.lineWidth = 3.5 * U;
  x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); x.stroke();
  // tóc trên đỉnh
  x.fillStyle = nv.toc; x.beginPath();
  if (nv.nu) {
    x.arc(0, -R * 0.10, R * 1.0, Math.PI * 1.02, Math.PI * 1.98);
    x.quadraticCurveTo(R * 0.45, -R * 0.62, 0, -R * 0.52);
    x.quadraticCurveTo(-R * 0.5, -R * 0.66, -R * 0.99, -R * 0.16);
  } else {
    x.arc(0, -R * 0.16, R * 0.99, Math.PI * 1.04, Math.PI * 1.96);
    x.quadraticCurveTo(R * 0.3, -R * 0.78, -R * 0.1, -R * 0.72);
    x.quadraticCurveTo(-R * 0.62, -R * 0.80, -R * 0.98, -R * 0.30);
  }
  x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.16)'; // bóng tóc
  x.beginPath(); x.ellipse(-R * 0.36, -R * 0.72, R * 0.34, R * 0.13, -0.5, 0, 7); x.fill();

  // mặt: quay đi thì dồn nét về phía quay, mắt nhìn theo người đối diện
  const lech = (trang.cu === 'quaydi' ? -dir * 0.46 * k : 0) + (trang.nhin || 0) * 0.10;
  const matY = R * 0.02, matDX = R * 0.37;
  const chop = ((t + nv.pha) % 3.4) < 0.11 ? 0.12 : 1; // chớp mắt
  const gian = trang.gian || 0;
  for (const ben of [-1, 1]) {
    const ex = ben * matDX + lech * R;
    x.fillStyle = '#fff'; x.strokeStyle = 'rgba(10,12,20,.65)'; x.lineWidth = 2.2 * U;
    x.beginPath(); x.ellipse(ex, matY, R * 0.155, R * 0.19 * chop, 0, 0, 7); x.fill(); x.stroke();
    if (chop > 0.5) {
      x.fillStyle = '#1c1410';
      x.beginPath(); x.arc(ex + (trang.nhin || 0) * R * 0.055, matY + R * 0.02, R * 0.075, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(ex + (trang.nhin || 0) * R * 0.055 - R * 0.028, matY - R * 0.02, R * 0.026, 0, 7); x.fill();
    }
    // lông mày: giận thì chúc xuống giữa, buồn thì xếch lên
    const buon = (trang.cu === 'khoc' || trang.cu === 'ommat' || trang.cu === 'quy') ? 1 : 0;
    x.strokeStyle = mauToi(nv.toc, 0.9); x.lineWidth = R * 0.055; x.lineCap = 'round';
    const by = matY - R * 0.30;
    x.beginPath();
    x.moveTo(ex - ben * R * 0.15, by + (gian * R * 0.10 - buon * R * 0.05));
    x.lineTo(ex + ben * R * 0.16, by - (gian * R * 0.03 + buon * R * 0.09));
    x.stroke();
  }
  if (nv.kinh) {
    x.strokeStyle = '#141a26'; x.lineWidth = 3.4 * U;
    for (const ben of [-1, 1]) { x.beginPath(); x.arc(ben * matDX + lech * R, matY, R * 0.23, 0, 7); x.stroke(); }
    x.beginPath(); x.moveTo(-matDX + R * 0.23 + lech * R, matY); x.lineTo(matDX - R * 0.23 + lech * R, matY); x.stroke();
  }
  // mũi + má hồng
  x.strokeStyle = 'rgba(120,70,40,.75)'; x.lineWidth = 2.6 * U; x.lineCap = 'round';
  x.beginPath(); x.moveTo(lech * R + R * 0.03, matY + R * 0.16); x.quadraticCurveTo(lech * R + R * 0.10, matY + R * 0.30, lech * R, matY + R * 0.34); x.stroke();
  if (nv.nu) for (const ben of [-1, 1]) {
    x.fillStyle = 'rgba(240,120,140,.38)';
    x.beginPath(); x.ellipse(ben * R * 0.62 + lech * R, R * 0.34, R * 0.17, R * 0.10, 0, 0, 7); x.fill();
  }
  // miệng: mở theo nhịp tiếng khi nói, còn lại cười / mếu theo cử chỉ
  const miengY = R * 0.52, mo = trang.noi ? kep(trang.mieng, 0, 1) : 0;
  if (mo > 0.08 || trang.cu === 'cuoi') {
    const caoMieng = R * (0.10 + (trang.cu === 'cuoi' ? 0.30 * k : mo * 0.34));
    x.fillStyle = '#6e2430'; x.strokeStyle = 'rgba(60,16,22,.8)'; x.lineWidth = 2.4 * U;
    x.beginPath(); x.ellipse(lech * R, miengY, R * 0.20, caoMieng, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#e88a96'; x.beginPath(); x.ellipse(lech * R, miengY + caoMieng * 0.45, R * 0.13, caoMieng * 0.42, 0, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.fillRect(lech * R - R * 0.17, miengY - caoMieng, R * 0.34, caoMieng * 0.4);
  } else {
    const meo = (trang.cu === 'khoc' || trang.cu === 'ommat' || trang.cu === 'quy' || trang.cu === 'quaydi') ? -1 : 1;
    x.strokeStyle = '#7a3a30'; x.lineWidth = R * 0.05; x.lineCap = 'round';
    x.beginPath(); x.arc(lech * R, miengY - meo * R * 0.10, R * 0.20, meo > 0 ? 0.25 : Math.PI + 0.35, meo > 0 ? Math.PI - 0.25 : Math.PI * 2 - 0.35); x.stroke();
  }
  if (trang.cu === 'khoc' && k > 0.3) { // giọt nước mắt rơi
    x.fillStyle = 'rgba(150,205,255,.9)';
    for (const ben of [-1, 1]) {
      const roi = ((t * 0.9 + (ben > 0 ? 0.5 : 0)) % 1);
      x.beginPath(); x.ellipse(ben * matDX + lech * R, matY + R * (0.25 + roi * 0.85), R * 0.055, R * 0.09, 0, 0, 7); x.fill();
    }
  }
  x.restore();
  if ((trang.cu === 'ommat' || trang.cu === 'khoc') && k > 0.25) { banTay(coT); banTay(coP); }
}

// ---------- phụ đề / chữ ----------
function bocChu(chu, rongToiDa) {
  const tu = chu.split(/\s+/), dong = []; let hien = '';
  for (const w of tu) {
    const thu = hien ? hien + ' ' + w : w;
    if (x.measureText(thu).width > rongToiDa && hien) { dong.push(hien); hien = w; } else hien = thu;
  }
  if (hien) dong.push(hien);
  return dong;
}
function vePhuDe(cau, nv) {
  if (!cau || !cau.loi) return;
  const co = 46 * U;
  x.font = `700 ${co}px "Noto Sans", "DejaVu Sans", sans-serif`;
  const dong = bocChu(cau.loi, W * 0.86).slice(0, 3);
  const caoDong = co * 1.28, tongCao = dong.length * caoDong;
  const y0 = H * 0.965 - tongCao;
  // nền mờ sau phụ đề
  const rongNen = Math.min(W * 0.94, Math.max(...dong.map(d => x.measureText(d).width)) + 56 * U);
  x.fillStyle = 'rgba(6,8,14,.55)';
  hcn((W - rongNen) / 2, y0 - 26 * U, rongNen, tongCao + 44 * U, 22 * U); x.fill();
  if (nv && cau.ten !== 'KỂ') { // nhãn tên người nói
    x.font = `800 ${30 * U}px "Noto Sans", "DejaVu Sans", sans-serif`;
    const rongTen = x.measureText(cau.ten).width + 36 * U;
    x.fillStyle = nv.ao; hcn(W / 2 - rongTen / 2, y0 - 26 * U - 40 * U, rongTen, 44 * U, 22 * U); x.fill();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(cau.ten, W / 2, y0 - 26 * U - 17 * U);
  }
  x.font = `700 ${co}px "Noto Sans", "DejaVu Sans", sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'top';
  dong.forEach((d, i) => {
    x.lineJoin = 'round'; x.strokeStyle = '#000'; x.lineWidth = 9 * U;
    x.strokeText(d, W / 2, y0 + i * caoDong);
    x.fillStyle = '#fff'; x.fillText(d, W / 2, y0 + i * caoDong);
  });
}
function veTieuDe(t) {
  if (!KB.ten || t > 1.6) return;
  const a = muot(t / 0.35) * (1 - muot((t - 1.15) / 0.45));
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  x.font = `800 ${54 * U}px "Noto Sans", "DejaVu Sans", sans-serif`;
  const dong = bocChu(KB.ten.toUpperCase(), W * 0.86).slice(0, 2);
  const caoDong = 68 * U, y0 = H * 0.055;
  const rongNen = Math.min(W * 0.94, Math.max(...dong.map(d => x.measureText(d).width)) + 64 * U);
  x.fillStyle = 'rgba(6,8,14,.62)';
  hcn((W - rongNen) / 2, y0 - 24 * U, rongNen, dong.length * caoDong + 40 * U, 24 * U); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'top'; x.lineJoin = 'round';
  dong.forEach((d, i) => {
    x.strokeStyle = '#000'; x.lineWidth = 8 * U; x.strokeText(d, W / 2, y0 + i * caoDong);
    x.fillStyle = '#ffe9b8'; x.fillText(d, W / 2, y0 + i * caoDong);
  });
  x.restore();
}
function veKet(cau, t) {
  const phan = cau.ket || [];
  if (!phan.length) return;
  const a = muot((t - cau.t0) / 0.4);
  x.save(); x.globalAlpha = a;
  x.fillStyle = 'rgba(6,8,14,.45)'; x.fillRect(0, 0, W, H);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  phan.forEach((p, i) => {
    x.font = `800 ${(i === 0 ? 64 : 44) * U}px "Noto Sans", "DejaVu Sans", sans-serif`;
    const yy = H * 0.40 + i * 92 * U;
    x.strokeStyle = '#000'; x.lineWidth = 10 * U; x.strokeText(p, W / 2, yy);
    x.fillStyle = i === 0 ? '#ffe9b8' : '#fff'; x.fillText(p, W / 2, yy);
  });
  x.restore();
}

// ---------- khung hình chính ----------
function cauTai(t) {
  let hien = null, truoc = null;
  for (const c of KB.cau) { if (t >= c.t0) { truoc = hien; hien = c; } else break; }
  return { hien, truoc };
}
function viTriO(n, i) { // vị trí ô đứng theo số người trên khung
  if (n === 1) return { fx: 0.5, fy: 0.855, s: 1.06 };
  if (n === 2) return [{ fx: 0.30, fy: 0.845, s: 1.0 }, { fx: 0.70, fy: 0.865, s: 1.04 }][i];
  return [{ fx: 0.205, fy: 0.840, s: 0.94 }, { fx: 0.5, fy: 0.868, s: 1.05 }, { fx: 0.795, fy: 0.840, s: 0.94 }][i];
}


// Ảnh nền từ kho (dataURL trong du_lieu.nen): làm mờ + tối sẵn, thay tường vẽ.
let NEN_ANH = null, NEN_XONG = true;
function datNenAnh(src) {
  NEN_ANH = null; NEN_XONG = !src;
  if (!src) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = Math.round(W / 2); c.height = Math.round(H / 2);
    const g = c.getContext('2d');
    const k = Math.max(c.width / img.width, c.height / img.height) * 1.06;
    try { g.filter = 'blur(2px) brightness(.85) saturate(1.08)'; } catch (e) { /* trình duyệt cũ */ }
    g.drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
    g.filter = 'none'; g.fillStyle = 'rgba(8,10,20,.10)'; g.fillRect(0, 0, c.width, c.height);
    NEN_ANH = c; NEN_XONG = true;
  };
  img.onerror = () => { NEN_XONG = true; };
  img.src = src;
}
window.nenSan = () => NEN_XONG;

window.datKB = d => { KB = d; datNenAnh(d.nen); dungDanhSach(); };
window.san = () => true;
window.ve = t => {
  const { hien, truoc } = cauTai(t);
  const canh = (hien && hien.canh) || (KB.cau[0] && KB.cau[0].canh) || '';
  // người trên khung: 3 vai đầu; vai thứ 4 trở đi chỉ vào khung khi tới lượt nói
  let tren = DANH.slice(0, 3);
  const nguoiNoi = hien ? DANH.find(n => n.ten === hien.ten) : null;
  if (nguoiNoi && !tren.includes(nguoiNoi)) tren = [tren[0], tren[1], nguoiNoi].filter(Boolean);
  const oCua = nv => viTriO(tren.length, tren.indexOf(nv));

  // camera: zoom nhẹ vào người nói, chuyển mượt giữa các câu + đẩy chậm + rung tay rất nhẹ
  const dichCam = c => {
    const nv = c && DANH.find(n => n.ten === c.ten);
    if (!nv || !tren.includes(nv)) return { fx: 0.5, z: 1.0 };
    return { fx: 0.5 + (oCua(nv).fx - 0.5) * 0.55, z: 1.17 };
  };
  const camMoi = dichCam(hien), camCu = dichCam(truoc);
  const kCam = hien ? muot((t - hien.t0) / 0.7) : 1;
  const dayCham = hien ? kep((t - hien.t0) / Math.max(0.1, hien.t1 - hien.t0), 0, 1) * 0.025 : 0;
  const zoom = tron(camCu.z, camMoi.z, kCam) + dayCham;
  const focusX = tron(camCu.fx, camMoi.fx, kCam) * W + Math.sin(t * 0.45) * 4 * U;
  const focusY = H * 0.54 + Math.cos(t * 0.38) * 3 * U;

  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#0d1220'; x.fillRect(0, 0, W, H);
  x.translate(W / 2, H / 2); x.scale(zoom, zoom); x.translate(-focusX, -focusY);
  veNen(loaiCanh(canh), t);

  // vẽ người xa trước, người gần sau
  const thuTu = [...tren].sort((a, b) => oCua(a).fy - oCua(b).fy);
  for (const nv of thuTu) {
    const o = oCua(nv);
    const noi = !!(hien && hien.ten === nv.ten && hien.loi);
    const cu = noi ? cuChi(hien.cu) : '';
    let k = 0;
    if (noi && cu) k = muot((t - hien.t0) / 0.28) * (1 - muot((t - (hien.t1 - 0.30)) / 0.30));
    // hướng mặt về phía người nói (hoặc người còn lại)
    const doi = nguoiNoi && nguoiNoi !== nv ? nguoiNoi : tren.find(n => n !== nv);
    const huong = doi ? Math.sign(oCua(doi).fx - o.fx) || 1 : 1;
    const env = KB.env && KB.env.length ? KB.env[kep(Math.floor(t * 60), 0, KB.env.length - 1)] : 0;
    const mieng = noi ? kep(0.25 + env * 0.95 + Math.sin(t * 17 + nv.pha) * 0.14, 0, 1) : 0;
    const gian = noi && /!/.test(hien.loi) ? 0.8 : 0;
    veNguoi(nv, o.fx * W, o.fy * H, H * 0.540 * o.s * (noi ? 1.03 : 1), t,
      { noi, cu, k, huong, mieng, gian, nhin: huong * (noi ? 0.7 : 1) });
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  // tối viền khung
  const g = x.createRadialGradient(W / 2, H * 0.46, H * 0.30, W / 2, H * 0.52, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // dải tối dưới cho phụ đề dễ đọc
  const g2 = x.createLinearGradient(0, H * 0.80, 0, H);
  g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.55)');
  x.fillStyle = g2; x.fillRect(0, H * 0.80, W, H * 0.2);

  if (hien && hien.ket) veKet(hien, t);
  else vePhuDe(hien, nguoiNoi);
  veTieuDe(t);
  return cv.toDataURL('image/jpeg', 0.86);
};
