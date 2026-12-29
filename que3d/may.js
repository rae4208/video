// Máy vẽ "Người que": port trung thực bộ vẽ Stick-Films (studio/actors.py)
// sang Canvas JS — tỉ lệ đầu/thân/tay/chân, nét, mắt, miệng, khuỷu IK, giày,
// phụ kiện, lean/dip/gaze/blink giữ nguyên số đo gốc. Dàn vai + nền của xưởng.
// Nguồn: Stick-Films, Copyright (c) 2026 IM.DAI.
// Giấy phép MIT: được dùng, sao chép, sửa, phát hành kèm thông báo bản quyền
// này; phần mềm cung cấp "nguyên trạng", không bảo đảm.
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

// ---------- bộ vẽ Stick-Films port sang Canvas (đơn vị gốc của actors.py) ----------
// Mốc gốc: mặt đất 0, hông -91, vai hông-62, tâm đầu hông-137, đầu rx73 ry70,
// tay hai đoạn 49+47, chân giày ±35, nét chân 12 / thân 15 / tay 10 / đầu 8.
function khuuyuIK(vai, tay, tren, duoi, gap) { // elbow() gốc, kẹp tầm với
  let dx = tay[0] - vai[0], dy = tay[1] - vai[1], d = Math.hypot(dx, dy) || 1;
  const dMax = (tren + duoi) * 0.999, dMin = Math.abs(tren - duoi) * 1.001 + 0.001;
  if (d > dMax || d < dMin) { const k = kep(d, dMin, dMax) / d; dx *= k; dy *= k; d = Math.hypot(dx, dy); }
  const along = (d * d + tren * tren - duoi * duoi) / (2 * d);
  const off = gap * Math.sqrt(Math.max(0, tren * tren - along * along));
  return [vai[0] + (dx * along - dy * off) / d, vai[1] + (dy * along + dx * off) / d];
}

// phụ kiện theo vai, vẽ trong hệ tọa độ mặt gốc (tâm đầu 0,0; rx73 ry70)
function veGear(nv, face, pill, oval, netU, u, vai, trunk) {
  const pk = nv.pk, mau = nv.giay;
  const poly = (diem, fill, wVien) => {
    x.beginPath(); diem.forEach((d, i) => i ? x.lineTo(d[0], d[1]) : x.moveTo(d[0], d[1]));
    x.closePath(); x.fillStyle = fill; x.fill();
    if (wVien) { x.strokeStyle = MUC; x.lineWidth = Math.max(1, wVien * u); x.lineJoin = 'round'; x.stroke(); }
  };
  const cungToc = (fill) => { // dải tóc trên đỉnh đầu, hở mặt như vành mũ gốc
    const arc = [];
    for (let i = 0; i <= 56; i++) arc.push(face(68 * Math.cos(i * Math.PI / 56), -28 - 68 * Math.sin(i * Math.PI / 56)));
    for (let i = 56; i >= 0; i--) arc.push(face(63 * Math.cos(i * Math.PI / 56), -16 - 57 * Math.sin(i * Math.PI / 56)));
    poly(arc, fill, 5);
  };
  if (pk === 'tongtai') {
    cungToc(MUC);
    for (const ben of [-1, 1]) pill(face(ben * 30 + 6, 4), 52, 42, 12, 'rgba(212,247,255,.55)', 6);
    netU([face(-2, 0), face(14, 0)], 6);
    poly([trunk(-13, -58), trunk(13, -58), trunk(9, -6), trunk(0, 8), trunk(-9, -6)], '#d63a5c', 5); // cà vạt
  } else if (pk === 'thuky') {
    cungToc('#5a3a2a');
    for (const ben of [-1, 1]) oval(face(52 + ben * 20, -62), 24, 15, '#2456a6', 5);
    oval(face(52, -62), 11, 11, '#ffcf43', 4);
  } else if (pk === 'honthe') {
    cungToc('#3a2a20');
    for (const ben of [-1, 1]) pill(face(ben * 72, 22), 16, 30, 8, '#ffcf43', 4); // hoa tai
    netU([trunk(-30, -66), trunk(-16, -48), trunk(0, -42), trunk(16, -48), trunk(30, -66)], 5, '#e0a81e'); // vòng cổ
    oval(trunk(0, -36), 10, 12, '#d63a5c', 4);
  } else if (pk === 'mechong') {
    oval(face(0, -84), 34, 30, '#9aa3ad', 6); // búi tóc
    cungToc('#9aa3ad');
    for (const ben of [-1, 1]) oval(face(ben * 30 + 6, 4), 27, 25, 'rgba(212,247,255,.45)', 5);
    netU([face(-2, 0), face(14, 0)], 5);
    for (let i = -2; i <= 2; i++) oval(trunk(i * 15, -52 + Math.abs(i) * -4 + 12), 6, 6, '#fff3d6', 3); // chuỗi ngọc
  } else if (pk === 'traxanh') {
    cungToc('#6a3a24');
    for (const ben of [-1, 1]) oval(face(ben * 38, -72), 40, 24, '#ff7fa5', 6); // nơ hồng to
    oval(face(0, -72), 15, 15, '#d63a5c', 5);
  } else if (pk === 'vesi') {
    cungToc(MUC);
    pill(face(6, 2), 140, 44, 20, MUC, 6); // kính đen
    pill(face(74, 16), 18, 26, 8, '#2456a6', 4); // tai nghe
    netU([face(74, 28), face(88, 62), face(58, 92)], 4);
  } else if (pk === 'cotrang') {
    pill(face(0, -72), 118, 40, 12, '#b03a2e', 6); // mũ
    netU([face(-92, -56), face(92, -56)], 7, '#e0a81e'); // trâm ngang
    oval(face(0, -74), 13, 13, '#ffcf43', 4);
  } else if (pk === 'bacsi') {
    cungToc('#2a2a33');
    oval(face(6, -52), 17, 17, '#d4f7ff', 5); // gương soi trán
    netU([trunk(-28, -64), trunk(0, -34), trunk(28, -64)], 6, '#1f9d7a'); // ống nghe
    oval(trunk(30, -26), 11, 11, '#c0c8d4', 4);
  } else if (pk === 'satthu') {
    cungToc(MUC);
    pill(face(6, 42), 128, 52, 24, '#33404f', 6); // khăn che nửa mặt
  } else if (nv.nu) {
    cungToc('#4a3226');
    pill(face(56, -56), 30, 16, 8, mau, 4); // kẹp tóc
  } else {
    const tuft = [[-23, -62], [-35, -87], [-3, -75], [18, -94], [21, -62]].map(d => face(d[0], d[1]));
    poly(tuft, MUC, 5); // chỏm tóc
  }
}

// draw_actor() gốc: x/ground tâm đứng, lean radian, dip dịch hông, hands/feet
// điểm màn hình trái-phải, gaze hướng mắt, blink, mouth smile/oh/neutral.
function veActor(nv, px, ground, u, o) {
  const t = o.t || 0, lean = o.lean || 0, dip = o.dip || 0;
  const quay = kep(o.quay || 0, -1, 1), aq = Math.abs(quay); // -1..1: quay mặt trái/phải, 0 = chính diện
  const xy = (dx, dy) => [px + u * dx, ground + u * dy];
  const pxW = w => Math.max(1, w * u);
  const oval = (c, rx, ry, fill, vien) => {
    x.beginPath(); x.ellipse(c[0], c[1], rx * u, ry * u, 0, 0, 7);
    x.fillStyle = fill; x.fill();
    if (vien) { x.strokeStyle = MUC; x.lineWidth = pxW(vien); x.stroke(); }
  };
  const netU = (diem, w, mau) => {
    x.strokeStyle = mau || MUC; x.lineWidth = pxW(w); x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); diem.forEach((d, i) => i ? x.lineTo(d[0], d[1]) : x.moveTo(d[0], d[1])); x.stroke();
    for (const c of diem) oval(c, w / 2, w / 2, mau || MUC);
  };
  const pill = (c, w, h, r, fill, vien) => {
    hcn(c[0] - u * w / 2, c[1] - u * h / 2, u * w, u * h, pxW(r));
    x.fillStyle = fill; x.fill();
    x.strokeStyle = MUC; x.lineWidth = pxW(vien == null ? 5 : vien); x.stroke();
  };
  const hip = xy(0, -91 + dip + 2 * Math.sin(4 * t));
  const trunk = (dx, dy) => { const ex = quay * 9 + dx * (1 - .30 * aq); // thân xoay nhẹ theo hướng quay
    return [hip[0] + u * (Math.cos(lean) * ex - Math.sin(lean) * dy),
            hip[1] + u * (Math.sin(lean) * ex + Math.cos(lean) * dy)]; };
  const shoulder = trunk(0, -62), head = trunk(0, -137);
  const hands = o.hands || [trunk(-59, -6), trunk(59, -6)];
  const bend = o.bend || [1, -1];
  const elbows = hands.map((h, i) => khuuyuIK(shoulder, h, 49 * u, 47 * u, bend[i]));
  const feet = o.feet || [xy(-35, 0), xy(35, 0)];
  // bóng tiếp đất phẳng nhẹ
  x.fillStyle = 'rgba(25,36,57,.15)';
  x.beginPath(); x.ellipse(px, ground + 5 * u, 62 * u, 9 * u, 0, 0, 7); x.fill();
  for (const [fx, fy] of feet) {
    const knee = [hip[0] + .54 * (fx - hip[0]) + 6 * u, (hip[1] + fy - 10 * u) / 2];
    netU([hip, knee, [fx, fy - 9 * u]], 12);
    pill([fx + 5 * u, fy - 10 * u], 38, 21, 10, nv.giay);
  }
  netU([hip, trunk(0, -79)], 15);
  elbows.forEach((mid, i) => { // tay xa mờ/nhỏ hơn tay gần khi đứng nghiêng
    const xa = quay && Math.sign(i ? 1 : -1) !== Math.sign(quay);
    x.globalAlpha *= xa ? .55 : 1; netU([shoulder, mid, hands[i]], xa ? 8 : 10); x.globalAlpha /= xa ? .55 : 1;
  });
  // mặt 3/4: mọi nét mặt/phụ kiện nén ngang + dồn về phía quay
  const face = (dx, dy) => [head[0] + u * (quay * 30 + dx * (1 - .50 * aq)), head[1] + u * dy];
  oval(head, 73 * (1 - .20 * aq), 70, GIAY, 8);
  veGear(nv, face, pill, oval, netU, u, shoulder, trunk);
  const [gx, gy] = o.gaze || [0, 0];
  for (const sign of [-1, 1]) {
    const ex = sign * 25 + 6 + gx * 7, ey = 5 + gy * 7;
    const xaMat = quay && sign !== Math.sign(quay);
    oval(face(ex, ey), (o.blink ? 9 : 6) * (xaMat ? .55 : 1), o.blink ? 2 : 12, MUC);
    if (!o.blink) oval(face(ex + 2, ey - 4), 2.2, 3, GIAY);
  }
  if (o.mouth === 'oh') oval(face(11, 35), 8, 10, MUC);
  else if (o.mouth === 'neutral') netU([face(-2, 34), face(19, 34)], 4);
  else if (o.mouth === 'frown') {
    const pts = []; for (let i = 0; i < 25; i++) pts.push(face(9 + 15 * Math.cos(3.46 + i * 2.32 / 24), 48 + 15 * Math.sin(3.46 + i * 2.32 / 24)));
    netU(pts, 5);
  } else {
    const pts = []; for (let i = 0; i < 25; i++) pts.push(face(9 + 15 * Math.cos(.32 + i * 2.32 / 24), 23 + 15 * Math.sin(.32 + i * 2.32 / 24)));
    netU(pts, 5);
  }
  if (o.tear) for (const sign of [-1, 1]) oval(face(sign * 25 + 6, 34 + ((t * .9 + (sign > 0 ? .5 : 0)) % 1) * 42), 5, 8, '#2a8fc9');
  for (const pos of hands) oval(pos, 12.5, 12.5, GIAY, 5);
  return { shoulder, elbows, hands, hip, feet };
}

// cử chỉ -> hands/feet/lean/dip/gaze/mouth trong hệ gốc
function veNguoi(nv, px, matDat, cao, t, trang) {
  const u = cao / 298, k = trang.k, dir = trang.huong || 1;
  const hipY = -91, shY = -153; // mốc theo mặt đất để tính tay đích
  const T = (dx, dy) => [px + u * dx, matDat + u * dy]; // dy âm = trên mặt đất
  let lean = Math.sin(t * .9 + nv.pha) * .02 + (trang.noi ? dir * .06 : dir * .045) + (trang.gian ? dir * .07 : 0); // cả hai ngả về phía nhau
  let dip = trang.noi ? -Math.abs(Math.sin(t * 6.4 + nv.pha)) * 3 : 0;
  const quay = trang.quay || 0;
  // tay gần vươn về phía đối thoại, tay xa thu sát thân (đứng nghiêng)
  let hands = [T(-59 + (dir < 0 ? 14 : 22), hipY - 6 - (dir < 0 ? 10 : 0)),
               T(59 - (dir > 0 ? 14 : 22), hipY - 6 - (dir > 0 ? 10 : 0))];
  // chân bước về phía người đối thoại, chân sau trụ
  let feet = dir > 0 ? [T(-30, 0), T(52, 0)] : [T(-52, 0), T(30, 0)];
  let mouth = 'smile', gaze = [(trang.nhin || 0), 0];
  const tronDiem = (a, b) => [tron(a[0], b[0], k), tron(a[1], b[1], k)];
  const dat = (tayT, tayP) => { if (tayT) hands[0] = tronDiem(hands[0], tayT); if (tayP) hands[1] = tronDiem(hands[1], tayP); };
  if (trang.noi && !trang.cu) {
    const vung = Math.sin(t * 5.4 + nv.pha);
    const w = T(dir * (76 + vung * 8), hipY - 34 - Math.abs(vung) * 14);
    if (dir > 0) hands[1] = w; else hands[0] = w;
  }
  switch (trang.cu) {
    case 'chi': dat(dir < 0 ? T(-112, shY + 2) : null, dir > 0 ? T(112, shY + 2) : null); lean += dir * .06 * k; break;
    case 'giotay': dat(dir < 0 ? T(-72, shY - 82) : null, dir > 0 ? T(72, shY - 82) : null); break;
    case 'vay': { const w = T(dir * 80 + Math.sin(t * 8) * 12, shY - 86); dat(dir < 0 ? w : null, dir > 0 ? w : null); break; }
    case 'ommat': dat(T(-54, -192), T(66, -192)); lean += .10 * k; mouth = 'frown'; gaze = [0, .8]; break;
    case 'khoc': dat(T(-52, -178), T(64, -178)); lean += .08 * k; mouth = 'frown'; gaze = [0, .8]; break;
    case 'khoanh': case 'quaydi': dat(T(36, hipY - 40), T(-36, hipY - 30)); if (trang.cu === 'quaydi') { lean -= dir * .12 * k; gaze = [-dir, 0]; mouth = 'neutral'; } break;
    case 'quy': dip += 40 * k; feet = [T(-58, 0), T(30, 0)]; dat(T(-24, -52), T(24, -52)); lean += .10 * k; mouth = 'frown'; gaze = [0, .6]; break;
    case 'om': dat(T(dir * 66, hipY - 44), T(dir * 80, hipY - 22)); lean += dir * .08 * k; break;
    case 'dua': dat(dir < 0 ? T(-94, hipY - 36) : null, dir > 0 ? T(94, hipY - 36) : null); break;
    case 'tat': { const w = T(dir * (86 + Math.sin(t * 9) * 16), shY - 6 + Math.cos(t * 9) * 14); dat(dir < 0 ? w : null, dir > 0 ? w : null); lean += dir * .08 * k; break; }
    case 'cuoi': dat(T(-80, hipY - 20), T(80, hipY - 20)); lean -= .06 * k; break;
    case 'lacdau': lean += Math.sin(t * 8.5) * .14 * k; mouth = 'neutral'; break;
    case 'gatdau': dip += Math.abs(Math.sin(t * 5.2)) * 7 * k; break;
    case 'run': lean += Math.sin(t * 26) * .02 * k; mouth = 'oh'; break;
  }
  if (trang.noi && trang.mieng > .45 && mouth === 'smile') mouth = 'oh';
  if (trang.gian && mouth === 'smile') mouth = 'neutral';
  const blink = ((t + nv.pha) % 3.4) < .10;
  x.globalAlpha = trang.mo == null ? 1 : trang.mo;
  veActor(nv, px, matDat, u, { t: t + nv.pha, lean, dip, hands, feet, gaze, blink, mouth, quay, tear: trang.cu === 'khoc' && k > .3 });
  x.globalAlpha = 1;
  if (trang.noi) { // gạch màu giày dưới chân người nói
    x.strokeStyle = nv.giay; x.lineWidth = 6 * u; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px - 44 * u, matDat + 14 * u); x.lineTo(px + 44 * u, matDat + 14 * u); x.stroke();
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
// Dàn cảnh điện ảnh theo câu: người nói TRƯỚC lệch một bên, lớn nhất, quay 3/4
// về người nghe; người nghe SAU phía đối diện, nhỏ hơn, quay hẳn về người nói;
// người thứ ba sâu nhất, nhỏ + mờ. Bên của người nói theo thứ tự vai (chẵn trái).
function danCanh(cau, tren) {
  const o = {};
  const noi = cau && tren.find(n => n.ten === cau.ten);
  if (!noi || tren.length === 1) {
    tren.forEach((nv, i) => { o[nv.ten] = { fx: tren.length === 1 ? .5 : .3 + i * .4, fy: .855, s: 1.05, quay: 0, mo: 1, huong: 1 }; });
    return o;
  }
  const ben = (DANH.indexOf(noi) % 2 === 0) ? -1 : 1; // -1 người nói bên trái
  const khac = tren.filter(n => n !== noi);
  o[noi.ten] = { fx: .5 + ben * .18, fy: .878, s: 1.04, quay: -ben * .72, mo: 1, huong: -ben };
  o[khac[0].ten] = { fx: .5 - ben * .26, fy: .812, s: .78, quay: ben * 1, mo: .97, huong: ben };
  if (khac[1]) o[khac[1].ten] = { fx: .5 - ben * .02, fy: .718, s: .56, quay: ben * .8, mo: .68, huong: ben };
  return o;
}
function tronDan(a, b, k) { // nội suy dàn cảnh khi đổi người nói, không nhảy cắt
  const o = {};
  for (const ten in b) {
    const u = a[ten] || b[ten], v = b[ten];
    o[ten] = { fx: tron(u.fx, v.fx, k), fy: tron(u.fy, v.fy, k), s: tron(u.s, v.s, k),
               quay: tron(u.quay, v.quay, k), mo: tron(u.mo, v.mo, k), huong: v.huong };
  }
  return o;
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
  const kDan = hien ? muot((t - hien.t0) / 0.85) : 1;
  const DAN = tronDan(danCanh(truoc, tren), danCanh(hien, tren), kDan);
  const oCua = nv => DAN[nv.ten];

  // camera: zoom rất nhẹ vào người nói, không rung tay (nét phẳng cần ổn định)
  const dichCam = c => {
    const nv = c && DANH.find(n => n.ten === c.ten);
    if (!nv || !tren.includes(nv)) return { fx: 0.5, z: 1.0 };
    return { fx: 0.5, z: 1.0 }; // dàn cảnh đã có chiều sâu, camera đứng yên không cắt khung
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
    const huong = o.huong || 1; // cử chỉ hướng đúng về người đối thoại
    const env = KB.env && KB.env.length ? KB.env[kep(Math.floor(t * 60), 0, KB.env.length - 1)] : 0;
    const mieng = noi ? kep(0.25 + env * 0.95 + Math.sin(t * 17 + nv.pha) * 0.14, 0, 1) : 0;
    const gian = noi && /!/.test(hien.loi) ? 0.8 : 0;
    veNguoi(nv, o.fx * W, o.fy * H, H * 0.44 * o.s, t,
      { noi, cu, k, huong, mieng, gian, quay: o.quay, mo: o.mo, nhin: huong * (noi ? 0.7 : 1) });
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (hien && hien.ket) veKet(hien, t);
  else vePhuDe(hien, nguoiNoi);
  veTieuDe(t);
  return cv.toDataURL('image/jpeg', 0.88);
};
