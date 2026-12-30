'use strict';
/* Máy Chữ Động — kinetic typography, canvas 2D thuần, không thư viện ngoài.
   Giao diện với lam_phim.py: window.san() -> phông đã nạp xong;
   window.datKB(du_lieu) nhận kịch bản đã có giờ từng câu (t0/t1/ten/loi/cu/canh/ket);
   window.ve(t) vẽ khung ở giây t, trả dataURL jpeg.
   ve(t) là hàm thuần theo t (hạt sáng/vệt sáng tính từ t, không tích lũy trạng thái)
   để các khúc hình dựng song song ở máy khác nhau vẫn khớp nhau. */
const Q = new URLSearchParams(location.search);
const W = Math.max(240, parseInt(Q.get('w') || '1080', 10) || 1080);
const H = Math.max(240, parseInt(Q.get('h') || '1920', 10) || 1920);
const S = W / 1080;                       // hệ số tỉ lệ so với khổ dọc chuẩn
const cv = document.getElementById('c');
cv.width = W; cv.height = H;
const x = cv.getContext('2d');

const KEM = '#f7ecd7', VANG = '#ffd76a', VANG_DAM = '#e8a93d';
const RUOU = '#e5484d', RUOU_SANG = '#ff7a6b', MO = 'rgba(247,236,215,.55)';
const CHU = '"Motion Chu","Montserrat","Noto Sans",sans-serif';
const THAN = '"Motion Than","Noto Serif",serif';

/* Từ khóa cảm xúc -> nhấn đỏ rượu. Cụm nhiều từ đứng trước để khớp cả cụm. */
const KHOA = ['phản bội', 'ngoại tình', 'tình nhân', 'ly hôn', 'không bao giờ',
  'cưới', 'tiền', 'yêu', 'chết', 'giết', 'máu', 'hận', 'dối', 'lừa', 'bỏ',
  'mất', 'đau', 'khóc', 'chồng', 'vợ', 'nợ', 'tù', 'bí mật', 'phá sản',
  'sự thật', 'mãi mãi', 'vĩnh viễn', 'đừng'];

/* Bảng nền theo cảnh: than tím / rượu vang / navy đêm / nâu than / ngọc tối. */
const NEN = [
  { tren: '#1a1024', duoi: '#07050c', quang: '#5b2a86' },
  { tren: '#220a11', duoi: '#090406', quang: '#8e1f2f' },
  { tren: '#0b1424', duoi: '#04070d', quang: '#1d4e89' },
  { tren: '#1a1208', duoi: '#080503', quang: '#8a5a1d' },
  { tren: '#1c0f1e', duoi: '#08040a', quang: '#7a2450' },
];

let KB = null, sanSang = false;

function bam(s) {                          // hash chuỗi ổn định -> chọn bảng nền
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % NEN.length;
}
function rgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function tron(a, b, k) {                   // trộn hai màu hex
  const A = rgb(a), B = rgb(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')';
}
const kep = (v, a, b) => Math.min(b, Math.max(a, v));
const muot = v => { v = kep(v, 0, 1); return v * v * (3 - 2 * v); };
const bat = v => { v = kep(v, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };

/* Hạt sáng: sinh một lần bằng RNG có hạt giống cố định, vị trí theo t. */
const HAT = (() => {
  let seed = 987654321;
  const rd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: 120 }, () => ({
    x: rd() * W, y: rd() * H, r: (0.8 + rd() * 2.6) * S,
    toc: (14 + rd() * 46) * S, pha: rd() * 6.283, lech: (6 + rd() * 22) * S,
    vang: rd() < 0.72,
  }));
})();
const BOKEH = (() => {
  let seed = 123456789;
  const rd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: 9 }, () => ({
    x: rd() * W, y: rd() * H, r: (60 + rd() * 150) * S, pha: rd() * 6.283,
  }));
})();

/* ---------- tách từ, đánh dấu từ khóa, chia giờ từng từ ---------- */
function sachTu(w) {
  return w.toLowerCase().replace(/^[*"'“”‘’(\[]+/, '').replace(/[*"'“”‘’)\].,!?;:…]+$/, '');
}
function tachTu(loi) {
  const tu = loi.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).map(w => {
    const nhan = w.includes('*');
    return { w: w.replace(/\*/g, ''), khoa: nhan, so: /\d/.test(w) };
  });
  const sach = tu.map(t => sachTu(t.w));
  for (const cum of KHOA) {
    const phan = cum.split(' ');
    for (let i = 0; i + phan.length <= tu.length; i++) {
      if (phan.every((p, j) => sach[i + j] === p)) {
        for (let j = 0; j < phan.length; j++) tu[i + j].khoa = true;
      }
    }
  }
  return tu;
}
function gioTu(c) {
  /* t1 gồm ~0,45s lặng cuối câu (lam_phim.py cộng vào); phần đọc thật ngắn hơn. */
  const doc = Math.max(0.5, (c.t1 - c.t0) - 0.35);
  const trong = c.tu.map(t => 0.55 + t.w.length * 0.16 +
    (/[,;:]$/.test(t.w) ? 0.4 : /[.!?…]$/.test(t.w) ? 0.7 : 0));
  const tong = trong.reduce((a, b) => a + b, 0) || 1;
  let t = c.t0;
  c.tu.forEach((tu, i) => { tu.t = t; t += doc * trong[i] / tong; });
  c.hetDoc = c.t0 + doc;
}

/* ---------- bố cục chữ: tự co cỡ để không tràn khung ---------- */
function boCuc(c) {
  const hook = c.hook;
  const maxW = W * (hook ? 0.88 : 0.86);
  const maxH = H * (hook ? 0.56 : 0.48);
  let co = W * (hook ? 0.152 : 0.102);
  const coNho = W * 0.034;
  const hien = hook && c.tu.length <= 14
    ? c.tu.map(t => t.w.toUpperCase()) : c.tu.map(t => t.w);
  for (; co >= coNho; co *= 0.94) {
    x.font = (hook ? 850 : 760) + ' ' + co + 'px ' + CHU;
    const cach = co * 0.30;
    const rong = hien.map(w => x.measureText(w).width);
    if (Math.max(...rong) > maxW) continue;
    const dong = [];
    let cur = [], curW = 0;
    hien.forEach((w, i) => {
      const them = (cur.length ? cach : 0) + rong[i];
      if (cur.length && curW + them > maxW) { dong.push({ muc: cur, rong: curW }); cur = []; curW = 0; }
      cur.push({ i, w, rong: rong[i], dx: curW + (cur.length ? cach : 0) });
      curW += (cur.length > 1 ? cach : 0) + rong[i];
    });
    if (cur.length) dong.push({ muc: cur, rong: curW });
    const caoDong = co * 1.27, cao = dong.length * caoDong;
    if (cao <= maxH || co * 0.94 < coNho) {
      return { co, dong, cao, caoDong, hien };
    }
  }
  return { co: coNho, dong: [], cao: 0, caoDong: coNho * 1.27, hien };
}


/* Ảnh nền từ kho (dataURL trong du_lieu.nen): vẽ mờ + tối sẵn một lần, zoom chậm khi chiếu. */
let NEN_ANH = null, NEN_XONG = true;
function datNenAnh(src) {
  NEN_ANH = null; NEN_XONG = !src;
  if (!src) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = Math.round(W / 2); c.height = Math.round(H / 2);
    const g = c.getContext('2d');
    const k = Math.max(c.width / img.width, c.height / img.height) * 1.06;
    try { g.filter = 'blur(3px) brightness(.78) saturate(1.12)'; } catch (e) { /* trình duyệt cũ */ }
    g.drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
    g.filter = 'none'; g.fillStyle = 'rgba(10,6,16,.16)'; g.fillRect(0, 0, c.width, c.height);
    NEN_ANH = c; NEN_XONG = true;
  };
  img.onerror = () => { NEN_XONG = true; };
  img.src = src;
}
window.nenSan = () => NEN_XONG;

window.datKB = function (d) { window.PD=d.phu_de||{};
  KB = d;
  datNenAnh(d.nen);
  let daHook = false;
  for (const c of KB.cau) {
    c.tu = c.loi ? tachTu(c.loi) : [];
    c.hook = !daHook && !!c.loi && !c.ket;
    if (c.hook) daHook = true;
    if (c.loi) gioTu(c);
    c.nen = NEN[bam(c.canh || c.ten || '')];   // nền theo cảnh, cùng cảnh giữ một tông
    c.bocuc = c.loi && !c.ket ? boCuc(c) : null;
  }
};
window.san = () => sanSang;
Promise.all([
  document.fonts.load('850 80px "Motion Chu"', 'Ắếộ'),
  document.fonts.load('760 80px "Motion Chu"', 'Ắếộ'),
  document.fonts.load('800 80px "Motion Than"', 'Ắếộ'),
]).catch(() => {}).then(() => {
  sanSang = true;
  if (KB) window.datKB(KB);               // phông về muộn thì đo lại bố cục
});

/* ---------- nền ---------- */
/* Sprite quầng/bokeh + lớp viền/vignette vẽ sẵn một lần: gradient toàn khung
   mỗi khung hình rất tốn CPU khi dựng hàng nghìn khung. */
function spriteQuang(mau) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, mau); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return c;
}
const QUANG_CACHE = {};
function quangCua(mau) {
  if (!QUANG_CACHE[mau]) QUANG_CACHE[mau] = spriteQuang(mau);
  return QUANG_CACHE[mau];
}
const BOKEH_SPRITE = spriteQuang('rgba(255,215,106,.10)');
let LOP_VIEN = null;
function lopVien() {
  if (LOP_VIEN) return LOP_VIEN;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const le = 30 * S;
  g.strokeStyle = 'rgba(247,236,215,.15)'; g.lineWidth = Math.max(1, 1.6 * S);
  g.strokeRect(le, le, W - le * 2, H - le * 2);
  g.strokeStyle = 'rgba(255,215,106,.75)'; g.lineWidth = Math.max(1.5, 3.4 * S);
  const goc = 54 * S;
  for (const [gx, gy, sx, sy] of [[le, le, 1, 1], [W - le, le, -1, 1], [le, H - le, 1, -1], [W - le, H - le, -1, -1]]) {
    g.beginPath();
    g.moveTo(gx + sx * goc, gy); g.lineTo(gx, gy); g.lineTo(gx, gy + sy * goc);
    g.stroke();
  }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  LOP_VIEN = c;
  return c;
}
function veNen(t, nenA, nenB, k, luc) {
  if (NEN_ANH) {
    const zoom = 1.04 + 0.07 * kep(t / Math.max(1, (KB && KB.T) || 1), 0, 1);
    x.drawImage(NEN_ANH, W * (1 - zoom) / 2, H * (1 - zoom) / 2, W * zoom, H * zoom);
  } else {
    const g = x.createLinearGradient(0, 0, W * 0.35, H);
    g.addColorStop(0, tron(nenA.tren, nenB.tren, k));
    g.addColorStop(1, tron(nenA.duoi, nenB.duoi, k));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }

  x.save();
  x.globalCompositeOperation = 'lighter';
  /* quầng sáng sau khối chữ, thở theo tiếng (sprite cache theo màu) */
  const rQ = W * 0.78;
  x.globalAlpha = 0.30 + 0.16 * luc;
  x.drawImage(quangCua(tron(nenA.quang, nenB.quang, Math.round(k * 16) / 16)), W / 2 - rQ, H * 0.45 - rQ, rQ * 2, rQ * 2);
  /* bokeh mờ trôi chậm */
  x.globalAlpha = 1;
  for (const b of BOKEH) {
    const bx = b.x + Math.sin(t * 0.11 + b.pha) * 40 * S;
    const by = b.y + Math.cos(t * 0.09 + b.pha) * 34 * S;
    x.drawImage(BOKEH_SPRITE, bx - b.r, by - b.r, b.r * 2, b.r * 2);
  }
  /* vệt sáng chéo quét qua */
  x.translate(W / 2, H / 2); x.rotate(-0.42);
  for (let i = 0; i < 3; i++) {
    const chuKy = W * 2.4;
    const px = ((t * (26 + i * 13) * S + i * chuKy / 3) % chuKy) - chuKy / 2;
    const rongVet = (90 + i * 70) * S;
    const vg = x.createLinearGradient(px - rongVet, 0, px + rongVet, 0);
    vg.addColorStop(0, 'rgba(255,215,106,0)');
    vg.addColorStop(0.5, 'rgba(255,215,106,' + (0.055 - i * 0.013) + ')');
    vg.addColorStop(1, 'rgba(255,215,106,0)');
    x.fillStyle = vg; x.fillRect(px - rongVet, -H, rongVet * 2, H * 2);
  }
  x.restore();

  /* hạt sáng bay lên, nhấp nháy */
  x.save(); x.globalCompositeOperation = 'lighter';
  for (const h of HAT) {
    const yy = ((h.y - t * h.toc) % (H + 40 * S) + H + 40 * S) % (H + 40 * S) - 20 * S;
    const xx = h.x + Math.sin(t * 0.7 + h.pha) * h.lech;
    const a = 0.16 + 0.5 * Math.abs(Math.sin(t * 1.3 + h.pha)) * (0.55 + 0.45 * luc);
    x.globalAlpha = a;
    x.fillStyle = h.vang ? VANG : KEM;
    x.beginPath(); x.arc(xx, yy, h.r, 0, 6.283); x.fill();
  }
  x.restore();

  /* viền khung mảnh + góc vàng + tối bốn góc (lớp vẽ sẵn) */
  x.drawImage(lopVien(), 0, 0);
}

/* ---------- chữ phụ: tên phim, tên người nói, tiến trình ---------- */
function chuCach(chu, cx, cy, co, mau, alpha, font) {
  x.save();
  x.globalAlpha = alpha; x.fillStyle = mau; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = font || ('700 ' + co + 'px ' + CHU);
  try { x.letterSpacing = (co * 0.34) + 'px'; } catch (e) { /* trình duyệt cũ */ }
  x.fillText(chu, cx, cy);
  x.restore();
}
function veKhung(t, idx) {
  if (KB.ten) chuCach(KB.ten.toUpperCase(), W / 2, 84 * S, 27 * S, MO, 0.8);
  /* thanh tiến trình mảnh ở đáy */
  const le = 64 * S, y = H - 62 * S, rong = W - le * 2;
  x.save();
  x.fillStyle = 'rgba(247,236,215,.18)';
  x.fillRect(le, y, rong, Math.max(2, 4 * S));
  const k = kep(t / (KB.T || 1), 0, 1);
  const g = x.createLinearGradient(le, 0, le + rong, 0);
  g.addColorStop(0, VANG_DAM); g.addColorStop(1, VANG);
  x.fillStyle = g; x.fillRect(le, y, rong * k, Math.max(2, 4 * S));
  x.shadowColor = VANG; x.shadowBlur = 14 * S;
  x.beginPath(); x.arc(le + rong * k, y + 2 * S, 6 * S, 0, 6.283); x.fill();
  x.restore();
  /* chấm câu: đang ở câu thứ mấy */
  const n = KB.cau.length;
  if (n > 1 && n <= 24 && idx >= 0) {
    const buoc = 26 * S, x0 = W / 2 - (n - 1) * buoc / 2, cy = y - 44 * S;
    for (let i = 0; i < n; i++) {
      x.save();
      x.globalAlpha = i === idx ? 1 : 0.28;
      x.fillStyle = i === idx ? VANG : KEM;
      const rw = i === idx ? 22 * S : 7 * S;
      x.beginPath();
      if (x.roundRect) x.roundRect(x0 + i * buoc - rw / 2, cy - 3.5 * S, rw, 7 * S, 4 * S);
      else x.rect(x0 + i * buoc - rw / 2, cy - 3.5 * S, rw, 7 * S);
      x.fill(); x.restore();
    }
  }
}
function tenNguoiNoi(c, cy, alpha) {
  if (!c.ten) return;
  const ke = c.ten.toUpperCase() === 'KỂ';
  chuCach(c.ten.toUpperCase(), W / 2, cy, 30 * S, ke ? MO : VANG, alpha);
  x.save(); x.globalAlpha = alpha * 0.85; x.fillStyle = ke ? MO : VANG_DAM;
  const rongTen = c.ten.length * 30 * S * 1.05;
  x.fillRect(W / 2 - rongTen / 2 - 74 * S, cy - 1.5 * S, 46 * S, 3 * S);
  x.fillRect(W / 2 + rongTen / 2 + 28 * S, cy - 1.5 * S, 46 * S, 3 * S);
  x.restore();
  if (c.cu) {
    x.save();
    x.globalAlpha = alpha * 0.75; x.fillStyle = MO; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = 'italic 600 ' + (29 * S) + 'px ' + THAN;
    x.fillText('(' + c.cu + ')', W / 2, cy + 46 * S);
    x.restore();
  }
}

/* ---------- một câu thoại kinetic ---------- */
function veCau(c, t, alpha, dx, dy, tyLe) {
  if (alpha <= 0.003) return;
  const L = c.bocuc;
  const tamY = H * (c.hook ? 0.475 : 0.465);
  x.save();
  x.translate(W / 2 + dx, tamY + dy); x.scale(tyLe, tyLe); x.translate(-W / 2, -tamY);
  /* dấu ngoặc kép ma phía sau khối chữ */
  x.save();
  x.globalAlpha = alpha * (c.hook ? 0.07 : 0.05);
  x.fillStyle = VANG; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '700 ' + (W * 0.55) + 'px Georgia,"Noto Serif",serif';
  x.fillText('“', W / 2, tamY - L.cao * 0.42);
  x.restore();

  tenNguoiNoi(c, tamY - L.cao / 2 - (c.cu ? 104 : 78) * S, alpha);
  x.font = (c.hook ? 850 : 760) + ' ' + L.co + 'px ' + CHU;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  L.dong.forEach((dong, di) => {
    const cy = tamY - L.cao / 2 + L.caoDong * (di + 0.5);
    for (const muc of dong.muc) {
      const tu = c.tu[muc.i];
      const sau = c.tu[muc.i + 1];
      const dangDoc = t >= tu.t && t < (sau ? sau.t : c.hetDoc);
      const p = kep((t - tu.t) / 0.24, 0, 1);
      const cx = W / 2 - dong.rong / 2 + muc.dx + muc.rong / 2;
      x.save();
      x.translate(cx, cy + (1 - muot(p)) * 26 * S);
      const phong = (0.8 + 0.2 * bat(p)) *
        (dangDoc ? 1.07 + 0.05 * Math.exp(-Math.max(0, t - tu.t) * 5) : 1);
      x.scale(phong, phong);
      if (p <= 0) {                          // từ chưa đọc: bóng mờ giữ chỗ
        x.globalAlpha = alpha * 0.11; x.fillStyle = (window.PD||{}).mau || KEM;
      } else if (tu.khoa) {
        x.globalAlpha = alpha; x.fillStyle = dangDoc ? RUOU_SANG : RUOU;
        x.shadowColor = 'rgba(229,72,77,.85)'; x.shadowBlur = (dangDoc ? 20 : 0) * S;
      } else if (dangDoc) {
        x.globalAlpha = alpha; x.fillStyle = VANG;
        x.shadowColor = 'rgba(255,215,106,.9)'; x.shadowBlur = 20 * S;
      } else if (tu.so) {
        x.globalAlpha = alpha; x.fillStyle = VANG;
      } else {
        x.globalAlpha = alpha * (0.55 + 0.45 * p); x.fillStyle = (window.PD||{}).mau || KEM;
      }
      x.fillText(muc.w, 0, 0);
      if (tu.khoa && p > 0) {                // gạch chân đỏ rượu quét theo từ
        x.shadowBlur = 0;
        x.globalAlpha = alpha * 0.9; x.fillStyle = RUOU;
        const rw = muc.rong * muot(p);
        x.fillRect(-rw / 2, L.co * 0.52, rw, Math.max(2.5, L.co * 0.05));
      }
      x.restore();
    }
  });
  x.restore();
}

/* ---------- câu lặng [Tên: cử chỉ], màn kết, thẻ tên phim ---------- */
function veLang(c, t, alpha) {
  const tamY = H * 0.465;
  tenNguoiNoi(c, tamY - 130 * S, alpha);
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (c.cu) {
    x.globalAlpha = alpha * 0.9; x.fillStyle = (window.PD||{}).mau || KEM;
    x.font = 'italic 700 ' + (52 * S) + 'px ' + THAN;
    x.fillText(c.cu, W / 2, tamY);
  }
  for (let i = 0; i < 3; i++) {
    x.globalAlpha = alpha * (0.25 + 0.65 * Math.abs(Math.sin(t * 2.4 - i * 0.7)));
    x.fillStyle = VANG;
    x.beginPath(); x.arc(W / 2 + (i - 1) * 44 * S, tamY + 96 * S, 8 * S, 0, 6.283); x.fill();
  }
  x.restore();
}
function veKet(c, t, alpha) {
  const phan = c.ket && c.ket.length ? c.ket : [c.loi];
  const tamY = H * 0.465;
  let co = W * 0.088;
  const maxW = W * 0.86;
  for (; co > W * 0.036; co *= 0.94) {
    x.font = '800 ' + co + 'px ' + THAN;
    if (Math.max(...phan.map(p => x.measureText(p).width)) <= maxW) break;
  }
  const caoDong = co * 1.34, cao = phan.length * caoDong;
  chuCach('HẾT', W / 2, tamY - cao / 2 - 92 * S, 30 * S, VANG, alpha);
  const doc = Math.max(0.5, (c.t1 - c.t0) - 0.35);
  phan.forEach((p, i) => {
    const batDau = c.t0 + doc * i / phan.length;
    const k = muot((t - batDau) / 0.4);
    if (k <= 0) return;
    const cy = tamY - cao / 2 + caoDong * (i + 0.5);
    x.save();
    x.globalAlpha = alpha * (0.15 + 0.85 * k);
    x.fillStyle = i === phan.length - 1 ? VANG : KEM;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 ' + co + 'px ' + THAN;
    x.shadowColor = 'rgba(255,215,106,.55)'; x.shadowBlur = 22 * S * k;
    x.fillText(p, W / 2, cy + (1 - k) * 30 * S);
    x.restore();
    if (i < phan.length - 1) {               // viên kim cương nhỏ giữa các dòng kết
      x.save();
      x.globalAlpha = alpha * k; x.fillStyle = RUOU;
      x.translate(W / 2, cy + caoDong / 2); x.rotate(Math.PI / 4);
      const r = 9 * S; x.fillRect(-r / 2, -r / 2, r, r);
      x.restore();
    }
  });
}
function veTenPhim(t, alpha) {
  const ten = (KB.ten || 'Phim Chữ Động').toUpperCase();
  const tu = ten.split(' ');
  let co = W * 0.105, dong = [];
  for (; co > W * 0.04; co *= 0.94) {
    x.font = '800 ' + co + 'px ' + THAN;
    dong = []; let cur = '';
    for (const w of tu) {
      if (cur && x.measureText(cur + ' ' + w).width > W * 0.84) { dong.push(cur); cur = w; }
      else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) dong.push(cur);
    if (dong.length * co * 1.25 <= H * 0.4) break;
  }
  const caoDong = co * 1.25, cao = dong.length * caoDong, tamY = H * 0.465;
  chuCach('CHỮ ĐỘNG', W / 2, tamY - cao / 2 - 96 * S, 28 * S, VANG, alpha * 0.9);
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '800 ' + co + 'px ' + THAN;
  dong.forEach((d, i) => {
    x.globalAlpha = alpha; x.fillStyle = (window.PD||{}).mau || KEM;
    x.shadowColor = 'rgba(255,215,106,.5)'; x.shadowBlur = 24 * S;
    x.fillText(d, W / 2, tamY - cao / 2 + caoDong * (i + 0.5));
  });
  x.shadowBlur = 0; x.globalAlpha = alpha; x.fillStyle = RUOU;
  const rw = W * 0.34 * muot(t / 0.5);
  x.fillRect(W / 2 - rw / 2, tamY + cao / 2 + 56 * S, rw, Math.max(2.5, 5 * S));
  x.restore();
}

/* ---------- vẽ một khung ---------- */
window.ve = function (t) {
  const cau = KB ? KB.cau : [];
  let idx = -1;
  for (let i = 0; i < cau.length; i++) if (t >= cau[i].t0) idx = i;
  const luc = KB && KB.env && KB.env.length
    ? kep(KB.env[Math.min(KB.env.length - 1, Math.floor(t * 60))] || 0, 0, 1) : 0.35;

  const cur = idx >= 0 ? cau[idx] : null;
  const prev = idx > 0 ? cau[idx - 1] : null;
  const vao = cur ? muot((t - cur.t0) / 0.34) : 1;      // tiến trình chuyển cảnh
  const nenB = cur ? cur.nen : NEN[0];
  const nenA = prev ? prev.nen : nenB;
  veNen(t, nenA, nenB, cur && prev ? vao : 1, luc);

  const veMot = (c, alpha, dx, dy, tyLe) => {
    if (!c) return;
    if (c.ket) veKet(c, t, alpha);
    else if (c.loi) veCau(c, t, alpha, dx, dy, tyLe);
    else veLang(c, t, alpha);
  };
  if (!cur) {
    veTenPhim(t, muot(t / 0.3));
  } else {
    if (prev && vao < 1) {                              // câu trước trượt mờ đi
      const huong = idx % 2 ? 1 : -1;
      veMot(prev, (1 - vao) * 0.92, -huong * 70 * S * vao, -34 * S * vao, 1 - 0.02 * vao);
    }
    const huong = idx % 2 ? 1 : -1;
    veMot(cur, vao, huong * 46 * S * (1 - vao), 40 * S * (1 - vao),
      (cur.hook ? 0.965 : 0.985) + (cur.hook ? 0.035 : 0.015) * vao);
    /* hết câu cuối mà không có màn kết: hiện lại tên phim */
    const cuoi = cau[cau.length - 1];
    if (cur === cuoi && !cur.ket && t > cur.t1 + 0.15) {
      veTenPhim(t - cur.t1, muot((t - cur.t1 - 0.15) / 0.45));
    }
  }
  veKhung(t, idx);
  return cv.toDataURL('image/jpeg', 0.92);
};
