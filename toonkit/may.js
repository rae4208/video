// Máy ToonKit 3D: nhân vật 3D có skeleton/pose/face/talk của What If Toon Kit (MIT, xem LICENSE).
// Giao diện với lam_phim.py: window.san(), window.datKB(du_lieu) (async), window.ve(t) -> dataURL jpeg.
// Bố cục học máy Kể chuyện: hook tiêu đề trên, cảnh giữa, phụ đề karaoke dưới.
import * as T from './kit/web/toon.js';
const q = new URLSearchParams(location.search);
const W = +q.get('w') || 1080, H = +q.get('h') || 1920;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const CHU = '"Toon Chu","Montserrat","Noto Sans",sans-serif';
let KB = null, sanSang = false;
document.fonts.ready.then(() => { sanSang = true; });
window.san = () => sanSang;

const VAI_MODEL = [
  [/tổng tài|chủ tịch|giám đốc|sếp|boss|thiếu gia|phú nhị đại/i, ['boss', 'omar', 'doug']],
  [/mẹ chồng|mẹ vợ|mẹ|bà|phu nhân|lão phu nhân/i, ['mom']],
  [/trà xanh|tiểu tam|hôn thê|vị hôn thê|người yêu cũ|bạn gái cũ/i, ['rosa', 'tess', 'maya']],
  [/thư ký|trợ lý|nhân viên|đồng nghiệp nữ/i, ['lin', 'tess', 'girl']],
  [/vệ sĩ|bảo vệ|tài xế|cận vệ/i, ['omar', 'raj', 'kofi']],
  [/nữ chính|vợ|cô dâu|con gái|cô gái|nàng|chị|em gái|bạn gái/i, ['girl', 'maya', 'lin']],
  [/bạn thân|bạn|anh trai|em trai|chàng trai|nam chính|chồng/i, ['hero', 'friend_red', 'friend_beanie']],
  [/bé|con trai|học sinh|thiếu niên/i, ['hoodie_kid']],
];
const NU = /cô|chị|nàng|vợ|mẹ|bà|gái|nữ|thư ký|trà xanh/i;
function chonModel(ten, moTa, daDung) {
  const s = ten + ' ' + (moTa || '');
  for (const [re, ds] of VAI_MODEL) if (re.test(s)) {
    const m = ds.find(x => !daDung.has(x)) || ds[0]; daDung.add(m); return m;
  }
  const duPhong = NU.test(s) ? ['girl', 'rosa', 'tess', 'lin'] : ['hero', 'friend_red', 'omar', 'doug'];
  const m = duPhong.find(x => !daDung.has(x)) || duPhong[0]; daDung.add(m); return m;
}
const POSE = [
  [/chỉ tay|chỉ mặt|quát|mắng|giận|tức/i, 'point'], [/vẫy|chào/i, 'wave'],
  [/nghĩ|suy nghĩ|trầm ngâm|do dự/i, 'think'], [/ngồi/i, 'sit'],
  [/ôm|níu|giữ tay/i, 'hug'], [/cầm|đưa|trao|ký/i, 'grab'],
  [/uống|cà phê|rượu/i, 'drink'], [/vui|mừng|ăn mừng|cười lớn/i, 'cheer'],
  [/quỳ|van xin|cầu xin|sụp/i, 'crouch'], [/ngã|sụp xuống/i, 'land'],
  [/đi|bước|chạy|đuổi/i, 'walk'],
];
const FACE = [
  [/cười|vui|mừng|hạnh phúc/i, 'happy'], [/khóc|buồn|đau|tủi|run/i, 'sad'],
  [/sốc|ngạc nhiên|giật mình|hoảng|không tin/i, 'surprised'],
  [/khinh|cười khẩy|đắc ý|mỉa|trà xanh|lạnh/i, 'smirk'], [/mệt|buồn ngủ|ngáp/i, 'sleepy'],
  [/giận|tức|quát/i, 'surprised'],
];
const tim = (bang, s, mac) => (bang.find(([re]) => re.test(s || '')) || [0, mac])[1];
const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const ENV = [
  [/văn phòng|công ty|phòng họp|tổng tài/i, 'office'], [/quán|cà phê|cafe/i, 'cafe'],
  [/phòng ngủ|giường/i, 'bedroom'], [/bếp|nấu/i, 'kitchen'],
  [/nhà|phòng khách|cưới|sảnh|tiệc|biệt thự/i, 'living'],
];
const PROP = [
  [/bánh|sinh nhật/i, 'cake'], [/cà phê|tách|trà/i, 'cup'], [/cặp|tài liệu|hợp đồng/i, 'briefcase'],
  [/laptop|máy tính/i, 'laptop'], [/điện thoại|gọi/i, 'phone'], [/quà|tặng/i, 'gift'],
  [/tim|yêu/i, 'heart'],
];

window.datKB = async function (d) { window.PD=d.phu_de||{};
  KB = d;
  T.EP.size = [W, H]; T.EP.timing = {};
  T.EP.models = await (await fetch('./models/index.json')).json();
  T.setup(cv); T.begin('paper'); T.light({ bloom: 0, vignette: .12, rim: .15 });
  const tenVai = [...new Set(d.cau.map(c => c.ten).filter(t => t !== 'KỂ'))].slice(0, 4);
  const daDung = new Set(), nguoi = {};
  for (const ten of tenVai) {
    const model = chonModel(ten, d.vai[ten], daDung);
    nguoi[ten] = { o: await T.use(model, { at: [0, 0, 0] }), model };
  }
  // bối cảnh theo cảnh, mỗi loại nạp một lần, hiện đúng đoạn
  const envs = {};
  for (const c of d.cau) {
    const id = tim(ENV, c.canh, 'living');
    if (!envs[id]) envs[id] = await T.use(id, { at: [0, 3.2, 0], shadow: false });
    c._env = id;
  }
  const props = {};
  for (const c of d.cau) {
    const id = tim(PROP, (c.canh || '') + ' ' + (c.cu || ''), null);
    if (id && !props[id]) props[id] = await T.use(id, { at: [1.15, -1.15, 0], size: .8 });
    c._prop = id;
  }
  // hiện/ẩn bối cảnh + đạo cụ theo câu
  for (const [id, o] of Object.entries(envs)) {
    let dang = false;
    for (const c of d.cau) { const co = c._env === id; if (co !== dang) { T.hide(o, Math.max(0, c.t0 - .01), !co); dang = co; } }
  }
  for (const [id, o] of Object.entries(props)) {
    let dang = false;
    for (const c of d.cau) { const co = c._prop === id; if (co !== dang) { T.hide(o, Math.max(0, c.t0 - .01), !co); dang = co; } }
  }
  // dàn cảnh từng câu: người nói trước lệch bên, người nghe sau phía đối diện quay mặt về nhau
  const gocQuay = (tu, den) => Math.atan2(den[0] - tu[0], -(den[1] - tu[1])) * 180 / Math.PI;
  d.cau.forEach((c, i) => {
    const noi = nguoi[c.ten] ? c.ten : tenVai[0];
    const ben = tenVai.indexOf(noi) % 2 ? 1 : -1;
    const khac = tenVai.filter(t => t !== noi);
    const cho = { [noi]: [ben * .68, -.55, 0] };
    khac.forEach((t, k) => { cho[t] = k === 0 ? [-ben * .88, .62, 0] : [ben * .15 * (k % 2 ? 1 : -1), 1.25 + k * .35, 0]; });
    const tBat = i === 0 ? 0 : Math.max(0, c.t0 - .38);
    for (const ten of tenVai) {
      const o = nguoi[ten].o, dich = cho[ten];
      const doiTac = ten === noi ? cho[khac[0]] : cho[noi];
      if (i === 0) { o.position.set(...dich); o.rotation.z = gocQuay(dich, doiTac || [0, -3, 0]) * .55 * Math.PI / 180; }
      T.key(o, 'location', tBat, i === 0 ? dich : undefined);
      T.key(o, 'location', c.t0 + .05, dich);
      const goc = gocQuay(dich, doiTac || [0, -3, 0]) * .55; // quay 3/4 về nhau, mặt vẫn thấy
      T.key(o, 'rotation', tBat, i === 0 ? [0, 0, goc] : undefined);
      T.key(o, 'rotation', c.t0 + .05, [0, 0, goc]);
      const laNoi = ten === noi && c.ten !== 'KỂ';
      T.pose(o, Math.max(0, c.t0 - .1), laNoi ? tim(POSE, c.cu, 'idle') : (i % 3 === 2 ? 'think' : 'idle'));
      T.face(o, Math.max(0, c.t0 - .05), laNoi ? tim(FACE, c.cu, 'neutral') : 'neutral');
      if (laNoi && c.loi) {
        const tu = c.loi.split(/\s+/), tong = tu.reduce((a, w) => a + w.length + 1, 0); let t = c.t0;
        T.talk(o, tu.map(w => { const dai = (c.t1 - c.t0 - .45) * (w.length + 1) / tong; const r = [boDau(w), t, t + dai]; t += dai; return r; }));
      }
    }
    T.shot(Math.max(0, c.t0 - .38), c.t1, [ben * .45, -4.9, 1.9], [0, .15, .92], { lens: 42, toEye: [ben * .3, -4.5, 1.82] });
  });
  for (const ten of tenVai) for (let t = 1.6 + tenVai.indexOf(ten) * .9; t < d.T; t += 3.4) T.blink(nguoi[ten].o, t);
  await T.finish(1);
  KB._nguoi = nguoi;
};

function chu(c, s, x, y, co, mau, can = 'center', dam = 800) {
  c.font = `${dam} ${co}px ${CHU}`; c.textAlign = can; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = co * .16; c.strokeStyle = 'rgba(20,16,28,.92)';
  c.strokeText(s, x, y); c.fillStyle = mau; c.fillText(s, x, y);
}
function boc(c, s, rong, co) {
  c.font = `800 ${co}px ${CHU}`; const dong = []; let hien = '';
  for (const w of s.split(/\s+/)) {
    if (c.measureText(hien + ' ' + w).width > rong && hien) { dong.push(hien); hien = w; }
    else hien = (hien + ' ' + w).trim();
  }
  if (hien) dong.push(hien); return dong;
}
window.ve = function (t) {
  T.render(t);
  const c = cv.getContext('2d');
  // hook tiêu đề trên
  const hook = boc(c, KB.ten.toUpperCase(), W * .86, W * .052).slice(0, 2);
  c.fillStyle = 'rgba(18,14,26,.88)';
  const hh = hook.length * W * .068 + W * .035;
  c.beginPath(); c.roundRect(W * .05, H * .022, W * .9, hh, W * .03); c.fill();
  hook.forEach((s, i) => chu(c, s, W / 2, H * .022 + W * .045 + i * W * .068, W * .052, i ? '#FFD23F' : '#FFFFFF'));
  const cau = KB.cau.find(x => t >= x.t0 && t < x.t1) || KB.cau[KB.cau.length - 1];
  if (cau && cau.ket) {
    c.fillStyle = 'rgba(18,14,26,.55)'; c.fillRect(0, H * .34, W, H * .3);
    cau.ket.forEach((s, i) => chu(c, s, W / 2, H * .44 + i * W * .09, W * .07, '#FFD23F'));
  } else if (cau && cau.loi) {
    // karaoke dưới: từ đã đọc vàng, chưa đọc trắng
    const tu = cau.loi.split(/\s+/), tong = tu.reduce((a, w) => a + w.length + 1, 0);
    const tien = Math.min(1, Math.max(0, (t - cau.t0) / Math.max(.1, cau.t1 - cau.t0 - .45)));
    let moc = 0; const mauTu = tu.map(w => { moc += (w.length + 1) / tong; return tien >= moc - (w.length + 1) / tong ? ((window.PD||{}).mau||'#FFD23F') : '#FFFFFF'; });
    const co = W * .047 * ((window.PD||{}).co||1), dong = []; let hien = [];
    c.font = `800 ${co}px ${CHU}`;
    tu.forEach((w, i) => {
      if (c.measureText([...hien.map(x => x.w), w].join(' ')).width > W * .88 && hien.length) { dong.push(hien); hien = []; }
      hien.push({ w, mau: mauTu[i] });
    });
    if (hien.length) dong.push(hien);
    const y0 = ((window.PD||{}).vt==='giua'?H*.5:H*.905) - dong.length * co * .62;
    c.fillStyle = 'rgba(18,14,26,.78)';
    c.beginPath(); c.roundRect(W * .04, y0 - co * .85, W * .92, dong.length * co * 1.24 + co * .7, W * .028); c.fill();
    if (cau.ten !== 'KỂ') chu(c, cau.ten, W / 2, y0 - co * 1.25, W * .034, '#FF8FA3');
    dong.forEach((ds, i) => {
      c.font = `800 ${co}px ${CHU}`; const rong = c.measureText(ds.map(x => x.w).join(' ')).width; let x = W / 2 - rong / 2;
      for (const { w, mau } of ds) { chu(c, w, x, y0 + i * co * 1.24, co, mau, 'left'); x += c.measureText(w + ' ').width; }
    });
  }
  return cv.toDataURL('image/jpeg', .87);
};
