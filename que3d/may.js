// Máy vẽ "Người que": học chuẩn Stick-Films — đầu tròn trắng viền đen, mắt đen
// nhỏ nhìn theo đối tượng, miệng một nét, thân/tay/chân nét đen đơn đầu tròn,
// khuỷu/gối nối liền, tay chấm tròn, giày màu, phụ kiện nhận diện vai.
// Không quần áo kín thân, không da người, không đổ khối 3D. Nền phẳng.
// Giao diện giống các máy khác: window.san(), datKB(du_lieu), ve(t) -> dataURL.
// Mọi chuyển động là hàm của t nên vẽ lại khung nào cũng khớp.
'use strict';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1080), H = +(q.get('h') || 1920), U = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const x = cv.getContext('2d');
const MUC = '#192439', GIAY = '#fffefa';

let KB = null, DANH = [];

const kep = (v, a, b) => Math.max(a, Math.min(b, v));
const tron = (a, b, k) => a + (b - a) * k;
const muot = k => { k = kep(k, 0, 1); return k * k * (3 - 2 * k); };
const khongDau = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const hat = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function hcn(a, b, w, h, r) {
  x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
}
// một nét đen đơn đầu tròn qua các điểm khớp
function net(diem, w, mau) {
  x.strokeStyle = mau || MUC; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(diem[0][0], diem[0][1]);
  for (let i = 1; i < diem.length; i++) x.lineTo(diem[i][0], diem[i][1]);
  x.stroke();
}
function tronVe(cx, cy, r, mau, vien, wVien) {
  x.fillStyle = mau; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  if (vien) { x.strokeStyle = vien; x.lineWidth = wVien || 5 * U; x.stroke(); }
}
// khớp hai đoạn: khuỷu/gối từ gốc, đích, độ dài hai đoạn, hướng gập
function khop(goc, dich, d1, d2, gap) {
  let dx = dich[0] - goc[0], dy = dich[1] - goc[1];
  let d = Math.hypot(dx, dy) || 1;
  const dMax = (d1 + d2) * 0.999;
  if (d > dMax) { dx *= dMax / d; dy *= dMax / d; d = dMax; }
  const a = (d * d + d1 * d1 - d2 * d2) / (2 * d);
  const h = Math.sqrt(Math.max(0, d1 * d1 - a * a));
  return [goc[0] + dx * a / d - gap * dy * h / d, goc[1] + dy * a / d + gap * dx * h / d];
}

// ---------- dàn vai: phụ kiện + màu giày nhận diện ----------
const MAU_GIAY = ['#2456a6', '#d63a5c', '#7a4fa3', '#1f9d7a', '#e08a1e', '#2a8fc9'];
function phuKien(mo) {
  if (/tong tai|ceo|giam doc|chu tich|sep|doanh nhan|thieu gia/.test(mo)) return 'tongtai';
  if (/ve si|bao ve|can ve/.test(mo)) return 'vesi';
  if (/me chong|ba noi|ba ngoai|me gia|lao phu/.test(mo)) return 'mechong';
  if (/tra xanh|nguoi thu ba|tieu tam|ke thu ba/.test(mo)) return 'traxanh';
  if (/hon the|co dau|vo sap cuoi|thieu phu nhan|\bvo\b|ba chu/.test(mo)) return 'honthe';
  if (/thu ky|tro ly|nhan vien|van phong/.test(mo)) return 'thuky';
  if (/hoang de|vuong gia|thai tu|cong chua|hoang hau|quy phi|cung nu|co trang|xuyen khong/.test(mo)) return 'cotrang';
  if (/bac si|y ta|than y/.test(mo)) return 'bacsi';
  if (/sat thu|chien than|dai ca|mafia/.test(mo)) return 'satthu';
  return '';
}
function dungDanhSach() {
  DANH = [];
  const vai = KB.vai || {};
  let ten = Object.keys(vai).filter(t => t !== 'KỂ');
  if (!ten.length) ten = [...new Set(KB.cau.map(c => c.ten).filter(t => t !== 'KỂ'))];
  ten.forEach((t, i) => {
    const mo = khongDau(t + ' ' + (vai[t] || ''));
    DANH.push({
      ten: t, mo: vai[t] || '', i,
      nu: /\b(co|chi|nang|vo|me|ba|gai|nu|thu ky|tieu thu|cong chua|hon the|tra xanh)\b/.test(mo),
      pk: phuKien(mo),
      giay: MAU_GIAY[i % MAU_GIAY.length],
      pha: i * 2.13,
    });
  });
}

// ---------- nền phẳng theo cảnh ----------
function loaiCanh(canh) {
  const s = khongDau(canh);
  if (/van phong|cong ty|phong hop|ban lam viec|tong tai/.test(s)) return 'vanphong';
  if (/benh vien|phong kham/.test(s)) return 'benhvien';
  if (/nha hang|quan an|cafe|ca phe|tiem|sanh tiec|le cuoi/.test(s)) return 'quanan';
  if (/phong ngu|giuong/.test(s)) return 'phongngu';
  if (/mua|duong pho|ngoai troi|san thuong|cong vien|ben xe|duong/.test(s)) return 'ngoaitroi';
  if (/cung|co trang|hoang cung|dien/.test(s)) return 'cotrang';
  return 'phong';
}
const NEN = { // mỗi mảng một màu phẳng, đủ sáng cho nét đen đọc được
  phong:    { tuong: '#fdf3e3', san: '#f0d3a8', nhan: '#e08a1e', vong: '#fbe3c2' },
  vanphong: { tuong: '#fdf3e3', san: '#e9d9c3', nhan: '#2456a6', vong: '#f9dfc0' },
  benhvien: { tuong: '#eef7f1', san: '#d3e8dc', nhan: '#1f9d7a', vong: '#d8efe2' },
  quanan:   { tuong: '#fdeeda', san: '#eec39a', nhan: '#d63a5c', vong: '#fadfc0' },
  phongngu: { tuong: '#f1eaf8', san: '#ddcfee', nhan: '#7a4fa3', vong: '#e6dcf5' },
  ngoaitroi:{ tuong: '#cdeaf7', san: '#a8d89a', nhan: '#2a8fc9', vong: '#e3f3d8' },
  cotrang:  { tuong: '#f7e7c8', san: '#dfba82', nhan: '#b03a2e', vong: '#f3d9ae' },
};
let VONG_FX = 0.5;
function veNen(loai, t) {
  const m = NEN[loai], chan = H * 0.80;
  x.fillStyle = m.tuong; x.fillRect(-W * 0.3, -H * 0.1, W * 1.6, chan + H * 0.1);
  if (NEN_ANH) { // ảnh nền kho: phủ mờ sáng để nét đen vẫn đọc được
    x.drawImage(NEN_ANH, -W * 0.08, -H * 0.06, W * 1.16, H * 1.16);
    x.fillStyle = 'rgba(255,252,244,.55)'; x.fillRect(-W * 0.3, -H * 0.1, W * 1.6, chan + H * 0.1);
  }
  // vòng tròn màu nhạt sau nhân vật chính như cast mẫu
  tronVe(VONG_FX * W, H * 0.52, W * 0.46, m.vong || '#fbe3c2');
  tronVe(W * 0.5, H * 0.52, W * 0.34, m.vong || '#fbe3c2');
  x.fillStyle = m.san; x.fillRect(-W * 0.3, chan, W * 1.6, H * 0.3);
  x.fillStyle = MUC; x.fillRect(-W * 0.3, chan, W * 1.6, 5 * U);
  const hopPhang = (a, b, w, h, mau) => { x.fillStyle = mau; hcn(a, b, w, h, 10 * U); x.fill(); x.strokeStyle = MUC; x.lineWidth = 5 * U; x.stroke(); };
  const cuaSo = (a, b, w, h, mua) => {
    hopPhang(a, b, w, h, mua ? '#a8c8e0' : '#eaf6ff');
    x.strokeStyle = MUC; x.lineWidth = 5 * U;
    x.beginPath(); x.moveTo(a + w / 2, b); x.lineTo(a + w / 2, b + h); x.moveTo(a, b + h / 2); x.lineTo(a + w, b + h / 2); x.stroke();
    if (mua) { x.strokeStyle = '#5a86ad'; x.lineWidth = 3 * U;
      for (let i = 0; i < 18; i++) { const rx = a + hat(i * 31) * w, ry = b + ((hat(i * 17) + t * 0.5) % 1) * h;
        x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 4 * U, ry + 20 * U); x.stroke(); } }
  };
  const den = (a, b) => { net([[a, b - H * 0.16], [a, b]], 5 * U);
    x.fillStyle = '#ffcf43'; x.beginPath(); x.moveTo(a - 36 * U, b + 26 * U); x.lineTo(a + 36 * U, b + 26 * U);
    x.lineTo(a + 16 * U, b - 22 * U); x.lineTo(a - 16 * U, b - 22 * U); x.closePath(); x.fill();
    x.strokeStyle = MUC; x.lineWidth = 5 * U; x.stroke(); };
  const cay = (a, b) => { hopPhang(a - 30 * U, b - 48 * U, 60 * U, 48 * U, '#c96f4a');
    net([[a, b - 44 * U], [a, b - 120 * U]], 7 * U);
    tronVe(a, b - 190 * U, 72 * U, '#3a9d63', MUC, 5 * U); };

  if (loai === 'vanphong') {
    cuaSo(W * 0.60, H * 0.07, W * 0.36, H * 0.34, true);
    hopPhang(W * 0.04, H * 0.10, W * 0.26, H * 0.24, '#ffffff'); // bảng trắng
    net([[W * 0.09, H * 0.19], [W * 0.23, H * 0.19]], 5 * U, m.nhan);
    net([[W * 0.09, H * 0.24], [W * 0.19, H * 0.24]], 5 * U, m.nhan);
    cay(W * 0.93, chan);
  } else if (loai === 'ngoaitroi') {
    tronVe(W * 0.84, H * 0.13, 52 * U, '#ffcf43', MUC, 5 * U); // mặt trời
    for (const [cx, cy] of [[0.18, 0.12], [0.55, 0.08]]) { // mây phẳng
      x.fillStyle = '#ffffff'; x.strokeStyle = MUC; x.lineWidth = 5 * U;
      x.beginPath(); x.ellipse(W * cx, H * cy, 95 * U, 34 * U, 0, 0, 7); x.fill(); x.stroke();
    }
    for (let i = 0; i < 4; i++) hopPhang(W * (0.02 + i * 0.26), chan - H * (0.20 + hat(i * 7) * 0.14), W * 0.18, H * (0.20 + hat(i * 7) * 0.14), '#a8c4dc');
    cay(W * 0.90, chan);
  } else if (loai === 'benhvien') {
    cuaSo(W * 0.66, H * 0.11, W * 0.28, H * 0.27, false);
    x.fillStyle = '#d63a5c'; const cx = W * 0.16, cy = H * 0.18;
    x.fillRect(cx - 12 * U, cy - 40 * U, 24 * U, 80 * U); x.fillRect(cx - 40 * U, cy - 12 * U, 80 * U, 24 * U);
    hopPhang(W * 0.30, H * 0.71, W * 0.42, H * 0.05, '#ffffff');
    net([[W * 0.34, H * 0.76], [W * 0.34, chan]], 7 * U); net([[W * 0.68, H * 0.76], [W * 0.68, chan]], 7 * U);
  } else if (loai === 'quanan') {
    cuaSo(W * 0.05, H * 0.11, W * 0.30, H * 0.29, false);
    den(W * 0.52, H * 0.20); den(W * 0.84, H * 0.20);
    hopPhang(W * 0.32, H * 0.71, W * 0.38, H * 0.04, '#8a5a3a');
    net([[W * 0.36, H * 0.75], [W * 0.36, chan]], 7 * U); net([[W * 0.66, H * 0.75], [W * 0.66, chan]], 7 * U);
    cay(W * 0.92, chan);
  } else if (loai === 'phongngu') {
    cuaSo(W * 0.64, H * 0.10, W * 0.30, H * 0.30, false);
    tronVe(W * 0.79, H * 0.17, 30 * U, '#fff3b0', MUC, 4 * U); // trăng
    hopPhang(W * 0.24, H * 0.70, W * 0.52, H * 0.06, '#ffffff');
    hopPhang(W * 0.26, H * 0.665, W * 0.17, H * 0.045, '#ffffff');
    hopPhang(W * 0.43, H * 0.685, W * 0.33, H * 0.045, m.nhan);
  } else if (loai === 'cotrang') {
    for (const fx of [0.08, 0.92]) hopPhang(W * fx - 22 * U, H * 0.08, 44 * U, chan - H * 0.08, '#b03a2e'); // cột
    hopPhang(W * 0.30, H * 0.10, W * 0.40, H * 0.10, '#fff3d6'); // hoành phi
    tronVe(W * 0.5, H * 0.15, 34 * U, '#ffcf43', MUC, 5 * U);
    den(W * 0.18, H * 0.26); den(W * 0.82, H * 0.26);
  } else {
    hopPhang(W * 0.045, H * 0.16, W * 0.17, H * 0.48, '#c98a5a'); // cửa
    tronVe(W * 0.185, H * 0.41, 9 * U, '#ffcf43', MUC, 4 * U);
    cuaSo(W * 0.68, H * 0.10, W * 0.27, H * 0.29, false);
    hopPhang(W * 0.34, H * 0.13, W * 0.24, H * 0.16, '#ffffff'); // tranh
    tronVe(W * 0.51, H * 0.18, 26 * U, '#ffcf43', MUC, 4 * U);
    x.fillStyle = '#3a9d63'; x.beginPath(); x.moveTo(W * 0.35, H * 0.29); x.lineTo(W * 0.45, H * 0.20);
    x.lineTo(W * 0.52, H * 0.25); x.lineTo(W * 0.57, H * 0.29); x.closePath(); x.fill();
    hopPhang(W * 0.30, H * 0.70, W * 0.42, H * 0.07, m.nhan); // sofa phẳng
    cay(W * 0.93, chan);
  }
}

// ---------- cử chỉ ----------
function cuChi(cu) {
  const s = khongDau(cu);
  if (/om mat|che mat|boc mat/.test(s)) return 'ommat';
  if (/quy/.test(s)) return 'quy';
  if (/quay (di|lung|mat)|bo di/.test(s)) return 'quaydi';
  if (/chi/.test(s)) return 'chi';
  if (/vay tay/.test(s)) return 'vay';
  if (/gio tay|dua tay len/.test(s)) return 'giotay';
  if (/khoanh tay/.test(s)) return 'khoanh';
  if (/lac dau/.test(s)) return 'lacdau';
  if (/gat/.test(s)) return 'gatdau';
  if (/tat|danh|dam|day/.test(s)) return 'tat';
  if (/khoc|nuoc mat/.test(s)) return 'khoc';
  if (/cuoi/.test(s)) return 'cuoi';
  if (/om\b|om chat|vo vai|nam tay/.test(s)) return 'om';
  if (/dua|trao|chia tay/.test(s)) return 'dua';
  if (/run|so hai|hoang/.test(s)) return 'run';
  return '';
}

// ---------- phụ kiện nhận diện vai (tự thiết kế) ----------
function vePhuKien(nv, dauX, dauY, R, vai, hong, dir) {
  const pk = nv.pk;
  if (pk === 'tongtai') { // cà vạt đỏ + kính gọng
    x.fillStyle = '#d63a5c'; x.strokeStyle = MUC; x.lineWidth = 4 * U;
    x.beginPath(); x.moveTo(vai[0] - R * 0.21, vai[1] + R * 0.02); x.lineTo(vai[0] + R * 0.21, vai[1] + R * 0.02);
    x.lineTo(vai[0] + R * 0.15, vai[1] + R * 1.05); x.lineTo(vai[0], vai[1] + R * 1.32); x.lineTo(vai[0] - R * 0.15, vai[1] + R * 1.05);
    x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = MUC; x.lineWidth = 5 * U;
    for (const ben of [-1, 1]) { hcn(dauX + ben * R * 0.38 - R * 0.34, dauY - R * 0.28, R * 0.68, R * 0.56, R * 0.16); x.stroke(); }
    net([[dauX - R * 0.06, dauY], [dauX + R * 0.06, dauY]], 5 * U);
  } else if (pk === 'thuky') { // nơ tóc xanh + kẹp hồ sơ
    for (const ben of [-1, 1]) { x.fillStyle = '#2456a6'; x.strokeStyle = MUC; x.lineWidth = 4 * U;
      x.beginPath(); x.ellipse(dauX + R * 0.55 + ben * R * 0.22, dauY - R * 0.82, R * 0.24, R * 0.15, ben * 0.5, 0, 7); x.fill(); x.stroke(); }
    tronVe(dauX + R * 0.55, dauY - R * 0.82, R * 0.11, '#ffcf43', MUC, 4 * U);
  } else if (pk === 'honthe') { // vòng cổ vàng + hoa tai
    x.strokeStyle = '#e0a81e'; x.lineWidth = 7 * U;
    x.beginPath(); x.arc(vai[0], vai[1] - R * 0.30, R * 0.52, 0.25, Math.PI - 0.25); x.stroke();
    tronVe(vai[0], vai[1] + R * 0.24, R * 0.19, '#d63a5c', MUC, 4 * U);
    for (const ben of [-1, 1]) tronVe(dauX + ben * R * 0.98, dauY + R * 0.38, R * 0.13, '#ffcf43', MUC, 3 * U);
  } else if (pk === 'mechong') { // búi tóc + kính tròn
    tronVe(dauX, dauY - R * 1.05, R * 0.44, '#8a8a8a', MUC, 5 * U);
    x.strokeStyle = MUC; x.lineWidth = 4 * U;
    for (const ben of [-1, 1]) { x.beginPath(); x.arc(dauX + ben * R * 0.36, dauY, R * 0.30, 0, 7); x.stroke(); }
    net([[dauX - R * 0.06, dauY], [dauX + R * 0.06, dauY]], 4 * U);
  } else if (pk === 'traxanh') { // nơ hồng to
    for (const ben of [-1, 1]) { x.fillStyle = '#ff7fa5'; x.strokeStyle = MUC; x.lineWidth = 4 * U;
      x.beginPath(); x.ellipse(dauX + ben * R * 0.42, dauY - R * 0.94, R * 0.46, R * 0.28, ben * 0.45, 0, 7); x.fill(); x.stroke(); }
    tronVe(dauX, dauY - R * 0.94, R * 0.19, '#d63a5c', MUC, 4 * U);
  } else if (pk === 'vesi') { // kính đen + tai nghe xoắn
    x.fillStyle = MUC; hcn(dauX - R * 0.86, dauY - R * 0.30, R * 1.72, R * 0.54, R * 0.18); x.fill();
    x.strokeStyle = MUC; x.lineWidth = 4 * U;
    x.beginPath(); x.moveTo(dauX + R * 0.95, dauY + R * 0.10);
    x.quadraticCurveTo(dauX + R * 1.25, dauY + R * 0.75, dauX + R * 0.75, dauY + R * 1.05); x.stroke();
    tronVe(dauX + R * 0.98, dauY + R * 0.12, R * 0.13, '#2456a6', MUC, 4 * U);
  } else if (pk === 'cotrang') { // mũ/trâm cài tóc
    x.fillStyle = '#b03a2e'; x.strokeStyle = MUC; x.lineWidth = 4 * U;
    hcn(dauX - R * 0.55, dauY - R * 1.28, R * 1.10, R * 0.42, R * 0.12); x.fill(); x.stroke();
    net([[dauX - R * 0.95, dauY - R * 1.02], [dauX + R * 0.95, dauY - R * 1.02]], 6 * U, '#e0a81e');
    tronVe(dauX, dauY - R * 1.07, R * 0.14, '#ffcf43', MUC, 4 * U);
  } else if (pk === 'bacsi') { // ống nghe
    x.strokeStyle = '#1f9d7a'; x.lineWidth = 6 * U;
    x.beginPath(); x.arc(vai[0], vai[1] - R * 0.30, R * 0.48, 0.2, Math.PI - 0.2); x.stroke();
    tronVe(vai[0] + R * 0.44, vai[1] + R * 0.28, R * 0.16, '#c0c8d4', MUC, 4 * U);
  } else if (pk === 'satthu') { // khăn che nửa mặt dưới
    x.fillStyle = '#33404f'; x.strokeStyle = MUC; x.lineWidth = 4 * U;
    x.beginPath(); x.arc(dauX, dauY + R * 0.18, R * 0.94, 0.12, Math.PI - 0.12);
    x.quadraticCurveTo(dauX, dauY + R * 0.55, dauX - R * 0.93, dauY + R * 0.30); x.closePath(); x.fill(); x.stroke();
  } else if (nv.nu) { // kẹp tóc màu giày cho vai nữ thường
    tronVe(dauX + R * 0.62, dauY - R * 0.72, R * 0.14, nv.giay, MUC, 4 * U);
  }
}

// ---------- vẽ một người que ----------
function veNguoi(nv, px, matDat, cao, t, trang) {
  const ch = cao, R = ch * 0.140;               // đường kính đầu ~28% chiều cao, thân ngắn như mẫu
  const wNet = Math.max(8 * U, R * 2 * 0.085);  // nét tay chân dày vừa
  const k = trang.k, dir = trang.huong || 1;
  const nhun = trang.noi ? Math.abs(Math.sin(t * 6.4 + nv.pha)) * ch * 0.010 : 0;
  const run = trang.cu === 'run' ? Math.sin(t * 26) * 2.2 * U * k : 0;

  // hông/vai/đầu: thân nghiêng theo cảm xúc, chân bám sàn
  let hongY = matDat - ch * 0.315 - nhun;
  if (trang.cu === 'quy') hongY = tron(hongY, matDat - ch * 0.20, k);
  const nghieng = Math.sin(t * 0.9 + nv.pha) * 0.02
    + (trang.noi ? dir * 0.045 : -dir * 0.015)
    + (trang.cu === 'quaydi' ? -dir * 0.10 * k : 0)
    + (trang.cu === 'cuoi' ? -0.06 * k : 0)
    + (trang.gian ? dir * 0.07 : 0);
  const hong = [px + run, hongY];
  const vai = [hong[0] + Math.sin(nghieng) * ch * 0.190, hongY - Math.cos(nghieng) * ch * 0.190];
  let dauNghieng = nghieng * 1.4 + Math.sin(t * 0.8 + nv.pha) * 0.03;
  if (trang.noi) dauNghieng += Math.sin(t * 3.1 + nv.pha) * 0.045;
  if (trang.cu === 'lacdau') dauNghieng += Math.sin(t * 8.5) * 0.22 * k;
  if (trang.cu === 'gatdau') dauNghieng += Math.sin(t * 5.2) * 0.10 * k;
  if (trang.cu === 'ommat' || trang.cu === 'khoc' || trang.cu === 'quy') dauNghieng += 0.16 * k;
  if (trang.cu === 'quaydi') dauNghieng += -dir * 0.20 * k;
  const dauX = vai[0] + Math.sin(dauNghieng) * R * 1.02;
  let dauY = vai[1] - Math.cos(dauNghieng) * R * 1.02;
  if (trang.cu === 'gatdau') dauY += Math.abs(Math.sin(t * 5.2)) * R * 0.20 * k;
  if (trang.cu === 'ommat' || trang.cu === 'khoc') dauY += R * 0.22 * k;

  // chân: đứng tự nhiên như mẫu Stick-Films — hai giày sát nhau, một chân
  // hơi bước, gối cong rất nhẹ gần thẳng hàng hông-cổ chân (không dang thoi)
  const buoc = (nv.i % 2 ? 1 : -1);            // chân bước luân phiên theo người
  let rong = 0.052;                            // nửa khoảng cách hai giày / chiều cao
  if (trang.gian || trang.cu === 'chi' || trang.cu === 'tat') rong = 0.068; // giận/chỉ: trụ vững hơn chút
  if (trang.cu === 'quaydi') rong = 0.040;     // quay đi: chân khép
  const dung = ch * rong;
  let chanT = [px - dung + (buoc < 0 ? -ch * 0.035 : ch * 0.012), matDat];
  let chanP = [px + dung + (buoc > 0 ? ch * 0.035 : -ch * 0.012), matDat];
  if (trang.cu === 'quy' && k > 0) { // một gối chạm đất
    chanP = [tron(chanP[0], px + ch * 0.03, k), matDat];
    chanT = [tron(chanT[0], px - ch * 0.20, k), matDat];
  }
  const giay = (c, ben) => { // giày nhỏ màu riêng từng người
    x.fillStyle = nv.giay; x.strokeStyle = MUC; x.lineWidth = 4.5 * U;
    hcn(c[0] - R * 0.34 + ben * R * 0.12, c[1] - R * 0.34, R * 0.92, R * 0.36, R * 0.17); x.fill(); x.stroke();
  };
  // bóng tiếp đất rất nhẹ, phẳng
  x.fillStyle = 'rgba(25,36,57,.16)';
  x.beginPath(); x.ellipse(px, matDat + 6 * U, ch * 0.115, ch * 0.026, 0, 0, 7); x.fill();
  for (const [chan, ben] of [[chanT, -1], [chanP, 1]]) {
    const coChan = [chan[0], chan[1] - R * 0.28];
    const goi = trang.cu === 'quy' && ben > 0
      ? [tron(hong[0] + dung, px + ch * 0.13, k), tron((hongY + matDat) / 2, matDat - R * 0.30, k)]
      // gối nằm gần đường hông-cổ chân, chỉ nhô ra ngoài một chút cho có khớp
      : [(hong[0] + coChan[0]) / 2 + ben * ch * 0.014, (hong[1] + coChan[1]) / 2 + ch * 0.006];
    net([hong, goi, [chan[0], chan[1] - R * 0.28]], wNet);
    giay(chan, ben);
  }
  // thân một nét
  net([hong, vai], wNet * 1.25);

  // tay: cổ tay đích theo cử chỉ, khuỷu hai đoạn
  const vung = Math.sin(t * (trang.noi ? 5.4 : 1.7) + nv.pha);
  let coT = [vai[0] - ch * 0.140, hongY + ch * 0.030 + Math.sin(t * 1.7 + nv.pha) * 4 * U];
  let coP = [vai[0] + ch * 0.140, hongY + ch * 0.030 - Math.sin(t * 1.7 + nv.pha) * 4 * U];
  if (trang.noi && !trang.cu) {
    const w = [vai[0] + dir * ch * (0.235 + vung * 0.04), vai[1] + ch * (0.17 - Math.abs(vung) * 0.08)];
    if (dir > 0) coP = w; else coT = w;
  }
  const dich = {
    chi:    dir > 0 ? [null, [vai[0] + ch * 0.33, vai[1] + ch * 0.01]] : [[vai[0] - ch * 0.33, vai[1] + ch * 0.01], null],
    giotay: dir > 0 ? [null, [vai[0] + ch * 0.24, vai[1] - ch * 0.34]] : [[vai[0] - ch * 0.24, vai[1] - ch * 0.34], null],
    vay:    dir > 0 ? [null, [vai[0] + ch * 0.26 + Math.sin(t * 8) * ch * 0.045, vai[1] - ch * 0.36]]
                    : [[vai[0] - ch * 0.26 + Math.sin(t * 8) * ch * 0.045, vai[1] - ch * 0.36], null],
    ommat:  [[dauX - R * 0.45, dauY + R * 0.22], [dauX + R * 0.45, dauY + R * 0.22]],
    khoc:   [[dauX - R * 0.62, dauY + R * 0.62], [dauX + R * 0.62, dauY + R * 0.62]],
    khoanh: [[vai[0] + ch * 0.12, vai[1] + ch * 0.16], [vai[0] - ch * 0.12, vai[1] + ch * 0.20]],
    quaydi: [[vai[0] + ch * 0.11, vai[1] + ch * 0.16], [vai[0] - ch * 0.11, vai[1] + ch * 0.20]],
    quy:    [[hong[0] - ch * 0.06, hongY + ch * 0.05], [hong[0] + ch * 0.06, hongY + ch * 0.05]],
    om:     [[vai[0] + dir * ch * 0.22, vai[1] + ch * 0.12], [vai[0] + dir * ch * 0.28, vai[1] + ch * 0.21]],
    dua:    dir > 0 ? [null, [vai[0] + ch * 0.35, vai[1] + ch * 0.20]] : [[vai[0] - ch * 0.35, vai[1] + ch * 0.20], null],
    tat:    dir > 0 ? [null, [vai[0] + dir * ch * (0.30 + Math.sin(t * 9) * 0.12), vai[1] - ch * 0.04 + Math.cos(t * 9) * ch * 0.06]]
                    : [[vai[0] + dir * ch * (0.30 + Math.sin(t * 9) * 0.12), vai[1] - ch * 0.04 + Math.cos(t * 9) * ch * 0.06], null],
    cuoi:   [[vai[0] - ch * 0.23, hongY - ch * 0.03], [vai[0] + ch * 0.23, hongY - ch * 0.03]],
  }[trang.cu];
  if (dich && k > 0) {
    if (dich[0]) coT = [tron(coT[0], dich[0][0], k), tron(coT[1], dich[0][1], k)];
    if (dich[1]) coP = [tron(coP[0], dich[1][0], k), tron(coP[1], dich[1][1], k)];
  }
  const veTay = (co, ben) => {
    const khuyu = khop(vai, co, ch * 0.158, ch * 0.158, -ben); // khuỷu xuôi xuống như mẫu
    net([vai, khuyu, co], wNet);
    tronVe(co[0], co[1], R * 0.24, GIAY, MUC, 5 * U); // bàn tay chấm tròn rõ
  };
  veTay(coT, -1); veTay(coP, 1);

  // đầu tròn trắng viền đen
  x.save(); x.translate(dauX, dauY); x.rotate(dauNghieng * 0.55);
  tronVe(0, 0, R, GIAY, MUC, Math.max(6 * U, R * 0.075));
  // tóc: chỉ một vệt cung trên đỉnh, không kín mặt
  x.strokeStyle = MUC; x.lineWidth = Math.max(6 * U, R * 0.09); x.lineCap = 'round';
  x.beginPath();
  if (nv.pk === 'mechong' || nv.pk === 'cotrang') { /* búi/mũ thay tóc */ }
  else if (nv.nu) x.arc(0, -R * 0.06, R * 0.94, Math.PI * 1.08, Math.PI * 1.92);
  else x.arc(0, -R * 0.14, R * 0.92, Math.PI * 1.12, Math.PI * 1.88);
  x.stroke();
  if (nv.nu && nv.pk !== 'mechong' && nv.pk !== 'cotrang') // hai lọn tóc bên
    for (const ben of [-1, 1]) net([[ben * R * 0.92, -R * 0.30], [ben * R * 1.02, R * 0.55]], Math.max(6 * U, R * 0.09));
  x.restore();

  // mặt: mắt đen nhỏ nhìn theo đối tượng, miệng một nét
  const nhin = trang.cu === 'quaydi' ? -dir : (trang.nhin || 0);
  const chop = ((t + nv.pha) % 3.4) < 0.10;
  const buon = ['khoc', 'ommat', 'quy'].includes(trang.cu);
  for (const ben of [-1, 1]) {
    const ex = dauX + ben * R * 0.36 + nhin * R * 0.14, ey = dauY + R * 0.02;
    if (chop) net([[ex - R * 0.13, ey], [ex + R * 0.13, ey]], 5 * U);
    else { x.fillStyle = MUC; x.beginPath(); x.ellipse(ex, ey, R * 0.085, R * 0.16, 0, 0, 7); x.fill(); }
    // mày: giận chúc xuống, buồn xếch lên
    const by = dauY - R * 0.34;
    net([[ex - ben * R * 0.17, by + (trang.gian ? R * 0.13 : buon ? -R * 0.05 : 0)],
         [ex + ben * R * 0.17, by - (trang.gian ? R * 0.02 : buon ? R * 0.11 : 0)]], Math.max(5 * U, R * 0.06));
  }
  const miengX = dauX + nhin * R * 0.16, miengY = dauY + R * 0.48;
  const mo = trang.noi ? kep(trang.mieng, 0, 1) : 0;
  x.strokeStyle = MUC; x.lineWidth = Math.max(5 * U, R * 0.065); x.lineCap = 'round';
  if (mo > 0.25 || trang.cu === 'cuoi') { // miệng mở khi nói/cười: vòng nhỏ một nét
    x.beginPath(); x.ellipse(miengX, miengY, R * 0.16, R * (0.10 + (trang.cu === 'cuoi' ? 0.16 * k : mo * 0.16)), 0, 0, 7); x.stroke();
  } else {
    const meo = buon || trang.cu === 'quaydi' ? -1 : 1;
    x.beginPath(); x.arc(miengX, miengY - meo * R * 0.12, R * 0.24,
      meo > 0 ? 0.30 : Math.PI + 0.40, meo > 0 ? Math.PI - 0.30 : Math.PI * 2 - 0.40); x.stroke();
  }
  if (trang.cu === 'khoc' && k > 0.3) {
    x.fillStyle = '#2a8fc9';
    for (const ben of [-1, 1]) {
      const roi = ((t * 0.9 + (ben > 0 ? 0.5 : 0)) % 1);
      x.beginPath(); x.ellipse(dauX + ben * R * 0.36 + nhin * R * 0.14, dauY + R * (0.30 + roi * 0.9), R * 0.06, R * 0.10, 0, 0, 7); x.fill();
    }
  }
  vePhuKien(nv, dauX, dauY, R, vai, hong, dir);
  if (trang.noi) { // người nói nổi bật: gạch màu giày dưới chân
    x.strokeStyle = nv.giay; x.lineWidth = 7 * U; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px - ch * 0.13, matDat + 16 * U); x.lineTo(px + ch * 0.13, matDat + 16 * U); x.stroke();
  }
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
  const rongNen = Math.min(W * 0.94, Math.max(...dong.map(d => x.measureText(d).width)) + 56 * U);
  x.fillStyle = 'rgba(25,36,57,.88)';
  hcn((W - rongNen) / 2, y0 - 26 * U, rongNen, tongCao + 44 * U, 22 * U); x.fill();
  if (nv && cau.ten !== 'KỂ') {
    x.font = `800 ${30 * U}px "Noto Sans", "DejaVu Sans", sans-serif`;
    const rongTen = x.measureText(cau.ten).width + 36 * U;
    x.fillStyle = nv.giay; hcn(W / 2 - rongTen / 2, y0 - 66 * U, rongTen, 44 * U, 22 * U); x.fill();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(cau.ten, W / 2, y0 - 43 * U);
  }
  x.font = `700 ${co}px "Noto Sans", "DejaVu Sans", sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = '#fff';
  dong.forEach((d, i) => x.fillText(d, W / 2, y0 + i * caoDong));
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
  x.fillStyle = 'rgba(25,36,57,.88)';
  hcn((W - rongNen) / 2, y0 - 24 * U, rongNen, dong.length * caoDong + 40 * U, 24 * U); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = '#ffe9b8';
  dong.forEach((d, i) => x.fillText(d, W / 2, y0 + i * caoDong));
  x.restore();
}
function veKet(cau, t) {
  const phan = cau.ket || [];
  if (!phan.length) return;
  x.save(); x.globalAlpha = muot((t - cau.t0) / 0.4);
  x.fillStyle = 'rgba(25,36,57,.55)'; x.fillRect(0, 0, W, H);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  phan.forEach((p, i) => {
    x.font = `800 ${(i === 0 ? 64 : 44) * U}px "Noto Sans", "DejaVu Sans", sans-serif`;
    x.fillStyle = i === 0 ? '#ffe9b8' : '#fff';
    x.fillText(p, W / 2, H * 0.40 + i * 92 * U);
  });
  x.restore();
}

// ---------- khung hình chính ----------
function cauTai(t) {
  let hien = null, truoc = null;
  for (const c of KB.cau) { if (t >= c.t0) { truoc = hien; hien = c; } else break; }
  return { hien, truoc };
}
function viTriO(n, i) {
  if (n === 1) return { fx: 0.5, fy: 0.845, s: 1.06 };
  if (n === 2) return [{ fx: 0.30, fy: 0.835, s: 1.0 }, { fx: 0.70, fy: 0.855, s: 1.04 }][i];
  return [{ fx: 0.175, fy: 0.838, s: 0.88 }, { fx: 0.5, fy: 0.862, s: 1.0 }, { fx: 0.825, fy: 0.838, s: 0.88 }][i];
}

let NEN_ANH = null, NEN_XONG = true;
function datNenAnh(src) {
  NEN_ANH = null; NEN_XONG = !src;
  if (!src) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = Math.round(W / 2); c.height = Math.round(H / 2);
    const g = c.getContext('2d');
    const k = Math.max(c.width / img.width, c.height / img.height) * 1.06;
    try { g.filter = 'blur(2px) brightness(1.12) saturate(.85)'; } catch (e) { /* trình duyệt cũ */ }
    g.drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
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
  let tren = DANH.slice(0, 3);
  const nguoiNoi = hien ? DANH.find(n => n.ten === hien.ten) : null;
  if (nguoiNoi && !tren.includes(nguoiNoi)) tren = [tren[0], tren[1], nguoiNoi].filter(Boolean);
  const oCua = nv => viTriO(tren.length, tren.indexOf(nv));

  // camera: zoom rất nhẹ vào người nói, không rung tay (nét phẳng cần ổn định)
  const dichCam = c => {
    const nv = c && DANH.find(n => n.ten === c.ten);
    if (!nv || !tren.includes(nv)) return { fx: 0.5, z: 1.0 };
    return { fx: 0.5 + (oCua(nv).fx - 0.5) * 0.45, z: 1.04 };
  };
  const camMoi = dichCam(hien), camCu = dichCam(truoc);
  const kCam = hien ? muot((t - hien.t0) / 0.7) : 1;
  const zoom = tron(camCu.z, camMoi.z, kCam);
  const focusX = tron(camCu.fx, camMoi.fx, kCam) * W, focusY = H * 0.52;

  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#dcebf5'; x.fillRect(0, 0, W, H);
  x.translate(W / 2, H / 2); x.scale(zoom, zoom); x.translate(-focusX, -focusY);
  VONG_FX = nguoiNoi && tren.includes(nguoiNoi) ? oCua(nguoiNoi).fx : 0.5;
  veNen(loaiCanh(canh), t);

  const thuTu = [...tren].sort((a, b) => oCua(a).fy - oCua(b).fy);
  for (const nv of thuTu) {
    const o = oCua(nv);
    const noi = !!(hien && hien.ten === nv.ten && hien.loi);
    const cu = noi ? cuChi(hien.cu) : '';
    let k = 0;
    if (noi && cu) k = muot((t - hien.t0) / 0.28) * (1 - muot((t - (hien.t1 - 0.30)) / 0.30));
    const doi = nguoiNoi && nguoiNoi !== nv ? nguoiNoi : tren.find(n => n !== nv);
    const huong = doi ? Math.sign(oCua(doi).fx - o.fx) || 1 : 1;
    const env = KB.env && KB.env.length ? KB.env[kep(Math.floor(t * 60), 0, KB.env.length - 1)] : 0;
    const mieng = noi ? kep(0.25 + env * 0.95 + Math.sin(t * 17 + nv.pha) * 0.14, 0, 1) : 0;
    const gian = noi && /!/.test(hien.loi) ? 0.8 : 0;
    veNguoi(nv, o.fx * W, o.fy * H, H * 0.63 * o.s * (noi ? 1.045 : 1), t,
      { noi, cu, k, huong, mieng, gian, nhin: huong * (noi ? 0.7 : 1) });
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (hien && hien.ket) veKet(hien, t);
  else vePhuDe(hien, nguoiNoi);
  veTieuDe(t);
  return cv.toDataURL('image/jpeg', 0.88);
};
