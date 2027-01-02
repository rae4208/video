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
  // vai quan hệ/nghề cụ thể xét trước "tổng tài" (vợ/thư ký của tổng tài...)
  if (/me bim|bo bim|bim sua/.test(mo)) return 'bim';
  if (/tap hoa/.test(mo)) return 'bataphoa';
  if (/lao cong|quet rac|ve sinh duong/.test(mo)) return 'laocong';
  if (/ban banh|tiem banh|lam banh/.test(mo)) return 'banbanh';
  if (/shipper|shiper|giao hang/.test(mo)) return 'shipper';
  if (/ke toan/.test(mo)) return 'ketoan';
  if (/nhan su|tuyen dung/.test(mo)) return 'nhansu';
  if (/hoc sinh|sinh vien/.test(mo)) return 'hocsinh';
  if (/giao vien|co giao|thay giao|giao su/.test(mo)) return 'giaovien';
  if (/dau bep|phu bep|bep truong/.test(mo)) return 'daubep';
  if (/canh sat|cong an/.test(mo)) return 'canhsat';
  if (/cuu hoa|chua chay/.test(mo)) return 'cuuhoa';
  if (/cong nhan|tho xay|ky su cong trinh/.test(mo)) return 'congnhan';
  if (/nong dan(?! xua)|lam ruong|trong lua/.test(mo)) return 'nongdan';
  if (/streamer|livestream|live stream|youtuber|tiktoker/.test(mo)) return 'streamer';
  if (/luat su/.test(mo)) return 'luatsu';
  if (/ngan hang|giao dich vien/.test(mo)) return 'nganhang';
  if (/taxi|tai xe/.test(mo)) return 'taxi';
  if (/sua xe|tho sua|garage/.test(mo)) return 'suaxe';
  if (/tho may|may do/.test(mo)) return 'thomay';
  if (/cat toc|tho toc|salon toc/.test(mo)) return 'cattoc';
  // thú cưng xét sau các nghề "thợ ..." (thỏ/thợ cùng dạng không dấu), trước vai người
  if (/\b(cho|cun)\b|cho muc|cho vang|cho den/.test(mo)) return 'cho';
  if (/\bmeo\b/.test(mo)) return 'meo';
  if (/\btho\b|tho trang/.test(mo)) return 'tho';
  if (/\bchim\b/.test(mo)) return 'chim';
  if (/\bngua\b/.test(mo)) return 'ngua';
  // cổ trang cụ thể xét trước các vai hiện đại trùng chữ (nông dân, bà, quan...)
  if (/nong dan xua nu|nong phu/.test(mo)) return 'nongdanxuanu';
  if (/nong dan xua/.test(mo)) return 'nongdanxuanam';
  if (/hiep khach nu|nu hiep/.test(mo)) return 'hiepkhachnu';
  if (/hiep khach/.test(mo)) return 'hiepkhachnam';
  if (/hoang de|\bvua\b/.test(mo)) return 'hoangde';
  if (/hoang hau/.test(mo)) return 'hoanghau';
  if (/quy phi/.test(mo)) return 'quyphi';
  if (/thai tu/.test(mo)) return 'thaitu';
  if (/vuong gia/.test(mo)) return 'vuonggia';
  if (/tieu thu/.test(mo)) return 'tieuthu';
  if (/cung nu/.test(mo)) return 'cungnu';
  if (/thai giam/.test(mo)) return 'thaigiam';
  if (/tuong quan/.test(mo)) return 'tuongquan';
  if (/dao si/.test(mo)) return 'daosi';
  if (/hoa thuong|su thay|thay chua/.test(mo)) return 'hoathuong';
  if (/ni co|su co/.test(mo)) return 'nico';
  if (/ba moi/.test(mo)) return 'bamoi';
  if (/quan huyen|tri huyen/.test(mo)) return 'quanhuyen';
  if (/nha dich|linh le/.test(mo)) return 'nhadich';
  if (/tu tai/.test(mo)) return 'tutai';
  if (/ca ky|ca nu/.test(mo)) return 'caky';
  if (/me chong|ba noi|ba ngoai|me gia|lao phu/.test(mo)) return 'mechong';
  if (/tra xanh|nguoi thu ba|tieu tam|ke thu ba/.test(mo)) return 'traxanh';
  if (/hon the|co dau|vo sap cuoi|thieu phu nhan|vo|ba chu/.test(mo)) return 'honthe';
  if (/thu ky|tro ly/.test(mo)) return 'thuky';
  if (/nu tong tai|nu ceo|nu giam doc|nu chu tich|nu doanh nhan/.test(mo)) return 'nutongtai';
  if (/tong tai|ceo|giam doc|chu tich|sep|doanh nhan|thieu gia/.test(mo)) return 'tongtai';
  if (/ve si|bao ve|can ve/.test(mo)) return 'vesi';
  if (/cong chua|co trang|xuyen khong/.test(mo)) return 'cotrang';
  if (/bac si|y ta|than y|duoc si/.test(mo)) return 'bacsi';
  if (/sat thu|chien than|dai ca|mafia/.test(mo)) return 'satthu';
  if (/nhan vien|van phong/.test(mo)) return 'thuky';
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
      nu: /\b(co|chi|nang|vo|me|ba|gai|nu|thu ky|tieu thu|cong chua|hon the|tra xanh|phu nhan|em gai|chi gai|ba chu|co dau|hoang hau|quy phi|cung nu|ni co|ba moi|ca ky|hiep khach nu|nong dan xua nu|meo|tho|chim)\b/.test(mo),
      pk: phuKien(mo),
      giay: MAU_GIAY[i % MAU_GIAY.length],
      pha: i * 2.13,
    });
  });
  // Bản ghép từ kho (trang Ghép nhân vật) chọn khi dựng: khớp tên nhân vật trong kịch bản
  // (vai lúc chọn) hoặc tên bản ghép thì vẽ đúng config ghép thay phụ kiện vai gốc.
  for (const nv of KB.kho_nv || []) {
    const g = nv && nv.ghep;
    if (!g || g.he !== 'nguoi-que' || !g.cfg || typeof g.cfg !== 'object') continue;
    const tenKhop = [nv.vai, nv.ten].map(s => khongDau(String(s || '').trim())).filter(Boolean);
    const d = DANH.find(n => tenKhop.includes(khongDau(n.ten.trim())));
    if (!d) continue;
    const cfg = {}; for (const [k, v] of Object.entries(g.cfg)) if (/^[A-Za-z][A-Za-z0-9_]{0,20}$/.test(k) && typeof v === 'string') cfg[k] = v;
    if (!Object.keys(cfg).length) continue;
    d.ghep = cfg; d.pk = '';
    if (g.nu !== undefined) d.nu = !!g.nu;
    if (/^#[0-9a-fA-F]{3,8}$/.test(String(g.giay || ''))) d.giay = g.giay;
  }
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
// hands: điểm tay màn hình để gắn đồ cầm tay (máy tính, khay bánh, cờ lê...)
function veGear(nv, face, pill, oval, netU, u, vai, trunk, hands) {
  const pk = nv.pk, mau = nv.giay;
  const poly = (diem, fill, wVien) => {
    x.beginPath(); diem.forEach((d, i) => i ? x.lineTo(d[0], d[1]) : x.moveTo(d[0], d[1]));
    x.closePath(); x.fillStyle = fill; x.fill();
    if (wVien) { x.strokeStyle = MUC; x.lineWidth = Math.max(1, wVien * u); x.lineJoin = 'round'; x.stroke(); }
  };
  const cungToc = (fill) => { // dải tóc trên đỉnh đầu, hở mặt như vành mũ gốc
    const arc = [];
    for (let i = 0; i <= 56; i++) arc.push(face(68 * Math.cos(i * Math.PI / 56), -28 - 68 * Math.sin(i * Math.PI / 56)));
    for (let i = 56; i >= 0; i--) arc.push(face(64 * Math.cos(i * Math.PI / 56), -24 - 50 * Math.sin(i * Math.PI / 56)));
    poly(arc, fill, 5);
  };
  const tocNu = (fill) => { // tóc dài hai bên mặt
    cungToc(fill || '#4a3226');
    for (const ben of [-1, 1]) pill(face(ben * 67, 26), 12, 72, 6, fill || '#4a3226', 4);
  };
  const tocNam = () => {
    const tuft = [[-23, -62], [-35, -87], [-3, -75], [18, -94], [21, -62]].map(d => face(d[0], d[1]));
    poly(tuft, MUC, 5);
  };
  const toc = () => nv.nu ? tocNu() : tocNam();
  const kinh = (mauKinh) => {
    for (const ben of [-1, 1]) pill(face(ben * 30 + 6, 4), 46, 36, 11, 'rgba(212,247,255,.55)', 6);
    netU([face(-2, 0), face(14, 0)], 6, mauKinh);
  };
  const caVat = (fill, nho) => poly([trunk(-13, -58), trunk(13, -58), trunk(9, nho ? -22 : -6), trunk(0, nho ? -12 : 8), trunk(-9, nho ? -22 : -6)], fill, 5);
  const theNhanVien = () => {
    netU([trunk(-24, -66), trunk(0, -38), trunk(24, -66)], 5, '#2456a6');
    pill(trunk(0, -24), 40, 30, 5, '#ffffff', 5);
    pill(trunk(0, -24), 40, 10, 4, '#2456a6', 3);
  };
  const tapDe = (fill) => {
    poly([trunk(-27, -60), trunk(27, -60), trunk(34, 14), trunk(-34, 14)], fill, 5);
    netU([trunk(-27, -60), trunk(-34, -78)], 5); netU([trunk(27, -60), trunk(34, -78)], 5);
  };
  const aoPhanQuang = (fill) => {
    poly([trunk(-24, -68), trunk(24, -68), trunk(30, 10), trunk(-30, 10)], fill, 5);
    pill(trunk(0, -34), 56, 13, 6, '#e8edf2', 4);
    netU([trunk(0, -68), trunk(0, 10)], 5, '#33404f');
  };
  const muDome = (fill, vanh) => { // mũ bảo hiểm / bảo hộ / kepi: chỏm + vành
    const arc = [];
    for (let i = 0; i <= 40; i++) arc.push(face(76 * Math.cos(i * Math.PI / 40), -18 - 94 * Math.sin(i * Math.PI / 40)));
    poly(arc, fill, 6);
    pill(face(6, -16), vanh || 158, 16, 8, fill, 5);
  };
  const muLuoi = (fill, nguoc) => {
    const arc = [];
    for (let i = 0; i <= 40; i++) arc.push(face(70 * Math.cos(i * Math.PI / 40), -24 - 80 * Math.sin(i * Math.PI / 40)));
    poly(arc, fill, 6);
    pill(face(nguoc ? -72 : 78, -22), 62, 14, 7, fill, 5);
  };
  // đồ cầm tay tại tay phải (hands[1]), tọa độ lệch theo đơn vị gốc
  const tay = hands && hands[1] ? hands[1] : trunk(59, -6);
  const T = (dx, dy) => [tay[0] + dx * u, tay[1] + dy * u];
  const keo = () => {
    netU([T(-6, -34), T(22, 22)], 6, '#8a97a8'); netU([T(24, -30), T(-14, 24)], 6, '#8a97a8');
    oval(T(-18, 30), 10, 13, 'rgba(255,255,255,.0)', 5); oval(T(26, 28), 10, 13, 'rgba(255,255,255,.0)', 5);
  };
  // ---------- cổ trang người que ----------
  const aoBao = (fill, vien) => { // áo bào: thân thang + cổ chéo + đai lưng
    poly([trunk(-30, -72), trunk(30, -72), trunk(42, 16), trunk(-42, 16)], fill, 5);
    netU([trunk(-26, -70), trunk(6, -34)], 7, vien || '#e0a81e');
    netU([trunk(26, -70), trunk(2, -38)], 7, vien || '#e0a81e');
    pill(trunk(0, -14), 78, 14, 6, vien || '#e0a81e', 4);
    oval(trunk(0, -14), 8, 8, '#1f9d7a', 3);
  };
  const tocBuiNam = (mauToc, tram) => { // búi nam + trâm ngang
    oval(face(0, -88), 27, 24, mauToc || MUC, 6); cungToc(mauToc || MUC);
    netU([face(-46, -88), face(46, -88)], 6, tram || '#e0a81e');
    oval(face(50, -88), 7, 7, tram || '#e0a81e', 3);
  };
  const tocDaiNam = () => { tocBuiNam(); for (const ben of [-1, 1]) pill(face(ben * 68, 34), 15, 92, 7, MUC, 5); };
  const muPhuong = (fill, ngoc) => { // mũ phượng hoàng hậu/quý phi: chóp nhọn + trâm rủ hai bên
    poly([face(-62, -52), face(-44, -104), face(-16, -72), face(6, -118), face(28, -72), face(52, -104), face(66, -52)], fill, 6);
    for (const dx of [-30, 6, 42]) oval(face(dx, -66), 8, 8, ngoc, 3);
    for (const ben of [-1, 1]) { netU([face(ben * 66, -52), face(ben * 88, 6)], 5, fill); oval(face(ben * 88, 14), 8, 11, ngoc, 3); }
  };
  const muCanhChuon = (fill) => { // mũ cánh chuồn quan huyện
    for (const ben of [-1, 1]) { poly([face(ben * 44, -66), face(ben * 112, -84), face(ben * 116, -58), face(ben * 48, -48)], fill, 5); oval(face(ben * 104, -70), 7, 7, '#ffcf43', 3); }
    pill(face(0, -66), 104, 44, 14, fill, 6); oval(face(0, -70), 12, 12, '#ffcf43', 4);
  };
  const kiem = () => { netU([T(0, 34), T(30, -52)], 8, '#c0c8d4'); netU([T(30, -52), T(38, -70)], 6, '#c0c8d4');
    netU([T(-8, 18), T(16, 30)], 8, '#e0a81e'); netU([T(0, 34), T(-8, 52)], 9, '#6a4530'); };
  const quatXep = (fill) => { poly([T(0, 30), T(-52, -34), T(0, -58), T(52, -34)], fill, 5);
    for (const dx of [-34, -12, 12, 34]) netU([T(0, 26), T(dx, -42)], 4, '#e0a81e'); };
  const quatTron = () => { netU([T(0, 36), T(6, -8)], 7, '#8a5a3a'); oval(T(8, -44), 38, 38, '#f9e8ec', 5);
    for (const [dx, dy] of [[-12, -56], [24, -62], [18, -28]]) oval(T(dx, dy), 8, 8, '#d63a5c', 3); };
  const phatTran = () => { netU([T(0, 40), T(16, -30)], 8, '#6a4530');
    for (let i = -3; i <= 3; i++) netU([T(16, -30), T(16 + i * 13, -92 + Math.abs(i) * 8)], 7, '#b8b0a0'); };
  const moGo = () => { oval(T(2, -6), 40, 32, '#b03a2e', 6);
    netU([T(-32, -18), T(2, -4), T(36, -18)], 5, '#7a241c');
    netU([T(-24, 34), T(28, -34)], 7, '#8a5a3a'); oval(T(32, -40), 10, 10, '#c98a5a', 4); };
  const chuoiHat = () => { for (let i = -3; i <= 3; i++) oval(trunk(i * 15, -46 + Math.abs(i) * -4), 8, 8, '#4a2c14', 3); };
  const khayTra = () => { pill(T(0, 20), 108, 14, 7, '#8a5a3a', 5);
    oval(T(-24, -2), 22, 17, '#ffffff', 5); netU([T(-44, -8), T(-58, 2)], 6, '#2456a6'); oval(T(-24, -20), 8, 6, '#2456a6', 3);
    pill(T(30, 4), 30, 24, 5, '#ffffff', 5); };
  const danTyBa = () => { oval(T(4, 16), 40, 48, '#c98a5a', 6);
    poly([T(-8, -22), T(-2, -92), T(16, -92), T(18, -22)], '#6a4530', 5);
    for (const dy of [-80, -62, -44]) { oval(T(-14, dy), 7, 7, MUC, 3); oval(T(24, dy), 7, 7, MUC, 3); }
    for (const dx of [-6, 4, 14]) netU([T(dx, -88), T(dx, 44)], 3, '#f4f1ea'); oval(T(4, 2), 10, 10, MUC, 3); };


  // ---------- ghép tự chọn: tóc / phụ kiện đầu / phụ kiện thân / đồ cầm tay ----------
  // nv.ghep = {toc, dau, than, cam, mauToc, mauPhu}; các phần lấy từ dàn vai ở trên.
  if (nv.ghep) {
    const gp = nv.ghep, mt = gp.mauToc || '#4a3226', mp = gp.mauPhu || '#d63a5c';
    // tóc
    if (gp.toc === 'nu') tocNu(mt);
    else if (gp.toc === 'cung') cungToc(mt);
    else if (gp.toc === 'bui') { oval(face(0, -86), 32, 28, mt, 6); cungToc(mt); }
    else if (gp.toc === 'nam') tocNam();
    // phụ kiện đầu
    if (gp.dau === 'kinh') kinh();
    else if (gp.dau === 'kinhden') { pill(face(6, 2), 122, 38, 18, MUC, 6); pill(face(74, 16), 18, 26, 8, '#2456a6', 4); netU([face(74, 28), face(88, 62), face(58, 92)], 4); }
    else if (gp.dau === 'kinh_tron') { for (const ben of [-1, 1]) oval(face(ben * 30 + 6, 4), 27, 25, 'rgba(212,247,255,.45)', 5); netU([face(-2, 0), face(14, 0)], 5); }
    else if (gp.dau === 'no_to') { for (const ben of [-1, 1]) oval(face(ben * 38, -72), 40, 24, mp, 6); oval(face(0, -72), 15, 15, '#d63a5c', 5); }
    else if (gp.dau === 'no_nho') { for (const ben of [-1, 1]) oval(face(52 + ben * 20, -62), 24, 15, mp, 5); oval(face(52, -62), 11, 11, '#ffcf43', 4); }
    else if (gp.dau === 'hoa_tai') { for (const ben of [-1, 1]) pill(face(ben * 72, 22), 16, 30, 8, '#ffcf43', 4); }
    else if (gp.dau === 'mu_bao_hiem') { muDome(mp); netU([face(-70, -10), face(-64, 34), face(-30, 58)], 5); }
    else if (gp.dau === 'mu_bao_ho') muDome(mp, 160);
    else if (gp.dau === 'mu_kepi') { muDome(mp, 150); pill(face(44, -14), 72, 14, 7, MUC, 5); oval(face(0, -58), 13, 13, '#ffcf43', 4); }
    else if (gp.dau === 'mu_cuu_hoa') muDome(mp, 176);
    else if (gp.dau === 'mu_luoi') muLuoi(mp);
    else if (gp.dau === 'mu_nguoc') muLuoi(mp, true);
    else if (gp.dau === 'mu_dau_bep') { pill(face(0, -78), 104, 62, 16, '#ffffff', 6); oval(face(0, -112), 46, 26, '#ffffff', 6); }
    else if (gp.dau === 'non_la') { poly([face(-104, -30), face(104, -30), face(0, -124)], '#e8c87a', 6); netU([face(-58, -66), face(58, -66)], 4, '#c9a24a'); netU([face(0, -124), face(-52, -32)], 4, '#c9a24a'); netU([face(0, -124), face(52, -32)], 4, '#c9a24a'); }
    else if (gp.dau === 'tai_nghe') { const arc = []; for (let i = 0; i <= 40; i++) arc.push(face(80 * Math.cos(i * Math.PI / 40), -6 - 80 * Math.sin(i * Math.PI / 40))); netU(arc, 10, mp); for (const ben of [-1, 1]) pill(face(ben * 78, 10), 30, 52, 12, mp, 5); netU([face(78, 34), face(56, 66)], 6, '#33404f'); oval(face(50, 70), 10, 10, '#33404f', 4); }
    else if (gp.dau === 'khan_che') pill(face(6, 42), 128, 52, 24, mp, 6);
    else if (gp.dau === 'khan_trum') { for (const ben of [-1, 1]) pill(face(ben * 70, 22), 16, 76, 8, mp, 5); }
    else if (gp.dau === 'guong_tran') oval(face(6, -52), 17, 17, '#d4f7ff', 5);
    else if (gp.dau === 'mu_co_trang') { pill(face(0, -72), 118, 40, 12, mp, 6); netU([face(-92, -56), face(92, -56)], 7, '#e0a81e'); oval(face(0, -74), 13, 13, '#ffcf43', 4); }
    // phụ kiện thân
    if (gp.than === 'cavat') caVat(mp);
    else if (gp.than === 'cavat_nho') caVat(mp, true);
    else if (gp.than === 'the') theNhanVien();
    else if (gp.than === 'tapde') tapDe(mp);
    else if (gp.than === 'phan_quang') aoPhanQuang(mp);
    else if (gp.than === 'vong_co') { netU([trunk(-30, -66), trunk(-16, -48), trunk(0, -42), trunk(16, -48), trunk(30, -66)], 5, '#e0a81e'); oval(trunk(0, -36), 10, 12, mp, 4); }
    else if (gp.than === 'chuoi_ngoc') { for (let i = -2; i <= 2; i++) oval(trunk(i * 11, -40 - Math.abs(i) * 4), 7.5, 7.5, '#fff3d6', 3); }
    else if (gp.than === 'khan_quang') poly([trunk(-30, -64), trunk(30, -64), trunk(0, -16)], mp, 5);
    else if (gp.than === 'ong_nghe') { netU([trunk(-28, -64), trunk(0, -34), trunk(28, -64)], 6, mp); oval(trunk(30, -26), 11, 11, '#c0c8d4', 4); }
    else if (gp.than === 'thuoc_day') { netU([trunk(-30, -66), trunk(-12, -30), trunk(12, -30), trunk(30, -66)], 9, '#ffcf43'); for (let i = -2; i <= 2; i++) netU([trunk(i * 11, -36), trunk(i * 11, -28)], 3, '#8a5a3a'); }
    else if (gp.than === 'huy_hieu') oval(trunk(-30, -44), 12, 12, '#ffcf43', 4);
    // đồ cầm tay
    if (gp.cam === 'may_tinh') { pill(T(6, 6), 62, 76, 8, '#33404f', 6); pill(T(6, -16), 46, 24, 4, '#bfe8d8', 4); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) oval(T(-12 + c * 18, 6 + r * 16), 5, 5, '#e8edf2'); }
    else if (gp.cam === 'ho_so') { pill(T(8, 4), 64, 82, 6, mp, 6); pill(T(8, 8), 48, 62, 4, '#ffffff', 4); netU([T(-8, -8), T(24, -8)], 5, '#8a97a8'); netU([T(-8, 8), T(24, 8)], 5, '#8a97a8'); }
    else if (gp.cam === 'khay_banh') { pill(T(0, 18), 104, 14, 7, '#c0c8d4', 5); for (const dx of [-34, 0, 34]) { oval(T(dx, 2), 20, 15, '#f0b35e', 5); oval(T(dx, -6), 7, 6, '#d63a5c', 3); } }
    else if (gp.cam === 'hop_hang') { pill(T(10, 10), 84, 72, 6, '#c98a5a', 6); netU([T(10, -26), T(10, 46)], 6, '#8a5a3a'); netU([T(-32, 10), T(52, 10)], 6, '#8a5a3a'); }
    else if (gp.cam === 'sach') { pill(T(6, 6), 66, 84, 6, mp, 6); pill(T(12, 6), 50, 70, 4, '#ffffff', 4); netU([T(-2, -14), T(26, -14)], 5, '#8a97a8'); netU([T(-2, 2), T(26, 2)], 5, '#8a97a8'); }
    else if (gp.cam === 'cap_sach') { pill(T(8, 16), 70, 62, 12, mp, 6); pill(T(8, 2), 44, 26, 8, '#ffcf43', 4); }
    else if (gp.cam === 'va') { netU([T(0, 30), T(14, -30)], 7, '#8a97a8'); oval(T(18, -42), 14, 18, '#c0c8d4', 5); }
    else if (gp.cam === 'duong') netU([T(0, 34), T(26, -34)], 11, '#33404f');
    else if (gp.cam === 'binh_cuu_hoa') { pill(T(8, 12), 44, 84, 14, '#d63a5c', 6); netU([T(8, -30), T(30, -48)], 7, '#33404f'); pill(T(8, 6), 44, 20, 4, '#ffffff', 3); }
    else if (gp.cam === 'bua') { netU([T(0, 36), T(10, -18)], 9, '#8a5a3a'); pill(T(16, -28), 52, 24, 6, '#8a97a8', 5); }
    else if (gp.cam === 'gio') { pill(T(6, 24), 76, 52, 10, '#c98a5a', 6); for (const dx of [-22, 0, 22]) netU([T(dx, 2), T(dx - 6, -34)], 6, '#e0a81e'); }
    else if (gp.cam === 'micro') { pill(T(4, 16), 26, 62, 12, '#33404f', 5); oval(T(4, -24), 20, 20, '#8a97a8', 5); }
    else if (gp.cam === 'cap') { pill(T(8, 22), 92, 66, 8, '#6a4530', 6); netU([T(-14, -10), T(-14, -26), T(30, -26), T(30, -10)], 7, '#6a4530'); pill(T(8, 22), 24, 16, 4, '#ffcf43', 4); }
    else if (gp.cam === 'the_vang') { pill(T(8, 2), 76, 48, 8, '#ffcf43', 6); netU([T(-24, -8), T(40, -8)], 7, '#8a5a3a'); }
    else if (gp.cam === 'vo_lang') { const ring = []; for (let i = 0; i <= 36; i++) ring.push(T(10 + 38 * Math.cos(i * Math.PI / 18), 6 + 38 * Math.sin(i * Math.PI / 18))); netU(ring, 9, '#33404f'); netU([T(-28, 6), T(48, 6)], 7, '#33404f'); }
    else if (gp.cam === 'co_le') { netU([T(0, 36), T(16, -22)], 10, '#8a97a8'); oval(T(20, -34), 17, 17, 'rgba(255,255,255,.0)', 9); }
    else if (gp.cam === 'keo') keo();
    else if (gp.cam === 'gio_hang') { pill(T(6, 26), 84, 56, 10, '#c98a5a', 6); netU([T(-28, 2), T(6, -30), T(40, 2)], 7, '#8a5a3a'); oval(T(-16, 6), 14, 14, '#d63a5c', 4); oval(T(18, 4), 14, 14, '#3a9d63', 4); }
    else if (gp.cam === 'choi') { netU([T(-6, 44), T(30, -64)], 9, '#8a5a3a'); for (let i = -2; i <= 2; i++) netU([T(30 + i * 4, -64), T(30 + i * 13, -104)], 7, '#e0a81e'); }
    else if (gp.cam === 'em_be') { pill(trunk(16, -26), 74, 58, 24, mp, 5); oval(trunk(16, -66), 27, 25, GIAY, 5); oval(trunk(8, -68), 3.5, 5, MUC); oval(trunk(24, -68), 3.5, 5, MUC); netU([trunk(10, -54), trunk(22, -54)], 4); oval(trunk(16, -92), 8, 8, '#ffcf43', 3); }
    return;
  }

  if (pk === 'tongtai') {
    cungToc(MUC); kinh(); caVat('#d63a5c');
  } else if (pk === 'nutongtai') {
    oval(face(0, -88), 30, 26, '#2a1c14', 6); // búi cao
    cungToc('#2a1c14'); kinh(); caVat('#d63a5c', true);
    for (const ben of [-1, 1]) pill(face(ben * 72, 24), 14, 26, 7, '#ffcf43', 4);
  } else if (pk === 'thuky') {
    tocNu('#5a3a2a');
    for (const ben of [-1, 1]) oval(face(52 + ben * 20, -62), 24, 15, '#2456a6', 5);
    oval(face(52, -62), 11, 11, '#ffcf43', 4);
    theNhanVien();
  } else if (pk === 'honthe') {
    tocNu('#3a2a20');
    for (const ben of [-1, 1]) pill(face(ben * 72, 22), 16, 30, 8, '#ffcf43', 4); // hoa tai
    netU([trunk(-30, -66), trunk(-16, -48), trunk(0, -42), trunk(16, -48), trunk(30, -66)], 5, '#e0a81e'); // vòng cổ
    oval(trunk(0, -36), 10, 12, '#d63a5c', 4);
  } else if (pk === 'mechong') {
    oval(face(0, -84), 34, 30, '#9aa3ad', 6); // búi tóc
    cungToc('#9aa3ad');
    for (const ben of [-1, 1]) oval(face(ben * 30 + 6, 4), 27, 25, 'rgba(212,247,255,.45)', 5);
    netU([face(-2, 0), face(14, 0)], 5);
    for (let i = -2; i <= 2; i++) oval(trunk(i * 11, -40 - Math.abs(i) * 4), 7.5, 7.5, '#fff3d6', 3); // chuỗi ngọc
  } else if (pk === 'traxanh') {
    tocNu('#6a3a24');
    for (const ben of [-1, 1]) oval(face(ben * 38, -72), 40, 24, '#ff7fa5', 6); // nơ hồng to
    oval(face(0, -72), 15, 15, '#d63a5c', 5);
  } else if (pk === 'vesi') {
    cungToc(MUC);
    pill(face(6, 2), 122, 38, 18, MUC, 6); // kính đen
    pill(face(74, 16), 18, 26, 8, '#2456a6', 4); // tai nghe
    netU([face(74, 28), face(88, 62), face(58, 92)], 4);
  } else if (pk === 'hoangde') {
    pill(face(0, -76), 124, 42, 12, '#e0a81e', 6); // mũ miện vàng
    pill(face(0, -104), 168, 18, 8, MUC, 5); // bảng miện đen
    for (const dx of [-64, -32, 0, 32, 64]) { netU([face(dx, -96), face(dx, -58)], 4, '#e0a81e'); oval(face(dx, -76), 5, 5, '#d63a5c', 2); } // chuỗi ngọc rủ
    aoBao('#e8b42e', '#b03a2e');
    pill(T(8, 4), 78, 58, 6, '#f7e8b8', 6); pill(T(8, -18), 78, 14, 5, '#b03a2e', 4); oval(T(34, 16), 10, 10, '#d63a5c', 3); // chiếu chỉ
  } else if (pk === 'hoanghau') {
    tocNu('#2a1c14'); muPhuong('#e0a81e', '#d63a5c');
    aoBao('#b03a2e', '#e0a81e'); quatXep('#f7e8b8');
  } else if (pk === 'quyphi') {
    tocNu('#3a2a4a'); muPhuong('#c0c8d4', '#a06ad0');
    aoBao('#7a4fa3', '#e8c8f0'); quatTron();
  } else if (pk === 'thaitu') {
    tocBuiNam(MUC, '#e0a81e'); aoBao('#f3ead2', '#e0a81e');
    netU([T(0, -6), T(4, 34)], 5, '#b03a2e'); oval(T(2, 14), 13, 16, '#1f9d7a', 4); // ngọc bội
  } else if (pk === 'vuonggia') {
    tocDaiNam(); aoBao('#2a3352', '#9fb2d8'); quatXep('#23232e');
  } else if (pk === 'tieuthu') {
    tocNu('#4a3226');
    for (const ben of [-1, 1]) { oval(face(ben * 44, -76), 22, 18, '#4a3226', 5); oval(face(ben * 44, -84), 9, 9, '#ff7fa5', 3); } // hai búi + hoa
    aoBao('#bfe0d2', '#3a9d7a');
    for (const [dx, dy] of [[-22, -30], [4, -44], [28, -28]]) oval(T(dx, dy), 13, 13, '#ff7fa5', 4); // bó hoa
    netU([T(2, 34), T(-14, -18)], 6, '#3a9d63'); netU([T(2, 34), T(22, -16)], 6, '#3a9d63');
  } else if (pk === 'cungnu') {
    cungToc('#4a3226');
    for (const ben of [-1, 1]) { oval(face(ben * 66, -58), 24, 24, '#4a3226', 5); oval(face(ben * 66, -58), 8, 8, '#d63a5c', 3); } // hai búi nơ đỏ
    aoBao('#f2c4bc', '#d63a5c'); khayTra();
  } else if (pk === 'thaigiam') {
    pill(face(0, -70), 116, 48, 14, '#1c2a32', 6); // mũ quan đen
    oval(face(0, -74), 12, 12, '#1f9d7a', 4);
    aoBao('#3c5f6e', '#1c2a32'); phatTran();
  } else if (pk === 'tuongquan') {
    poly([face(-66, -40), face(-58, -96), face(0, -118), face(58, -96), face(66, -40)], '#aeb8c4', 6); // mũ trụ bạc
    pill(face(0, -38), 140, 16, 8, '#8a97a8', 5);
    netU([face(0, -116), face(38, -148), face(80, -138)], 13, '#d63a5c'); // lông đỏ trên mũ
    oval(face(0, -66), 12, 14, '#e0a81e', 4);
    pill(trunk(0, -38), 84, 66, 12, '#aeb8c4', 6); // giáp
    for (const dy of [-58, -38, -18]) netU([trunk(-38, dy), trunk(38, dy)], 5, '#7a8896');
    oval(trunk(0, -40), 14, 14, '#e0a81e', 4); kiem();
  } else if (pk === 'hiepkhachnam') {
    tocBuiNam();
    pill(face(0, -44), 140, 20, 9, '#b03a2e', 5); // khăn buộc đầu đỏ
    netU([face(-68, -40), face(-96, 22)], 10, '#b03a2e'); // dải khăn bay
    aoBao('#4a5a52', '#b03a2e'); kiem();
  } else if (pk === 'hiepkhachnu') {
    tocNu('#241612'); oval(face(38, -82), 24, 20, '#241612', 5); // búi lệch
    netU([face(14, -84), face(66, -84)], 6, '#c0c8d4'); oval(face(70, -84), 7, 7, '#2a8fc9', 3); // trâm bạc
    aoBao('#eef3f8', '#2456a6'); kiem();
  } else if (pk === 'daosi') {
    tocBuiNam('#9aa3ad', '#8a5a3a'); // búi bạc + trâm gỗ
    aoBao('#f3f0e4', '#33404f');
    oval(trunk(0, -40), 17, 17, '#ffffff', 4); // bát quái
    poly([trunk(0, -57), trunk(17, -40), trunk(0, -23)], MUC, 3);
    oval(trunk(0, -48), 4, 4, '#ffffff'); oval(trunk(0, -32), 4, 4, MUC);
    phatTran();
  } else if (pk === 'hoathuong') {
    for (const dx of [-24, 0, 24]) oval(face(dx, -62), 5, 5, '#8a5a3a', 2); // chấm giới hương, đầu trọc
    aoBao('#d88a2e', '#7a4a1f');
    poly([trunk(-30, -72), trunk(-6, -72), trunk(34, -6), trunk(12, 2)], '#b03a2e', 5); // cà sa chéo
    chuoiHat(); moGo();
  } else if (pk === 'nico') {
    pill(face(0, -58), 132, 52, 20, '#8d9299', 6); // mũ ni xám
    netU([face(-58, -44), face(0, -66), face(58, -44)], 5, '#6a7078');
    aoBao('#8d9299', '#4a4a52'); chuoiHat(); moGo();
  } else if (pk === 'nongdanxuanam') {
    poly([face(-104, -30), face(104, -30), face(0, -124)], '#e8c87a', 6); // nón lá
    netU([face(-58, -66), face(58, -66)], 4, '#c9a24a'); netU([face(0, -124), face(-52, -32)], 4, '#c9a24a'); netU([face(0, -124), face(52, -32)], 4, '#c9a24a');
    aoBao('#7a5c3a', '#5a4632');
    netU([T(-4, 52), T(26, -72)], 9, '#8a5a3a'); // cuốc
    poly([T(26, -72), T(-26, -88), T(-38, -52), T(14, -50)], '#8a97a8', 5);
  } else if (pk === 'nongdanxuanu') {
    tocNu('#3a2a20'); oval(face(0, -84), 28, 24, '#3a2a20', 5); // búi tóc
    poly([face(-96, -34), face(96, -34), face(0, -116)], '#e8c87a', 6); // nón lá
    netU([face(-52, -66), face(52, -66)], 4, '#c9a24a');
    aoBao('#6b7a52', '#44503a');
    netU([T(0, 44), T(10, -26)], 8, '#8a5a3a'); // liềm
    poly([T(10, -26), T(52, -78), T(84, -52), T(30, -14)], '#c0c8d4', 5);
  } else if (pk === 'bamoi') {
    oval(face(0, -84), 32, 28, '#9aa3ad', 6); cungToc('#9aa3ad'); // búi bạc
    netU([face(-44, -84), face(44, -84)], 6, '#e0a81e'); oval(face(48, -84), 7, 7, '#d63a5c', 3);
    oval(face(-40, 34), 6, 6, MUC); // nốt ruồi
    aoBao('#a83a4a', '#e0a81e');
    pill(T(6, 8), 64, 80, 6, '#d63a5c', 6); // hồng bao mai mối
    oval(T(6, 2), 15, 15, '#ffcf43', 4);
    netU([T(-4, -6), T(16, -6)], 5, '#b03a2e'); netU([T(6, -14), T(6, 10)], 5, '#b03a2e');
  } else if (pk === 'quanhuyen') {
    muCanhChuon('#23232e');
    aoBao('#b03a2e', '#23232e');
    pill(T(6, 14), 104, 30, 8, '#6a4530', 6); // kinh đường mộc
    pill(T(6, 6), 104, 12, 5, '#8a5a3a', 4);
  } else if (pk === 'nhadich') {
    pill(face(0, -62), 122, 54, 16, '#243a58', 6); // mũ lính
    pill(face(0, -74), 52, 34, 6, '#e0a81e', 5); // thẻ bài trán
    netU([face(-14, -74), face(14, -74)], 6, '#b03a2e');
    aoBao('#2a4a7a', '#e0a81e');
    pill(trunk(-26, -44), 34, 42, 5, '#ffffff', 5); // thẻ bài ngực
    netU([trunk(-26, -56), trunk(-26, -32)], 6, '#b03a2e');
    netU([T(-2, 58), T(24, -84)], 13, '#b03a2e'); // gậy thủy hỏa côn
    netU([T(12, -14), T(18, -44)], 14, MUC); netU([T(4, 26), T(9, 0)], 14, MUC);
  } else if (pk === 'tutai') {
    tocBuiNam(MUC, '#3a9d7a'); aoBao('#eef3ee', '#3a9d7a');
    pill(T(6, 6), 64, 84, 6, '#2a4a7a', 6); // sách cổ
    pill(T(12, 6), 48, 70, 4, '#fdf6ec', 4);
    for (const dx of [-2, 12, 26]) netU([T(dx, -24), T(dx, 36)], 4, '#b8a888');
  } else if (pk === 'caky') {
    tocNu('#241612');
    for (const [dx, dy] of [[-44, -70], [0, -86], [44, -70]]) oval(face(dx, dy), 11, 11, '#ff7fa5', 4); // hoa cài tóc
    aoBao('#c2185b', '#f2c4dc'); danTyBa();
  } else if (pk === 'cotrang') {
    pill(face(0, -72), 118, 40, 12, '#b03a2e', 6); // mũ (công chúa/cổ trang generic)
    netU([face(-92, -56), face(92, -56)], 7, '#e0a81e'); // trâm ngang
    oval(face(0, -74), 13, 13, '#ffcf43', 4);
  } else if (pk === 'bacsi') {
    toc();
    oval(face(6, -52), 17, 17, '#d4f7ff', 5); // gương soi trán
    netU([trunk(-28, -64), trunk(0, -34), trunk(28, -64)], 6, '#1f9d7a'); // ống nghe
    oval(trunk(30, -26), 11, 11, '#c0c8d4', 4);
  } else if (pk === 'satthu') {
    cungToc(MUC);
    pill(face(6, 42), 128, 52, 24, '#33404f', 6); // khăn che nửa mặt
  } else if (pk === 'ketoan') {
    tocNu('#3a2a20'); kinh();
    pill(T(6, 6), 62, 76, 8, '#33404f', 6); // máy tính
    pill(T(6, -16), 46, 24, 4, '#bfe8d8', 4);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) oval(T(-12 + c * 18, 6 + r * 16), 5, 5, '#e8edf2');
  } else if (pk === 'nhansu') {
    toc(); theNhanVien();
    pill(T(8, 4), 64, 82, 6, '#2456a6', 6); // hồ sơ
    pill(T(8, 8), 48, 62, 4, '#ffffff', 4);
    netU([T(-8, -8), T(24, -8)], 5, '#8a97a8'); netU([T(-8, 8), T(24, 8)], 5, '#8a97a8');
  } else if (pk === 'banbanh') {
    tocNu('#6a3a24'); tapDe('#ff7fa5');
    pill(T(0, 18), 104, 14, 7, '#c0c8d4', 5); // khay
    for (const dx of [-34, 0, 34]) { oval(T(dx, 2), 20, 15, '#f0b35e', 5); oval(T(dx, -6), 7, 6, '#d63a5c', 3); }
  } else if (pk === 'shipper') {
    muDome('#1f9d7a');
    netU([face(-70, -10), face(-64, 34), face(-30, 58)], 5); // quai mũ
    aoPhanQuang('#1f9d7a');
    pill(T(10, 10), 84, 72, 6, '#c98a5a', 6); // hộp hàng
    netU([T(10, -26), T(10, 46)], 6, '#8a5a3a'); netU([T(-32, 10), T(52, 10)], 6, '#8a5a3a');
  } else if (pk === 'giaovien') {
    toc(); kinh();
    pill(T(6, 6), 66, 84, 6, '#b03a2e', 6); // sách
    pill(T(12, 6), 50, 70, 4, '#ffffff', 4);
    netU([T(-2, -14), T(26, -14)], 5, '#8a97a8'); netU([T(-2, 2), T(26, 2)], 5, '#8a97a8');
  } else if (pk === 'hocsinh') {
    if (nv.nu) { tocNu('#2a1c14');
      for (const ben of [-1, 1]) oval(face(ben * 62, -58), 15, 15, '#d63a5c', 4);
    } else tocNam();
    poly([trunk(-30, -64), trunk(30, -64), trunk(0, -16)], '#d63a5c', 5); // khăn quàng đỏ
    pill(T(8, 16), 70, 62, 12, '#2456a6', 6); // cặp sách
    pill(T(8, 2), 44, 26, 8, '#ffcf43', 4);
  } else if (pk === 'daubep') {
    pill(face(0, -78), 104, 62, 16, '#ffffff', 6); // mũ đầu bếp
    oval(face(0, -112), 46, 26, '#ffffff', 6);
    tapDe('#ffffff');
    netU([T(0, 30), T(14, -30)], 7, '#8a97a8'); oval(T(18, -42), 14, 18, '#c0c8d4', 5); // vá
  } else if (pk === 'canhsat') {
    muDome('#2456a6', 150);
    pill(face(44, -14), 72, 14, 7, MUC, 5); // lưỡi trai kepi
    oval(face(0, -58), 13, 13, '#ffcf43', 4); // huy hiệu mũ
    oval(trunk(-30, -44), 12, 12, '#ffcf43', 4); // sao ngực
    netU([T(0, 34), T(26, -34)], 11, '#33404f'); // dùi cui
  } else if (pk === 'cuuhoa') {
    muDome('#d63a5c', 176); // mũ đỏ vành rộng
    aoPhanQuang('#e08a1e');
    pill(T(8, 12), 44, 84, 14, '#d63a5c', 6); // bình cứu hỏa
    netU([T(8, -30), T(30, -48)], 7, '#33404f');
    pill(T(8, 6), 44, 20, 4, '#ffffff', 3);
  } else if (pk === 'congnhan') {
    muDome('#ffcf43', 160); // mũ bảo hộ vàng
    aoPhanQuang('#e08a1e');
    netU([T(0, 36), T(10, -18)], 9, '#8a5a3a'); // búa
    pill(T(16, -28), 52, 24, 6, '#8a97a8', 5);
  } else if (pk === 'nongdan') {
    poly([face(-104, -30), face(104, -30), face(0, -124)], '#e8c87a', 6); // nón lá
    netU([face(-58, -66), face(58, -66)], 4, '#c9a24a'); netU([face(0, -124), face(-52, -32)], 4, '#c9a24a'); netU([face(0, -124), face(52, -32)], 4, '#c9a24a');
    pill(T(6, 24), 76, 52, 10, '#c98a5a', 6); // giỏ
    for (const dx of [-22, 0, 22]) netU([T(dx, 2), T(dx - 6, -34)], 6, '#e0a81e'); // lúa
  } else if (pk === 'streamer') {
    if (nv.nu) cungToc('#4a3226'); else tocNam();
    const arc = [];
    for (let i = 0; i <= 40; i++) arc.push(face(80 * Math.cos(i * Math.PI / 40), -6 - 80 * Math.sin(i * Math.PI / 40)));
    netU(arc, 10, '#7a4fa3'); // vòng tai nghe
    for (const ben of [-1, 1]) pill(face(ben * 78, 10), 30, 52, 12, '#7a4fa3', 5);
    netU([face(78, 34), face(56, 66)], 6, '#33404f'); oval(face(50, 70), 10, 10, '#33404f', 4); // mic gắn
    pill(T(4, 16), 26, 62, 12, '#33404f', 5); oval(T(4, -24), 20, 20, '#8a97a8', 5); // micro cầm tay
  } else if (pk === 'luatsu') {
    toc(); caVat('#2456a6');
    pill(T(8, 22), 92, 66, 8, '#6a4530', 6); // cặp táp
    netU([T(-14, -10), T(-14, -26), T(30, -26), T(30, -10)], 7, '#6a4530');
    pill(T(8, 22), 24, 16, 4, '#ffcf43', 4);
  } else if (pk === 'nganhang') {
    tocNu('#2a1c14');
    poly([trunk(-26, -64), trunk(26, -64), trunk(0, -30)], '#1f9d7a', 5); // khăn quàng cổ
    theNhanVien();
    pill(T(8, 2), 76, 48, 8, '#ffcf43', 6); // thẻ vàng
    netU([T(-24, -8), T(40, -8)], 7, '#8a5a3a');
  } else if (pk === 'taxi') {
    muLuoi('#ffcf43');
    pill(face(6, -52), 52, 24, 6, '#ffffff', 4); // biển trên mũ
    const ring = [];
    for (let i = 0; i <= 36; i++) ring.push(T(10 + 38 * Math.cos(i * Math.PI / 18), 6 + 38 * Math.sin(i * Math.PI / 18)));
    netU(ring, 9, '#33404f'); // vô lăng
    netU([T(-28, 6), T(48, 6)], 7, '#33404f');
  } else if (pk === 'suaxe') {
    muLuoi('#33404f', true); // mũ ngược
    oval(face(-44, 34), 11, 8, 'rgba(25,36,57,.55)'); // vết dầu
    aoPhanQuang('#5a6a7a');
    netU([T(0, 36), T(16, -22)], 10, '#8a97a8'); // cờ lê
    oval(T(20, -34), 17, 17, 'rgba(255,255,255,.0)', 9);
  } else if (pk === 'thomay') {
    tocNu('#5a3a2a');
    netU([trunk(-30, -66), trunk(-12, -30), trunk(12, -30), trunk(30, -66)], 9, '#ffcf43'); // thước dây
    for (let i = -2; i <= 2; i++) netU([trunk(i * 11, -36), trunk(i * 11, -28)], 3, '#8a5a3a');
    keo();
  } else if (pk === 'cattoc') {
    toc();
    keo();
    pill(T(-34, 6), 16, 66, 6, '#d63a5c', 5); // lược
    for (let i = 0; i < 5; i++) netU([T(-42, -18 + i * 13), T(-54, -18 + i * 13)], 5, '#d63a5c');
  } else if (pk === 'bim') {
    if (nv.nu) tocNu('#4a3226'); else tocNam();
    pill(trunk(16, -26), 74, 58, 24, nv.nu ? '#ff7fa5' : '#2a8fc9', 5); // thân em bé bế trước ngực
    oval(trunk(16, -66), 27, 25, GIAY, 5); // đầu em bé
    oval(trunk(8, -68), 3.5, 5, MUC); oval(trunk(24, -68), 3.5, 5, MUC);
    netU([trunk(10, -54), trunk(22, -54)], 4);
    oval(trunk(16, -92), 8, 8, '#ffcf43', 3); // chỏm tóc bé
  } else if (pk === 'bataphoa') {
    oval(face(0, -84), 32, 28, '#9aa3ad', 6);
    cungToc('#9aa3ad'); kinh(); tapDe('#1f9d7a');
    pill(T(6, 26), 84, 56, 10, '#c98a5a', 6); // giỏ hàng
    netU([T(-28, 2), T(6, -30), T(40, 2)], 7, '#8a5a3a');
    oval(T(-16, 6), 14, 14, '#d63a5c', 4); oval(T(18, 4), 14, 14, '#3a9d63', 4);
  } else if (pk === 'laocong') {
    cungToc('#2a8fc9');
    for (const ben of [-1, 1]) pill(face(ben * 70, 22), 16, 76, 8, '#2a8fc9', 5); // khăn trùm
    aoPhanQuang('#3a9d63');
    netU([T(-6, 44), T(30, -64)], 9, '#8a5a3a'); // cán chổi
    for (let i = -2; i <= 2; i++) netU([T(30 + i * 4, -64), T(30 + i * 13, -104)], 7, '#e0a81e');
  } else if (nv.nu) {
    tocNu();
    pill(face(56, -56), 30, 16, 8, mau, 4); // kẹp tóc
  } else {
    tocNam();
  }
}


// thú cưng người que: thân oval + chân que + đầu tròn, cùng hệ đơn vị gốc
// (mặt đất 0, người cao ~362). Miệng theo o.mouth, mắt theo gaze/blink.
const THU_QUE = { cho: 1, meo: 1, tho: 1, chim: 1, ngua: 1 };
function veThuQue(nv, px, ground, u, o) {
  const t = o.t || 0, gx = (o.gaze || [0, 0])[0] * 5;
  const P = (dx, dy) => [px + u * dx, ground + u * dy];
  const oval = (c, rx, ry, fill, vien) => {
    x.beginPath(); x.ellipse(c[0], c[1], rx * u, ry * u, 0, 0, 7);
    x.fillStyle = fill; x.fill();
    if (vien) { x.strokeStyle = MUC; x.lineWidth = Math.max(1, vien * u); x.stroke(); }
  };
  const netU = (diem, w, mau) => {
    x.strokeStyle = mau || MUC; x.lineWidth = Math.max(1, w * u); x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); diem.forEach((d, i) => i ? x.lineTo(d[0], d[1]) : x.moveTo(d[0], d[1])); x.stroke();
    for (const c of diem) oval(c, w / 2, w / 2, mau || MUC);
  };
  const poly = (diem, fill, vien) => {
    x.beginPath(); diem.forEach((d, i) => i ? x.lineTo(d[0], d[1]) : x.moveTo(d[0], d[1]));
    x.closePath(); x.fillStyle = fill; x.fill();
    if (vien) { x.strokeStyle = MUC; x.lineWidth = Math.max(1, vien * u); x.lineJoin = 'round'; x.stroke(); }
  };
  const mat = (dx, dy, r) => { if (o.blink) netU([P(dx - r, dy), P(dx + r, dy)], 4);
    else { oval(P(dx + gx, dy), r * .62, r, MUC); oval(P(dx + gx + 2, dy - 3), 2, 2.6, GIAY); } };
  const mieng = (dx, dy) => { if (o.mouth === 'oh') oval(P(dx, dy), 7, 9, MUC);
    else if (o.mouth === 'frown') netU([P(dx - 10, dy + 6), P(dx, dy - 2), P(dx + 10, dy + 6)], 4);
    else if (o.mouth === 'neutral') netU([P(dx - 10, dy), P(dx + 10, dy)], 4);
    else netU([P(dx - 11, dy - 4), P(dx, dy + 5), P(dx + 11, dy - 4)], 4); };
  x.fillStyle = 'rgba(25,36,57,.15)';
  x.beginPath(); x.ellipse(px, ground + 5 * u, 86 * u, 9 * u, 0, 0, 7); x.fill();
  const bob = Math.sin(t * 3.2) * 2;
  if (nv.pk === 'cho') {
    netU([P(-72, -96), P(-108, -132 + Math.sin(t * 9) * 10)], 13, '#b06d24'); // đuôi vẫy
    for (const dx of [-52, -30, 44, 66]) netU([P(dx, -52), P(dx, -6)], 12);
    oval(P(0, -82 + bob), 80, 44, '#e8b06a', 7);
    oval(P(8, -62 + bob), 50, 26, '#f8e2b0');
    oval(P(76, -124 + bob), 42, 40, '#e8b06a', 7); // đầu
    poly([P(48, -148 + bob), P(34, -96 + bob), P(62, -104 + bob)], '#b06d24', 5); // tai cụp
    oval(P(104, -106 + bob), 24, 18, '#f8e2b0', 5); oval(P(122, -114 + bob), 8, 7, MUC); // mõm + mũi
    mat(84, -134 + bob, 8); mieng(104, -92 + bob);
    netU([P(48, -96 + bob), P(66, -76 + bob)], 10, '#d63a5c'); oval(P(64, -70 + bob), 7, 7, '#ffcf43', 3); // vòng cổ
  } else if (nv.pk === 'meo') {
    netU([P(-58, -72), P(-96, -96), P(-90, -152 + Math.sin(t * 5) * 8)], 11, '#d97f3a'); // đuôi cong
    for (const dx of [-42, -22, 36, 54]) netU([P(dx, -42), P(dx, -6)], 11);
    oval(P(0, -66 + bob), 66, 37, '#f0a35e', 7);
    for (const dx of [-34, -10, 14]) netU([P(dx, -100 + bob), P(dx + 4, -80 + bob)], 7, '#d97f3a'); // vằn
    oval(P(62, -102 + bob), 37, 35, '#f0a35e', 7);
    poly([P(36, -124 + bob), P(30, -160 + bob), P(58, -136 + bob)], '#f0a35e', 5); // tai nhọn
    poly([P(74, -134 + bob), P(90, -164 + bob), P(94, -124 + bob)], '#f0a35e', 5);
    poly([P(40, -132 + bob), P(38, -148 + bob), P(52, -136 + bob)], '#ff9fb4');
    mat(70, -110 + bob, 7.5);
    poly([P(88, -96 + bob), P(100, -96 + bob), P(94, -88 + bob)], '#d63a5c', 3); mieng(94, -80 + bob);
    for (const i of [-1, 0, 1]) netU([P(92, -90 + bob + i * 6), P(122, -94 + bob + i * 10)], 3, '#8a6a4a'); // ria
    netU([P(38, -80 + bob), P(54, -62 + bob)], 9, '#2456a6'); oval(P(54, -56 + bob), 6, 6, '#ffcf43', 3);
  } else if (nv.pk === 'tho') {
    oval(P(-66, -52), 19, 19, '#ffffff', 5); // đuôi bông
    oval(P(-34, -14), 40, 14, '#f4f1ea', 6); oval(P(42, -12), 24, 12, '#f4f1ea', 6); // chân
    oval(P(0, -60 + bob), 66, 45, '#f4f1ea', 7);
    oval(P(58, -94 + bob), 36, 34, '#f4f1ea', 7);
    for (const [dx, nghieng] of [[44, -14], [70, 12]]) // tai dài
      oval(P(dx + nghieng * .4, -162 + bob), 13, 44, '#f4f1ea', 6);
    for (const [dx, nghieng] of [[44, -14], [70, 12]])
      oval(P(dx + nghieng * .4, -160 + bob), 6, 32, '#f6a9b4');
    mat(66, -102 + bob, 7.5);
    poly([P(84, -88 + bob), P(94, -88 + bob), P(89, -81 + bob)], '#d63a5c', 3);
    poly([P(82, -78 + bob), P(94, -78 + bob), P(94, -64 + bob), P(82, -64 + bob)], '#ffffff', 4); // răng cửa
    netU([P(88, -78 + bob), P(88, -64 + bob)], 3, '#c9b8a8');
    if (o.mouth === 'oh') oval(P(88, -56 + bob), 7, 8, MUC);
  } else if (nv.pk === 'chim') {
    for (const i of [-1, 0, 1]) poly([P(-44, -76), P(-104, -44 + i * 20), P(-40, -54)], '#2a7a9e', 5); // đuôi lông
    for (const dx of [-12, 16]) { netU([P(dx, -36), P(dx, -4)], 7, '#e08a1e');
      netU([P(dx - 13, -2), P(dx + 14, -2)], 6, '#e08a1e'); }
    oval(P(0, -84 + bob), 58, 52, '#3a9ec4', 7); // thân
    oval(P(22, -62 + bob), 32, 38, '#ffcf43'); // ức vàng
    oval(P(-16, -96 + bob), 34, 26, '#2a7a9e', 6); // cánh
    netU([P(-36, -104 + bob), P(-4, -88 + bob)], 5, '#bfe8f5');
    oval(P(44, -146 + bob), 33, 32, '#3a9ec4', 7); // đầu
    for (const dx of [-12, 2, 16]) netU([P(38 + dx * .5, -174 + bob), P(38 + dx, -198 + bob)], 8, '#2a7a9e'); // mào
    poly([P(72, -152 + bob), P(108, -144 + bob), P(72, -134 + bob)], '#e08a1e', 5); // mỏ trên
    poly([P(72, -134 + bob), P(100, o.mouth === 'oh' ? -116 + bob : -128 + bob), P(70, -124 + bob)], '#c4761f', 4); // mỏ dưới
    mat(52, -154 + bob, 7.5);
  } else if (nv.pk === 'ngua') {
    px -= 22 * u;
    netU([P(-100, -150), P(-132, -96), P(-120, -36 + Math.sin(t * 5) * 6)], 20, '#6a4530'); // đuôi
    for (const dx of [-76, -50, 62, 88]) netU([P(dx, -96), P(dx, -6)], 13);
    oval(P(0, -134 + bob), 106, 54, '#b87a4a', 7);
    oval(P(4, -108 + bob), 70, 32, '#d8a86a');
    poly([P(-40, -186 + bob), P(40, -186 + bob), P(48, -138 + bob), P(-48, -138 + bob)], '#b03a2e', 6); // yên
    poly([P(-40, -186 + bob), P(40, -186 + bob), P(43, -168 + bob), P(-43, -168 + bob)], '#e0a81e', 4);
    poly([P(74, -168 + bob), P(112, -226 + bob), P(142, -214 + bob), P(106, -138 + bob)], '#b87a4a', 7); // cổ
    netU([P(82, -178 + bob), P(116, -228 + bob)], 18, '#6a4530'); // bờm
    oval(P(140, -222 + bob), 34, 30, '#b87a4a', 7); // đầu
    poly([P(118, -242 + bob), P(110, -274 + bob), P(132, -250 + bob)], '#b87a4a', 5); // tai
    poly([P(146, -248 + bob), P(154, -278 + bob), P(164, -242 + bob)], '#b87a4a', 5);
    oval(P(162, -204 + bob), 22, 19, '#d8a86a', 5); // mõm
    oval(P(154, -200 + bob), 4, 6, MUC); oval(P(172, -202 + bob), 4, 6, MUC);
    mat(132, -232 + bob, 8); mieng(162, -186 + bob);
    netU([P(116, -206 + bob), P(148, -192 + bob)], 6, '#6a4530'); // dây cương
  }
}

// draw_actor() gốc: x/ground tâm đứng, lean radian, dip dịch hông, hands/feet
// điểm màn hình trái-phải, gaze hướng mắt, blink, mouth smile/oh/neutral.
function veActor(nv, px, ground, u, o) {
  if (THU_QUE[nv.pk]) return veThuQue(nv, px, ground, u * 1.18, o);
  const t = o.t || 0, lean = o.lean || 0, dip = o.dip || 0;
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
  // nét cong mượt qua khớp giữa (tay/chân/thân) thay gấp khúc cứng
  const netCong = (a, mid, b, w, mau) => {
    x.strokeStyle = mau || MUC; x.lineWidth = pxW(w); x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(a[0], a[1]);
    x.quadraticCurveTo(mid[0], mid[1], b[0], b[1]); x.stroke();
    oval(a, w / 2, w / 2, mau || MUC); oval(b, w / 2, w / 2, mau || MUC);
  };
  const pill = (c, w, h, r, fill, vien) => {
    hcn(c[0] - u * w / 2, c[1] - u * h / 2, u * w, u * h, pxW(r));
    x.fillStyle = fill; x.fill();
    x.strokeStyle = MUC; x.lineWidth = pxW(vien == null ? 5 : vien); x.stroke();
  };
  // tỉ lệ mới: chân 150, thân 95, đầu rx57/ry54 (tổng ~360) thay đầu to nửa người
  const hip = xy(0, -150 + dip + 2 * Math.sin(4 * t));
  const trunk = (dx, dy) => [hip[0] + u * (Math.cos(lean) * dx - Math.sin(lean) * dy),
                              hip[1] + u * (Math.sin(lean) * dx + Math.cos(lean) * dy)];
  const shoulder = trunk(0, -95), head = trunk(0, -156);
  const hands = o.hands || [trunk(-58, -12), trunk(58, -12)];
  const bend = o.bend || [1, -1];
  const vaiTay = [trunk(-12, -92), trunk(12, -92)];
  const elbows = hands.map((h, i) => khuuyuIK(vaiTay[i], h, 50 * u, 46 * u, bend[i]));
  const feet = o.feet || [xy(-22, 0), xy(22, 0)];
  x.fillStyle = 'rgba(25,36,57,.15)';
  x.beginPath(); x.ellipse(px, ground + 5 * u, 58 * u, 8 * u, 0, 0, 7); x.fill();
  feet.forEach(([fx, fy], i) => {
    const hong = [hip[0] + (i ? 7 : -7) * u, hip[1]];
    const knee = [hong[0] + .52 * (fx - hong[0]) + (i ? 5 : -5) * u, (hong[1] + fy - 12 * u) / 2];
    netCong(hong, knee, [fx, fy - 9 * u], 11.5);
    pill([fx + 6 * u, fy - 9 * u], 42, 18, 9, nv.giay, 4.5);
  });
  netCong(hip, trunk(2, -50), trunk(0, -98), 14.5); // thân hơi cong
  netU([trunk(-13, -92), trunk(13, -92)], 12); // vai ngang
  netU([trunk(0, -98), trunk(0, -108)], 11); // cổ
  elbows.forEach((mid, i) => netCong(vaiTay[i], mid, hands[i], 10));
  const face = (dx, dy) => [head[0] + u * dx, head[1] + u * dy];
  oval(head, 57, 54, GIAY, 7);
  // phụ kiện cũ thiết kế cho đầu rx73/thân 62: co theo tỉ lệ mới, không lấn mặt
  const faceG = (dx, dy) => face(dx * .79, dy * .79);
  const trunkG = (dx, dy) => trunk(dx * .92, dy * 1.32);
  const pillG = (c, w, h, r, fill, vien) => pill(c, w * .84, h * .84, r * .84, fill, vien);
  const ovalG = (c, rx, ry, fill, vien) => oval(c, rx * .84, ry * .84, fill, vien);
  const netG = (diem, w, mau) => netU(diem, w * .92, mau);
  veGear(nv, faceG, pillG, ovalG, netG, u * .88, shoulder, trunkG, hands);
  const [gx, gy] = o.gaze || [0, 0];
  for (const sign of [-1, 1]) {
    const ex = sign * 20 + 4 + gx * 6, ey = 3 + gy * 6;
    oval(face(ex, ey), o.blink ? 7.5 : 5, o.blink ? 1.8 : 10, MUC);
    if (!o.blink) oval(face(ex + 1.6, ey - 3.4), 1.9, 2.6, GIAY);
    // lông mày nhẹ theo biểu cảm
    const browY = o.mouth === 'frown' ? -16 : -18, tilt = o.mouth === 'frown' ? -sign * 3 : sign * 1.5;
    netU([face(ex - 8, browY - tilt), face(ex + 8, browY + tilt)], 3.6);
    if (nv.nu) oval(face(sign * 34, 20), 8, 5, 'rgba(255,140,160,.45)'); // má hồng
  }
  if (o.mouth === 'oh') oval(face(8, 27), 6.5, 8.5, MUC);
  else if (o.mouth === 'neutral') netU([face(-3, 26), face(15, 26)], 4);
  else if (o.mouth === 'frown') {
    const pts = []; for (let i = 0; i < 25; i++) pts.push(face(6 + 12 * Math.cos(3.46 + i * 2.32 / 24), 37 + 12 * Math.sin(3.46 + i * 2.32 / 24)));
    netU(pts, 4.6);
  } else {
    const pts = []; for (let i = 0; i < 25; i++) pts.push(face(6 + 12 * Math.cos(.32 + i * 2.32 / 24), 17 + 12 * Math.sin(.32 + i * 2.32 / 24)));
    netU(pts, 4.6);
  }
  if (o.tear) for (const sign of [-1, 1]) oval(face(sign * 20 + 4, 26 + ((t * .9 + (sign > 0 ? .5 : 0)) % 1) * 34), 4.4, 7, '#2a8fc9');
  for (const pos of hands) oval(pos, 10.5, 10.5, GIAY, 4.5);
  return { shoulder, elbows, hands, hip, feet };
}

// cử chỉ -> hands/feet/lean/dip/gaze/mouth trong hệ gốc
function veNguoi(nv, px, matDat, cao, t, trang) {
  const u = cao / 362, k = trang.k, dir = trang.huong || 1;
  const hipY = -150, shY = -245; // mốc theo mặt đất để tính tay đích
  const T = (dx, dy) => [px + u * dx, matDat + u * dy]; // dy âm = trên mặt đất
  let lean = Math.sin(t * .9 + nv.pha) * .02 + (trang.noi ? dir * .05 : -dir * .015) + (trang.gian ? dir * .07 : 0);
  let dip = trang.noi ? -Math.abs(Math.sin(t * 6.4 + nv.pha)) * 3 : 0;
  let hands = [T(-58, hipY - 12), T(58, hipY - 12)];
  let feet = [T(-22, 0), T(22, 0)];
  if (nv.i % 2) feet = [T(-18, 0), T(36, 0)]; else feet = [T(-36, 0), T(18, 0)]; // một chân bước nhẹ
  let mouth = 'smile', gaze = [(trang.nhin || 0), 0];
  const tronDiem = (a, b) => [tron(a[0], b[0], k), tron(a[1], b[1], k)];
  const dat = (tayT, tayP) => { if (tayT) hands[0] = tronDiem(hands[0], tayT); if (tayP) hands[1] = tronDiem(hands[1], tayP); };
  if (trang.noi && !trang.cu) {
    const vung = Math.sin(t * 5.4 + nv.pha);
    const w = T(dir * (94 + vung * 9), hipY - 42 - Math.abs(vung) * 14);
    if (dir > 0) hands[1] = w; else hands[0] = w;
  }
  switch (trang.cu) {
    case 'chi': dat(dir < 0 ? T(-112, shY + 6) : null, dir > 0 ? T(112, shY + 6) : null); lean += dir * .06 * k; break;
    case 'giotay': dat(dir < 0 ? T(-88, shY - 96) : null, dir > 0 ? T(88, shY - 96) : null); break;
    case 'vay': { const w = T(dir * 98 + Math.sin(t * 8) * 13, shY - 100); dat(dir < 0 ? w : null, dir > 0 ? w : null); break; }
    case 'ommat': dat(T(-46, -302), T(54, -302)); lean += .10 * k; mouth = 'frown'; gaze = [0, .8]; break;
    case 'khoc': dat(T(-44, -286), T(52, -286)); lean += .08 * k; mouth = 'frown'; gaze = [0, .8]; break;
    case 'khoanh': case 'quaydi': dat(T(42, hipY - 52), T(-42, hipY - 38)); if (trang.cu === 'quaydi') { lean -= dir * .12 * k; gaze = [-dir, 0]; mouth = 'neutral'; } break;
    case 'quy': dip += 62 * k; feet = [T(-54, 0), T(34, 0)]; dat(T(-26, -84), T(26, -84)); lean += .10 * k; mouth = 'frown'; gaze = [0, .6]; break;
    case 'om': dat(T(dir * 82, hipY - 56), T(dir * 98, hipY - 28)); lean += dir * .08 * k; break;
    case 'dua': dat(dir < 0 ? T(-114, hipY - 46) : null, dir > 0 ? T(114, hipY - 46) : null); break;
    case 'tat': { const w = T(dir * (104 + Math.sin(t * 9) * 18), shY - 2 + Math.cos(t * 9) * 14); dat(dir < 0 ? w : null, dir > 0 ? w : null); lean += dir * .08 * k; break; }
    case 'cuoi': dat(T(-96, hipY - 26), T(96, hipY - 26)); lean -= .06 * k; break;
    case 'lacdau': lean += Math.sin(t * 8.5) * .14 * k; mouth = 'neutral'; break;
    case 'gatdau': dip += Math.abs(Math.sin(t * 5.2)) * 7 * k; break;
    case 'run': lean += Math.sin(t * 26) * .02 * k; mouth = 'oh'; break;
  }
  if (trang.noi && trang.mieng > .45 && mouth === 'smile') mouth = 'oh';
  if (trang.gian && mouth === 'smile') mouth = 'neutral';
  const blink = ((t + nv.pha) % 3.4) < .10;
  veActor(nv, px, matDat, u, { t: t + nv.pha, lean, dip, hands, feet, gaze, blink, mouth, tear: trang.cu === 'khoc' && k > .3 });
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
  const pd=(KB&&KB.phu_de)||{}; const co = 46 * U * (pd.co||1);
  x.font = `700 ${co}px "Noto Sans", "DejaVu Sans", sans-serif`;
  const dong = bocChu(cau.loi, W * 0.86).slice(0, 3);
  const caoDong = co * 1.28, tongCao = dong.length * caoDong;
  const y0 = pd.vt==='giua' ? H*0.5-tongCao/2 : H * 0.965 - tongCao;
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
  x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = pd.mau || '#fff';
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
  return [{ fx: 0.18, fy: 0.824, s: 0.80 }, { fx: 0.5, fy: 0.862, s: 1.0 }, { fx: 0.82, fy: 0.824, s: 0.80 }][i];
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
  if (nguoiNoi && tren.length === 3) { // người nói đứng giữa phía trước, cử chỉ không bị che
    const khac = tren.filter(n => n !== nguoiNoi);
    tren = [khac[0], nguoiNoi, khac[1]];
  }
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
    veNguoi(nv, o.fx * W, o.fy * H, H * 0.44 * o.s * (noi ? 1.045 : 1), t,
      { noi, cu, k, huong, mieng, gian, nhin: huong * (noi ? 0.7 : 1) });
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (hien && hien.ket) veKet(hien, t);
  else vePhuDe(hien, nguoiNoi);
  veTieuDe(t);
  return cv.toDataURL('image/jpeg', 0.88);
};

// ---------- dàn vai người que (nguồn duy nhất cho thẻ kho) ----------
// [mã, tên thẻ, mô tả gọi vai trong kịch bản, nữ, màu giày]
const DAN_QUE = [
  ['que_tong_tai', 'Tổng tài người que', 'tổng tài', 0, '#2456a6'],
  ['que_nu_tong_tai', 'Nữ tổng tài người que', 'nữ tổng tài', 1, '#d63a5c'],
  ['que_thu_ky', 'Thư ký người que', 'thư ký', 1, '#2456a6'],
  ['que_hon_the', 'Hôn thê người que', 'hôn thê', 1, '#e08a1e'],
  ['que_tra_xanh', 'Trà xanh người que', 'trà xanh', 1, '#ff7fa5'],
  ['que_me_chong', 'Mẹ chồng người que', 'mẹ chồng', 1, '#7a4fa3'],
  ['que_ve_si', 'Vệ sĩ người que', 'vệ sĩ', 0, '#192439'],
  ['que_ke_toan', 'Chị kế toán người que', 'chị kế toán', 1, '#2a8fc9'],
  ['que_nhan_su', 'Chị nhân sự người que', 'chị nhân sự', 1, '#1f9d7a'],
  ['que_ban_banh', 'Cô bán bánh người que', 'cô bán bánh', 1, '#d63a5c'],
  ['que_shipper', 'Anh shipper người que', 'anh shipper', 0, '#1f9d7a'],
  ['que_bac_si', 'Bác sĩ người que', 'bác sĩ', 0, '#2a8fc9'],
  ['que_co_giao', 'Cô giáo người que', 'cô giáo', 1, '#e08a1e'],
  ['que_thay_giao', 'Thầy giáo người que', 'thầy giáo', 0, '#2456a6'],
  ['que_hoc_sinh_nu', 'Học sinh nữ người que', 'học sinh nữ', 1, '#d63a5c'],
  ['que_hoc_sinh_nam', 'Học sinh nam người que', 'học sinh nam', 0, '#2456a6'],
  ['que_dau_bep', 'Đầu bếp người que', 'đầu bếp', 0, '#e8edf2'],
  ['que_canh_sat', 'Cảnh sát người que', 'cảnh sát', 0, '#2456a6'],
  ['que_cuu_hoa', 'Lính cứu hỏa người que', 'lính cứu hỏa', 0, '#d63a5c'],
  ['que_cong_nhan', 'Công nhân người que', 'công nhân', 0, '#e08a1e'],
  ['que_nong_dan', 'Nông dân người que', 'nông dân', 0, '#1f9d7a'],
  ['que_streamer', 'Streamer người que', 'streamer', 1, '#7a4fa3'],
  ['que_luat_su', 'Luật sư người que', 'luật sư', 0, '#6a4530'],
  ['que_ngan_hang', 'Nhân viên ngân hàng người que', 'chị nhân viên ngân hàng', 1, '#1f9d7a'],
  ['que_taxi', 'Tài xế taxi người que', 'tài xế taxi', 0, '#e0a81e'],
  ['que_sua_xe', 'Thợ sửa xe người que', 'thợ sửa xe', 0, '#5a6a7a'],
  ['que_tho_may', 'Cô thợ may người que', 'cô thợ may', 1, '#ff7fa5'],
  ['que_cat_toc', 'Thợ cắt tóc người que', 'thợ cắt tóc', 0, '#d63a5c'],
  ['que_me_bim', 'Mẹ bỉm người que', 'mẹ bỉm', 1, '#ff7fa5'],
  ['que_bo_bim', 'Bố bỉm người que', 'bố bỉm', 0, '#2a8fc9'],
  ['que_ba_tap_hoa', 'Bà bán tạp hóa người que', 'bà bán tạp hóa', 1, '#1f9d7a'],
  ['que_lao_cong', 'Cô lao công người que', 'cô lao công', 1, '#3a9d63'],
  ['que_sat_thu', 'Sát thủ người que', 'sát thủ', 0, '#33404f'],
  ['que_hoang_de', 'Hoàng đế người que', 'hoàng đế', 0, '#e0a81e'],
  ['que_hoang_hau', 'Hoàng hậu người que', 'hoàng hậu', 1, '#b03a2e'],
  ['que_quy_phi', 'Quý phi người que', 'quý phi', 1, '#7a4fa3'],
  ['que_thai_tu', 'Thái tử người que', 'thái tử', 0, '#e0a81e'],
  ['que_vuong_gia', 'Vương gia người que', 'vương gia', 0, '#2a3352'],
  ['que_tieu_thu', 'Tiểu thư người que', 'tiểu thư', 1, '#3a9d7a'],
  ['que_cung_nu', 'Cung nữ người que', 'cung nữ', 1, '#d63a5c'],
  ['que_thai_giam', 'Thái giám người que', 'thái giám', 0, '#3c5f6e'],
  ['que_tuong_quan', 'Tướng quân người que', 'tướng quân', 0, '#8a97a8'],
  ['que_hiep_khach_nam', 'Hiệp khách nam người que', 'hiệp khách nam', 0, '#4a5a52'],
  ['que_hiep_khach_nu', 'Hiệp khách nữ người que', 'hiệp khách nữ', 1, '#2456a6'],
  ['que_dao_si', 'Đạo sĩ người que', 'đạo sĩ', 0, '#9aa3ad'],
  ['que_hoa_thuong', 'Hòa thượng người que', 'hòa thượng', 0, '#d88a2e'],
  ['que_ni_co', 'Ni cô người que', 'ni cô', 1, '#8d9299'],
  ['que_nong_dan_xua_nam', 'Nông dân xưa nam người que', 'nông dân xưa nam', 0, '#7a5c3a'],
  ['que_nong_dan_xua_nu', 'Nông dân xưa nữ người que', 'nông dân xưa nữ', 1, '#8c6a4a'],
  ['que_ba_moi', 'Bà mối người que', 'bà mối', 1, '#a83a4a'],
  ['que_quan_huyen', 'Quan huyện người que', 'quan huyện', 0, '#b03a2e'],
  ['que_nha_dich', 'Nha dịch người que', 'nha dịch', 0, '#2a4a7a'],
  ['que_tu_tai', 'Tú tài người que', 'tú tài', 0, '#3a9d7a'],
  ['que_ca_ky', 'Ca kỹ người que', 'ca kỹ', 1, '#c2185b'],
  ['que_cho', 'Chó người que', 'chó', 0, '#b06d24'],
  ['que_meo', 'Mèo người que', 'mèo', 1, '#d97f3a'],
  ['que_tho', 'Thỏ người que', 'thỏ', 1, '#f6a9b4'],
  ['que_chim', 'Chim người que', 'chim', 1, '#3a9ec4'],
  ['que_ngua', 'Ngựa người que', 'ngựa', 0, '#6a4530'],
];
window.danQue = () => DAN_QUE.map(([ma, ten, mo, nu, giay]) => ({ ma, ten, mo, nu: !!nu, giay, pk: phuKien(khongDau(mo)) }));
// vẽ một thẻ kho người que: nền phẳng + vòng tròn + nhân vật đứng giữa
window.veTheQue = (mo, nu, giay) => {
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#fdf3e3'; x.fillRect(0, 0, W, H);
  tronVe(W / 2, H * 0.47, W * 0.40, '#fbe3c2');
  const chan = H * 0.92;
  x.fillStyle = '#f0d3a8'; x.fillRect(0, chan, W, H - chan);
  x.fillStyle = MUC; x.fillRect(0, chan, W, 4 * U);
  const nv = { pk: phuKien(khongDau(mo)), nu: !!nu, giay: giay || MAU_GIAY[0] };
  veActor(nv, W / 2, chan, (H * 0.80) / 372, { t: 0.4, mouth: 'smile', gaze: [0.4, 0] });
  return cv.toDataURL('image/jpeg', 0.9);
};

// vẽ thẻ nhân vật ghép tự chọn: nền chọn màu + vòng tròn + nhân vật
window.veTheGhep = (ghep, nu, giay, mat, nen) => {
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = nen || '#fdf3e3'; x.fillRect(0, 0, W, H);
  tronVe(W / 2, H * 0.47, W * 0.40, 'rgba(255,255,255,.35)');
  const chan = H * 0.92;
  x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, chan, W, H - chan);
  x.fillStyle = MUC; x.fillRect(0, chan, W, 4 * U);
  const nv = { pk: '', ghep, nu: !!nu, giay: giay || MAU_GIAY[0] };
  veActor(nv, W / 2, chan, (H * 0.80) / 372, { t: 0.4, mouth: mat || 'smile', gaze: [0.4, 0] });
  return cv.toDataURL('image/jpeg', 0.9);
};
