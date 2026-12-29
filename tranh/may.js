'use strict';
/* Máy Nhân Vật Tranh — sprite kho-xin đổi biểu cảm theo thoại, canvas 2D thuần.
   Giao diện lam_phim.py: window.san(), window.datKB(d), window.ve(t), window.nenSan().
   d.cau[] có nv (id kho xịn) + bc (biểu cảm); d.anh[nv][bc] là dataURL sprite. */
const Q = new URLSearchParams(location.search);
const W = Math.max(240, parseInt(Q.get('w') || '1080', 10) || 1080);
const H = Math.max(240, parseInt(Q.get('h') || '1920', 10) || 1920);
const S = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const x = cv.getContext('2d');
const CHU = '"Tranh Chu","Montserrat","Noto Sans",sans-serif';
const THAN = '"Tranh Than","Noto Serif",serif';
let KB = null, sanSang = false, NEN_XONG = true, NEN_ANH = null;
const ANH = {}; // nv -> bc -> Image
const kep = (v, a, b) => Math.min(b, Math.max(a, v));
const muot = v => { v = kep(v, 0, 1); return v * v * (3 - 2 * v); };

if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { sanSang = true; });
else sanSang = true;
setTimeout(() => { sanSang = true; }, 2500);

window.nenSan = () => NEN_XONG;
window.san = () => sanSang;
window.datKB = function (d) {
  KB = d; NEN_XONG = false; NEN_ANH = null;
  const jobs = [];
  for (const nv of Object.keys(d.anh || {})) {
    ANH[nv] = {};
    for (const bc of Object.keys(d.anh[nv])) {
      const im = new Image(); ANH[nv][bc] = im;
      jobs.push(new Promise(r => { im.onload = r; im.onerror = r; im.src = d.anh[nv][bc]; }));
    }
  }
  if (d.nen) {
    const im = new Image(); NEN_ANH = im;
    jobs.push(new Promise(r => { im.onload = r; im.onerror = r; im.src = d.nen; }));
  }
  Promise.all(jobs).then(() => { NEN_XONG = true; });
  if (!jobs.length) NEN_XONG = true;
};


/* Tọa độ miệng/mắt chuẩn hóa 0..1 theo sprite 512x1024 (đo trên ảnh kho-xin,
   đồng bộ kho-xin/index.json toa_do). da/moi: màu vá miệng và mí mắt. */
const TOA_DO = {
  'tong-tai': { mieng: [.500, .522], mat: [[.365, .375], [.630, .374]], da: '#e8bfa5', moi: '#a85a52' },
  'thu-ky':   { mieng: [.488, .502], mat: [[.338, .360], [.620, .358]], da: '#f2cdb4', moi: '#b45a5e' },
  'hon-the':  { mieng: [.510, .453], mat: [[.400, .344], [.611, .341]], da: '#f0c8ae', moi: '#b84a52' },
  'me-chong': { mieng: [.494, .496], mat: [[.380, .364], [.611, .364]], da: '#e6bda0', moi: '#9e5a54' },
  'tra-xanh': { mieng: [.528, .486], mat: [[.392, .363], [.677, .363]], da: '#f4d2ba', moi: '#c05a66' },
  've-si':    { mieng: [.514, .492], mat: [[.380, .350], [.637, .348]], da: '#eabfa4', moi: '#a85a52' },
};
/* Biên độ tiếng thật 60 khung/giây từ lam_phim (env), thiếu thì ước lượng nhịp từ. */
function bienDo(t, c) {
  if (KB && KB.env && KB.env.length) {
    const i = Math.floor(t * 60);
    const a = KB.env[i] || 0, b = KB.env[i + 1] || a;
    return kep(a * .6 + b * .4, 0, 1);
  }
  if (!c || !c.loi || t < c.t0 || t > c.t1) return 0;
  const nhip = Math.abs(Math.sin(t * 11)) * Math.abs(Math.sin(t * 3.7 + 1));
  return kep(nhip * 1.2, 0, 1);
}

function nen(t, canh) {
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241426'); g.addColorStop(.55, '#120a18'); g.addColorStop(1, '#07050c');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (NEN_ANH && NEN_ANH.complete && NEN_ANH.naturalWidth) {
    const zoom = 1.06 + .03 * Math.sin(t * .12);
    const sc = Math.max(W / NEN_ANH.naturalWidth, H / NEN_ANH.naturalHeight) * zoom;
    const w = NEN_ANH.naturalWidth * sc, h = NEN_ANH.naturalHeight * sc;
    x.save(); x.globalAlpha = .5; x.filter = 'blur(2px) brightness(.75)';
    x.drawImage(NEN_ANH, (W - w) / 2, (H - h) / 2, w, h); x.restore();
    const g2 = x.createLinearGradient(0, H * .45, 0, H);
    g2.addColorStop(0, 'rgba(7,5,12,0)'); g2.addColorStop(1, 'rgba(7,5,12,.92)');
    x.fillStyle = g2; x.fillRect(0, 0, W, H);
  }
  // quầng sáng sau nhân vật + hạt sáng nhẹ
  const rg = x.createRadialGradient(W / 2, H * .42, 60 * S, W / 2, H * .42, W * .75);
  rg.addColorStop(0, 'rgba(255,183,120,.20)'); rg.addColorStop(1, 'rgba(255,183,120,0)');
  x.fillStyle = rg; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,230,190,.5)';
  for (let i = 0; i < 70; i++) {
    const px = ((i * 173.3) % W), py = ((i * 311.7 + t * (8 + i % 5 * 4) * S) % H);
    x.globalAlpha = .12 + .3 * Math.abs(Math.sin(t * .7 + i));
    x.beginPath(); x.arc(px, py, (1 + i % 3) * S, 0, 7); x.fill();
  }
  x.globalAlpha = 1;
  if (canh) {
    x.font = `600 ${30 * S}px ${CHU}`; x.textAlign = 'center';
    x.fillStyle = 'rgba(247,236,215,.55)';
    x.fillText(canh.toUpperCase(), W / 2, 86 * S);
  }
}

function bocChu(txt, maxW, font) {
  x.font = font; const tu = txt.split(/\s+/); const dong = []; let cur = '';
  for (const w of tu) {
    const thu = cur ? cur + ' ' + w : w;
    if (x.measureText(thu).width > maxW && cur) { dong.push(cur); cur = w; } else cur = thu;
  }
  if (cur) dong.push(cur);
  return dong;
}

function veNhanVat(nv, bc, cx, dayY, cao, alpha, t, pha, noi, c) {
  const im = ANH[nv] && (ANH[nv][bc] || ANH[nv].thuong);
  if (!im || !im.complete || !im.naturalWidth) return;
  const rong = cao * im.naturalWidth / im.naturalHeight;
  const amp = noi ? bienDo(t, c) : 0;
  // thở + cử chỉ theo biểu cảm: giận rung tiến, khóc cúi sway, sốc lùi, cười nảy
  let bob = Math.sin(t * 1.7 + pha) * 6 * S, nghieng = Math.sin(t * .9 + pha) * .008, tien = 0;
  if (noi) {
    bob += Math.sin(t * 9 + pha) * 1.6 * S;
    if (bc === 'gian') { tien = Math.sin(Math.min(1, (t - (c ? c.t0 : t)) / .5) * Math.PI) * 26 * S; nghieng += Math.sin(t * 22) * .006; }
    if (bc === 'khoc') { bob += 14 * S + Math.sin(t * 2.6 + pha) * 5 * S; nghieng += .03; }
    if (bc === 'soc') { tien = -Math.sin(Math.min(1, (t - (c ? c.t0 : t)) / .35) * Math.PI) * 30 * S; bob -= 10 * S; }
    if (bc === 'cuoi') bob += Math.abs(Math.sin(t * 5 + pha)) * -8 * S;
  } else if (c && (c.bc === 'gian' || c.bc === 'soc')) {
    bob += Math.sin(t * 3 + pha) * 3 * S; // người nghe giật mình nhẹ
  }
  const x0 = cx - rong / 2, y0 = dayY - cao + bob;
  x.save(); x.globalAlpha = alpha;
  x.fillStyle = 'rgba(0,0,0,.45)';
  x.beginPath(); x.ellipse(cx, dayY + 14 * S, rong * .36, 26 * S, 0, 0, 7); x.fill();
  x.translate(cx, dayY); x.rotate(nghieng); x.translate(-cx, -dayY);
  if (noi) { x.shadowColor = 'rgba(255,183,120,.55)'; x.shadowBlur = 46 * S; }
  x.drawImage(im, x0, y0, rong, cao);
  x.shadowBlur = 0;
  const td = TOA_DO[nv];
  if (td) {
    // chớp mắt: 0,12s mỗi ~3,4s, lệch pha từng người; khóc/sốc thì không chớp đè
    const chuKy = ((t + pha * 1.37) % 3.4);
    const chop = bc !== 'khoc' && bc !== 'soc' ? kep(1 - Math.abs(chuKy - .06) / .06, 0, 1) : 0;
    if (chop > .05) for (const [mx, my] of td.mat) {
      const ex = x0 + mx * rong, ey = y0 + my * cao, ew = rong * .085, eh = cao * .016 * chop;
      x.fillStyle = td.da;
      x.beginPath(); x.ellipse(ex, ey, ew, Math.max(eh, 1), 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(60,35,30,.75)'; x.lineWidth = Math.max(1.4 * S, cao * .0016);
      x.beginPath(); x.ellipse(ex, ey, ew, Math.max(eh, 1), 0, Math.PI * .08, Math.PI * .92); x.stroke();
    }
    // miệng cử động theo tiếng: vá da che miệng tĩnh rồi vẽ môi mở theo biên độ
    if (noi && bc !== 'cuoi') {
      const mx = x0 + td.mieng[0] * rong, my = y0 + td.mieng[1] * cao;
      const mw = rong * .052, mo = kep(amp, 0, 1);
      x.fillStyle = td.da;
      x.globalAlpha = alpha * .92; x.beginPath(); x.ellipse(mx, my, mw * 1.35, cao * .011, 0, 0, 7); x.fill(); x.globalAlpha = alpha;
      const oh = cao * (.0015 + .009 * mo), ow = mw * (1 - .3 * mo);
      x.fillStyle = '#5e2626';
      x.beginPath(); x.ellipse(mx, my + oh * .35, ow, oh, 0, 0, 7); x.fill();
      x.strokeStyle = td.moi; x.lineWidth = Math.max(1.6 * S, cao * .0024); x.lineCap = 'round';
      x.beginPath(); x.moveTo(mx - ow, my + oh * .1); x.quadraticCurveTo(mx, my + oh * 1.5, mx + ow, my + oh * .1); x.stroke();
    }
  }
  x.restore();
}

window.ve = function (t) {
  if (!KB) { x.fillStyle = '#07050c'; x.fillRect(0, 0, W, H); return cv.toDataURL('image/jpeg', .9); }
  const cau = KB.cau || [];
  let idx = cau.findIndex(c => t >= c.t0 && t < c.t1);
  if (idx < 0) idx = t < (cau[0] ? cau[0].t0 : 0) ? 0 : cau.length - 1;
  const c = cau[idx] || { ten: 'KỂ', loi: '', canh: '' };
  nen(t, c.canh);
  // dàn nhân vật: người nói hiện tại + tối đa 2 người nói gần nhất khác
  const ds = [];
  if (c.nv) ds.push({ nv: c.nv, ten: c.ten, bc: c.bc || 'thuong', noi: true });
  for (let i = idx - 1; i >= 0 && ds.length < 3; i--) {
    const p = cau[i];
    if (p.nv && !ds.some(d => d.nv === p.nv)) ds.push({ nv: p.nv, ten: p.ten, bc: 'thuong', noi: false });
  }
  const vao = muot((t - c.t0) / .45);
  // máy quay: đầu câu lia từ vị trí người nói trước, trong câu zoom chậm vào người nói
  const tienDo = c.t1 > c.t0 ? kep((t - c.t0) / (c.t1 - c.t0), 0, 1) : 0;
  const zoom = 1.02 + .07 * tienDo;
  const tamX = ds.length === 2 ? W * .58 : W / 2;
  x.save();
  x.translate(tamX, H * .52); x.scale(zoom, zoom); x.translate(-tamX + (1 - vao) * W * .03, -H * .52);
  const dayY = H * .86;
  if (ds.length === 1) {
    veNhanVat(ds[0].nv, ds[0].bc, W / 2, dayY, H * .68, vao, t, 0, true, c);
  } else if (ds.length >= 2) {
    // người nói trước, người còn lại hai bên sau
    const phu = ds.slice(1);
    phu.forEach((d, i) => {
      const cx = phu.length === 1 ? W * .24 : (i === 0 ? W * .18 : W * .82);
      veNhanVat(d.nv, d.bc, cx, dayY, H * .52, .82, t, i * 2.1, false, c);
    });
    veNhanVat(ds[0].nv, ds[0].bc, W * (ds.length === 2 ? .66 : .5), dayY, H * .68, vao, t, 1.3, true, c);
  }
  x.restore();
  // phụ đề
  if (c.ket) {
    x.textAlign = 'center';
    x.font = `700 ${64 * S}px ${THAN}`; x.fillStyle = '#ffd76a';
    x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 18 * S;
    bocChu(c.ket.join(' '), W * .84, x.font).forEach((d, i, a) =>
      x.fillText(d, W / 2, H * .9 - (a.length - 1 - i) * 78 * S));
    x.shadowBlur = 0;
  } else if (c.loi) {
    const font = `700 ${52 * S}px ${CHU}`;
    const dong = bocChu(c.loi, W * .86, font);
    const caoHop = dong.length * 66 * S + 92 * S;
    const y0 = H - caoHop - 46 * S;
    x.fillStyle = 'rgba(5,4,10,.72)';
    x.beginPath(); x.roundRect(W * .05, y0, W * .9, caoHop, 28 * S); x.fill();
    if (c.ten && c.ten !== 'KỂ') {
      x.font = `800 ${34 * S}px ${CHU}`; x.textAlign = 'left'; x.fillStyle = '#ff8a75';
      x.fillText(c.ten, W * .09, y0 + 52 * S);
    }
    x.font = font; x.textAlign = 'center'; x.fillStyle = '#fff7e8';
    dong.forEach((d, i) => x.fillText(d, W / 2, y0 + 118 * S + i * 66 * S));
  }
  // tên phim mờ trên cùng khi mở đầu
  if (t < 2.2 && KB.ten) {
    x.globalAlpha = kep(1 - t / 2.2, 0, 1) * .9;
    x.font = `800 ${58 * S}px ${THAN}`; x.textAlign = 'center'; x.fillStyle = '#f7ecd7';
    bocChu(KB.ten, W * .86, x.font).forEach((d, i) => x.fillText(d, W / 2, 170 * S + i * 70 * S));
    x.globalAlpha = 1;
  }
  return cv.toDataURL('image/jpeg', .9);
};
