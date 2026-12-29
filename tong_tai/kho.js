// KHO NHÂN VẬT: thêm kiểu tóc, trang phục, nét mặt và danh sách vai. Nạp sau nhan_vat.js
const KHO = [
  ['HIỆN ĐẠI · NAM', [
    ['tong_tai', 'Tổng tài', { ao: '#1f2739', quan: '#171d2b', toc: 'nguoc', mau: '#17120f', do: 'vest', cavat: '#7a1622', khanTui: '#e8c877', dongho: 1, vaiRong: 1.08 }, 'lanh'],
    ['thieu_gia', 'Thiếu gia ăn chơi', { ao: '#f3efe6', quan: '#e4ddcf', toc: 'roi', mau: '#c98a3a', do: 'vestmo', so: '#c3283a', giay: '#6b3d22' }, 'vua'],
    ['chang_re', 'Chàng rể bị khinh', { ao: '#8fa3b8', quan: '#4a5160', toc: 'nam', mau: '#2a2320', do: 'tapde', td: '#d9b36a' }, 'thuong'],
    ['tro_ly', 'Trợ lý', { ao: '#5d6878', quan: '#3e4654', toc: 'nam', do: 'vest', cavat: '#2f62b0', kinh: 1, dongho: 1 }, 'n'],
    ['thu_ky', 'Thư ký', { nu: 1, son: '#c24a5e', ao: '#f7f3ec', vay: '#23232e', vayOm: 1, toc: 'bui', mau: '#3a2418', do: 'somivay', kinh: 1, the: 1, khuyen: '#f1eee8', got: 1, giay: '#23232e' }, 'n'],
    ['ve_si', 'Vệ sĩ', { ao: '#141419', quan: '#101014', toc: 'cua', do: 'vest', cavat: '#141419', kinhden: 1, tai: 1, dongho: 1, vaiRong: 1.22, to: 1.14 }, 'lanh'],
    ['quan_gia', 'Quản gia', { ao: '#2b2b33', quan: '#1c1c22', toc: 'nguoc', mau: '#a9a59d', do: 'vestno', gang: '#fff', ria: '#a9a59d' }, 'n'],
    ['lao_gia', 'Lão gia chủ tịch', { da: '#f6dfc6', ao: '#6b1d25', quan: '#2b2430', toc: 'hoi', do: 'tau', rau: 1, gay: 1 }, 'gian'],
    ['bac_si', 'Bác sĩ', { ao: '#fbfbf8', quan: '#4a5a6c', toc: 'nam', do: 'blouse', kinh: 1 }, 'n'],
    ['dai_ca', 'Đại ca xã hội', { ...AI.chuno, bung: 1.32 }, 'gian'],
  ]],
  ['DU HỌC', [
    ['dhs_nam', 'Du học sinh nam', { ao: '#e07b39', quan: '#3f5680', toc: 'roi', mau: '#231d1b', do: 'hoodie', balo: '#2f6f73', giay: '#f4f4f0' }, 'n'],
    ['dhs_nu', 'Du học sinh nữ', { nu: 1, ao: '#f2c14e', quan: '#4f6fa3', toc: 'duoi', do: 'hoodie', balo: '#c65b6b', giay: '#f4f4f0' }, 'n'],
    ['dhs_nam_nha', 'Du học sinh nam ở phòng', { ao: '#e07b39', quan: '#3f5680', toc: 'roi', mau: '#231d1b', do: 'hoodie', giay: '#f4f4f0' }, 'n'],
    ['dhs_nu_nha', 'Du học sinh nữ ở phòng', { nu: 1, ao: '#f2c14e', quan: '#4f6fa3', toc: 'duoi', do: 'hoodie', giay: '#f4f4f0' }, 'n'],
    ['ban_cung_phong', 'Bạn cùng phòng', { ao: '#5b8f6a', quan: '#4a4a55', toc: 'cua', do: 'hoodie', giay: '#f4f4f0' }, 'cuoi'],
    ['tu_van_vien', 'Anh tư vấn', { ao: '#24458c', quan: '#1f2b44', toc: 'nguoc', do: 'vest', cavat: '#c8202c' }, 'cuoi'],
    ['chu_quan', 'Chủ quán Đài Loan', { ao: '#f3efe6', quan: '#3a3a42', toc: 'nguoc', mau: '#4b4643', do: 'tapde', td: '#c0392b', bung: 1.18, da: '#f8e3cb' }, 'gian'],
    ['bo_que', 'Bố quê', { da: '#efcfa8', ao: '#8b9a7a', quan: '#4a4338', toc: 'nam', mau: '#8d8780', do: 'nut', giay: '#7a4a2a' }, 'thuong'],
  ]],
  ['HIỆN ĐẠI · NỮ', [
    ['nu_ngheo', 'Nữ chính nghèo', { nu: 1, ao: '#a9c3d8', quan: '#4f6fa3', toc: 'duoi', do: 'nut', giay: '#f4f4f0' }, 'thuong'],
    ['nu_lot_xac', 'Nữ chính lột xác', { nu: 1, son: '#c8202c', ao: '#a81224', vay: '#a81224', toc: 'xoan', mau: '#241612', do: 'dam', tay0: 1, ngoc: 1, khuyen: '#ffd24a', vongtay: '#e9c25a', got: 1, giay: '#8f0f1f' }, 'vua'],
    ['hon_the', 'Hôn thê', { nu: 1, son: '#b3162a', ao: '#dec09a', vay: '#dec09a', toc: 'xoan', mau: '#241612', do: 'dam', tay0: 1, ngoc: 1, khuyen: '#f4f7ff', vongtay: '#dfe6ee', got: 1, giay: '#c9a24a' }, 'vua'],
    ['tra_xanh', 'Nữ phụ trà xanh', { nu: 1, son: '#e0607a', ao: '#f6c9d4', vay: '#f3b7c8', toc: 'dai', mau: '#4a2c1c', do: 'dam', no: '#fff', tramNgoc: 1, khuyen: '#fff', got: 1, giay: '#f7e8ec' }, 'khoc'],
    ['nu_tong_tai', 'Nữ tổng tài', { nu: 1, son: '#b3162a', ao: '#f4f1ea', quan: '#ece7da', toc: 'bob', mau: '#1d1512', do: 'vestmo', so: '#22222a', giay: '#17171c', khuyen: '#dfe6ee', dongho: 1, got: 1 }, 'lanh'],
    ['me_chong', 'Mẹ chồng phu nhân', { nu: 1, son: '#a3122a', da: '#fbe9d6', ao: '#33224d', vay: '#33224d', toc: 'bui', mau: '#241a20', do: 'long', ngoc: 1, tramVang: 1, khuyen: '#f1eee8', got: 1, giay: '#1c1c22' }, 'gian'],
    ['co_dau', 'Cô dâu', { nu: 1, son: '#d3405a', ao: '#ffffff', vay: '#ffffff', toc: 'dai', do: 'dam', tay0: 1, voan: 1, xoe: 1, ngoc: 1 }, 'cuoi'],
    ['bao_mau', 'Bảo mẫu', { nu: 1, ao: '#5f7fa8', vay: '#5f7fa8', toc: 'bui', do: 'tapde', td: '#fff', giay: '#222' }, 'n'],
    ['y_ta', 'Y tá', { nu: 1, ao: '#cfe8f2', quan: '#cfe8f2', toc: 'bob', mau: '#3b2a24', do: 'nut', muyta: 1, giay: '#fff' }, 'ngo'],
    ['me_que', 'Mẹ quê', { ...AI.me }, 'cuoi'],
  ]],
  ['TRẺ EM · CAO THỦ', [
    ['be_trai', 'Bé trai thiên tài', { be: .72, ao: '#2f4a7a', quan: '#8a6a45', toc: 'nam', do: 'vest', cavat: '#c8202c' }, 'vua'],
    ['be_gai', 'Bé gái', { be: .7, nu: 1, ao: '#f6c84a', vay: '#f6c84a', toc: 'haibim', do: 'dam', xoe: 1, giay: '#e0607a' }, 'yeu'],
    ['than_y', 'Thần y xuống núi', { ao: '#f3f0e4', vay: '#f3f0e4', vien: '#3f7a5c', toc: 'bui_nam', do: 'bao', gio: 1, giay: '#3b332f' }, 'vua'],
    ['su_phu', 'Sư phụ', { da: '#f6dfc6', ao: '#8fa7b8', vay: '#8fa7b8', vien: '#f4f1ea', toc: 'bui_nam', mau: '#e9e5dd', do: 'bao', rau: 1, giay: '#3b332f' }, 'cuoi'],
    ['chien_than', 'Chiến thần', { ao: '#3d4a37', quan: '#2f3a2b', toc: 'cua', do: 'linh', choang: '#1d231b', seo: 1, giay: '#17130f', to: 1.1 }, 'lanh'],
    ['sat_thu', 'Sát thủ', { ao: '#1c1c22', quan: '#17171c', toc: 'trum', do: 'dai', khau: 1, giay: '#111' }, 'gian'],
    ['bao_ve', 'Bảo vệ', { ao: '#7fa8cf', quan: '#26365a', toc: 'mu', do: 'nut', bung: 1.15 }, 'ngo'],
    ['co_hang_xom', 'Cô hàng xóm', { ...AI.colanh }, 'ngo'],
    ['ong_hang_xom', 'Ông hàng xóm', { ...AI.ongtu }, 'ngo'],
  ]],
  ['CỔ TRANG · XUYÊN KHÔNG', [
    ['hoang_de', 'Hoàng đế', { ao: '#e8b42e', vay: '#e8b42e', vien: '#a8201e', toc: 'vua', do: 'bao', theu: '#a8201e', ria: '#1d1816', rau2: 1 }, 'lanh'],
    ['hoang_hau', 'Hoàng hậu', { nu: 1, son: '#b3162a', ao: '#b01f2e', vay: '#b01f2e', vien: '#e8b42e', toc: 'phuong', do: 'bao', theu: '#e8b42e' }, 'vua'],
    ['vuong_gia', 'Vương gia lạnh lùng', { ao: '#262b4a', vay: '#262b4a', vien: '#9fb2d8', toc: 'dai_nam', do: 'bao' }, 'lanh'],
    ['tieu_thu', 'Tiểu thư xuyên không', { nu: 1, son: '#e0607a', ao: '#bfe0d2', vay: '#eaf5ee', vien: '#6fb39a', toc: 'co_nu', do: 'bao' }, 'soc'],
    ['quy_phi', 'Quý phi độc ác', { nu: 1, son: '#8a1030', ao: '#7a3a8c', vay: '#7a3a8c', vien: '#f0c0e0', toc: 'phuong', do: 'bao', bac: 1 }, 'gian'],
    ['cung_nu', 'Cung nữ', { nu: 1, ao: '#f0a9a0', vay: '#f7d9cf', vien: '#c65a5a', toc: 'haibui', do: 'bao' }, 'thuong'],
    ['thai_giam', 'Thái giám', { ao: '#3c5f6e', vay: '#3c5f6e', vien: '#1c2a32', toc: 'mu_quan', do: 'bao' }, 'cuoi'],
    ['tuong_quan', 'Tướng quân', { ao: '#8d99a8', vay: '#8f2a2a', vien: '#c9d2dc', toc: 'mu_tru', do: 'giap', choang: '#a8201e', to: 1.1 }, 'gian'],
    ['thai_tu', 'Thái tử', { ao: '#f1ead6', vay: '#f1ead6', vien: '#c79a2e', toc: 'bui_nam', do: 'bao', theu: '#c79a2e' }, 'vua'],
  ]],
];
KHO.forEach(([, L]) => L.forEach(([ma, ten, c, e]) => { AI[ma] = { da: '#fdeeda', giay: '#17171c', ...c, ten, e }; if (AI[ma].tay === undefined) AI[ma].tay = c.tay0 ? 0 : c.do === 'tapde' ? c.ao : c.ao; }));

const _ts = tocSau, _tt = tocTruoc, _mat = mat, _ng = nguoi;
const M = (c, d) => c.mau || d;
tocSau = function (g, k, c = {}) {
  _ts(g, k); const m = M(c, '#211a18'), mg = grad(g, -140, -60, 140, 220, m, .13, .34);
  const soi = (x0, y1) => [-1, 1].forEach(sd => { co(g, sd * x0, -20, sd * (x0 + 14), y1 * .45, sd * (x0 - 6), y1, 4.5, 'rgba(0,0,0,.3)'); co(g, sd * (x0 - 26), -14, sd * (x0 - 12), y1 * .4, sd * (x0 - 30), y1 * .86, 4, 'rgba(255,255,255,.13)'); });
  if (c.voan) { duong(g, 'M-116 -90C-182 40 -192 250 -164 330L164 330C192 250 182 40 116 -90Z', 'rgba(255,255,255,.72)', 6); co(g, -120, 60, -140, 180, -128, 300, 4, 'rgba(190,210,230,.6)'); co(g, 120, 60, 140, 180, 128, 300, 4, 'rgba(190,210,230,.6)'); }
  if (k === 'dai' || k === 'co_nu' || k === 'dai_nam') { duong(g, 'M-118 -42C-148 60 -142 150 -124 204C-108 188 -96 202 -80 214C-60 198 -40 212 -20 216C0 202 22 214 42 214C62 200 82 212 98 202C112 188 122 196 126 204C142 148 148 60 118 -42Z', mg, 7); soi(112, 196); }
  if (k === 'xoan') { duong(g, 'M-116 -42C-166 -2 -142 38 -160 78C-176 116 -140 136 -152 174C-144 208 -106 202 -88 186L88 186C106 202 144 208 152 174C140 136 176 116 160 78C142 38 166 -2 116 -42Z', mg, 7); soi(126, 178); co(g, -140, 60, -118, 96, -138, 140, 5, 'rgba(255,255,255,.16)'); co(g, 140, 60, 118, 96, 138, 140, 5, 'rgba(255,255,255,.16)'); }
  if (k === 'duoi') { duong(g, 'M-86 -102C-184 -134 -210 -24 -182 72C-168 30 -146 -2 -108 -32Z', mg, 7); co(g, -150, -84, -182, -20, -176, 48, 5, 'rgba(255,255,255,.16)'); }
  if (k === 'bob') { duong(g, 'M-118 -42C-144 38 -138 88 -116 110L116 110C138 88 144 38 118 -42Z', mg, 7); soi(108, 100); }
  if (k === 'haibim') [-1, 1].forEach(s => { duong(g, `M${s * 112} -20C${s * 176} 10 ${s * 170} 80 ${s * 150} 130C${s * 128} 110 ${s * 116} 60 ${s * 104} 20Z`, m, 7); elip(g, s * 134, 0, 13, 13, '#e0607a', 5); });
  if (k === 'haibui') [-1, 1].forEach(s => elip(g, s * 84, -132, 38, 38, m, 7));
  if (k === 'phuong') { duong(g, 'M-126 -40C-150 40 -140 90 -112 110L112 110C140 90 150 40 126 -40Z', m, 7); elip(g, 0, -150, 74, 56, m, 7); }
  if (k === 'trum') duong(g, 'M-150 110C-184 -110 -80 -176 0 -186C80 -176 184 -110 150 110Z', '#2a2a32', 8);
};
const maiNu = (g, m, c = {}) => { // mái lệch sang, lọn ôm má hai bên
  duong(g, 'M-122 16C-140 -102 -76 -150 2 -146C80 -148 140 -102 122 16C114 -24 88 -58 32 -100C2 -62 -74 -50 -100 -32C-112 -16 -116 0 -122 16Z', grad(g, -120, -148, 120, 10, m, .14, .3), 6);
  bongToc(g, m);
  [-1, 1].forEach(sd => { duong(g, `M${sd * 116} -28C${sd * 128} 26 ${sd * 122} 74 ${sd * 104} 104C${sd * 96} 62 ${sd * 98} 8 ${sd * 104} -34Z`, grad(g, sd * 96, -34, sd * 128, 104, m, .1, .32), 5.5); co(g, sd * 112, -10, sd * 118, 40, sd * 108, 84, 4, 'rgba(255,255,255,.16)'); });
  co(g, -64, -84, -28, -112, 22, -110, 5, 'rgba(255,255,255,.2)'); co(g, 30, -102, 64, -92, 90, -64, 5, 'rgba(255,255,255,.14)');
  if (c.tramNgoc) { elip(g, 88, -78, 9, 9, '#fff', 3.5); elip(g, 104, -64, 6.5, 6.5, '#fff', 3); elip(g, 72, -66, 5.5, 5.5, '#f7c1d3', 3); }
};
tocTruoc = function (g, k, c = {}) {
  const m = M(c, '#211a18'); if (['vuot', 'bui', 'hoi', 'troc', 'non'].includes(k)) { _tt(g, k); }
  if (k === 'nam') { if (c.mau) { duong(g, 'M-122 4C-140 -108 -76 -150 6 -146C88 -146 136 -98 120 4C112 -16 106 -36 100 -54C40 -66 -48 -66 -94 -52C-104 -34 -112 -12 -122 4Z', grad(g, -120, -148, 120, 0, m, .14, .3), 6); bongToc(g, m); co(g, -58, -56, -38, -86, -14, -104, 5, 'rgba(255,255,255,.16)'); co(g, 30, -58, 48, -84, 66, -96, 5, 'rgba(255,255,255,.16)'); } else _tt(g, k); }
  if (k === 'nguoc') { duong(g, 'M-120 -6C-138 -118 -66 -162 12 -158C88 -158 138 -108 120 -6C112 -42 96 -80 66 -96C18 -82 -48 -82 -82 -90C-98 -70 -110 -38 -120 -6Z', grad(g, -120, -160, 120, -4, m, .16, .3), 6); bongToc(g, m); [-66, -28, 12, 50].forEach(x => co(g, x, -90, x - 6, -124, x + 16, -148, 4, 'rgba(255,255,255,.1)')); co(g, -96, -66, -104, -34, -108, -8, 4.5, 'rgba(0,0,0,.3)'); co(g, 98, -66, 106, -34, 110, -8, 4.5, 'rgba(0,0,0,.3)'); }
  if (k === 'roi') { duong(g, 'M-122 0C-150 -98 -90 -148 -56 -144C-46 -174 -8 -178 6 -156C36 -180 74 -166 72 -144C122 -138 142 -68 120 -4C106 -20 102 -42 92 -58C80 -44 64 -44 54 -70C40 -46 12 -42 -4 -72C-20 -42 -48 -38 -58 -64C-76 -38 -98 -40 -104 -18Z', grad(g, -122, -176, 122, 0, m, .15, .3), 6); bongToc(g, m); co(g, -56, -108, -26, -132, 6, -126, 5.5, 'rgba(255,255,255,.26)'); }
  if (k === 'cua') { duong(g, 'M-116 -28C-118 -106 -62 -136 2 -136C66 -136 118 -106 114 -28C104 -68 76 -94 2 -96C-74 -94 -104 -68 -116 -28Z', grad(g, -116, -136, 116, -26, '#2b2624', .16, .3), 6); bongToc(g, '#2b2624'); co(g, -80, -84, -40, -112, 20, -112, 6, 'rgba(255,255,255,.18)'); }
  if (['dai', 'xoan', 'duoi', 'haibim', 'haibui', 'co_nu', 'phuong'].includes(k)) maiNu(g, m, c);
  if (k === 'bob') { duong(g, 'M-124 62C-146 -98 -78 -148 2 -144C82 -148 146 -98 124 62C110 38 106 -2 98 -48C40 -62 -44 -62 -94 -48C-104 -2 -108 38 -124 62Z', grad(g, -124, -146, 124, 62, m, .14, .32), 6); bongToc(g, m); [-52, -10, 40].forEach(x => co(g, x, -52, x + 4, -80, x + 14, -100, 4.5, 'rgba(255,255,255,.18)')); [-1, 1].forEach(sd => co(g, sd * 112, -20, sd * 118, 22, sd * 110, 54, 4.5, 'rgba(255,255,255,.14)')); }
  if (k === 'bui_nam' || k === 'dai_nam') { elip(g, 0, -164, 34, 34, m, 7); duong(g, 'M-128 0C-146 -110 -70 -150 0 -146C76 -150 146 -110 128 0C116 -40 96 -84 40 -96L0 -84L-40 -96C-96 -84 -116 -40 -128 0Z', m, 6); duong(g, 'M-26 -150h52v-20h-52z', c.vien || '#c79a2e', 5); if (k === 'dai_nam') [-1, 1].forEach(s => duong(g, `M${s * 118} -40C${s * 138} 30 ${s * 132} 90 ${s * 124} 140C${s * 108} 100 ${s * 110} 30 ${s * 104} -40Z`, m, 6)); }
  if (k === 'co_nu') { elip(g, -40, -158, 32, 26, m, 7, -.3); elip(g, 40, -158, 32, 26, m, 7, .3); [[-62, -118], [62, -118]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) elip(g, x + Math.cos(i * 1.257) * 11, y + Math.sin(i * 1.257) * 11, 8, 8, '#f7a8b8', 3); elip(g, x, y, 6, 6, '#ffd93b'); }); }
  if (k === 'haibui') [-1, 1].forEach(s => elip(g, s * 84, -108, 10, 10, '#c65a5a', 4));
  if (k === 'phuong') { const v = c.bac ? '#dfe3ee' : '#ffcf33', r = c.bac ? '#b06ad0' : '#d3222f'; duong(g, 'M-96 -116L-112 -176L-62 -150L-34 -206L0 -160L34 -206L62 -150L112 -176L96 -116Q0 -142 -96 -116Z', v, 6); [-62, 0, 62].forEach(x => elip(g, x, -142, 9, 9, r, 4)); [-1, 1].forEach(s => { g.lineWidth = 4; g.strokeStyle = v; g.beginPath(); g.moveTo(s * 104, -120); g.lineTo(s * 142, -40); g.stroke(); elip(g, s * 142, -34, 8, 11, r, 4); }); }
  if (k === 'vua') { duong(g, 'M-128 -4C-140 -80 -110 -120 -90 -126L90 -126C110 -120 140 -80 128 -4C114 -50 100 -86 80 -92L-80 -92C-100 -86 -114 -50 -128 -4Z', m, 6); duong(g, 'M-84 -108L-70 -176L70 -176L84 -108Z', '#ffcf33', 7); elip(g, 0, -140, 14, 14, '#d3222f', 5); duong(g, 'M-150 -196L150 -196L138 -172L-138 -172Z', '#17130f', 6); for (let i = 0; i < 7; i++) { const x = -126 + i * 42; g.lineWidth = 3; g.strokeStyle = '#ffcf33'; g.beginPath(); g.moveTo(x, -172); g.lineTo(x, -128); g.stroke(); for (let j = 0; j < 3; j++) elip(g, x, -162 + j * 16, 5, 5, j % 2 ? '#fff' : '#d3222f', 2); } }
  if (k === 'mu_quan') { duong(g, 'M-128 -44C-120 -80 -90 -96 0 -98C90 -96 120 -80 128 -44L118 -104L-118 -104Z', m, 6); duong(g, 'M-122 -84Q0 -118 122 -84L104 -186Q0 -204 -104 -186Z', '#1c2a32', 7); elip(g, 0, -136, 15, 15, '#4fc0a0', 5); }
  if (k === 'mu_tru') { duong(g, 'M-138 20C-156 -120 -70 -160 0 -160C70 -160 156 -120 138 20L108 6C112 -50 96 -76 60 -80L0 -62L-60 -80C-96 -76 -112 -50 -108 6Z', '#aab4c0', 8); duong(g, 'M-12 -158L0 -200L12 -158Z', '#e8b42e', 6); duong(g, 'M0 -196C40 -250 90 -230 96 -190C70 -206 40 -196 0 -186Z', '#d3222f', 6); elip(g, 0, -106, 14, 18, '#e8b42e', 5); }
  if (k === 'trum') duong(g, 'M-134 60C-160 -96 -80 -158 0 -162C80 -158 160 -96 134 60C120 -40 90 -78 0 -84C-90 -78 -120 -40 -134 60Z', '#2a2a32', 8);
  if (k === 'mu') { duong(g, 'M-124 -20C-124 -60 -112 -78 -100 -84L100 -84C112 -78 124 -60 124 -20L108 -70L-108 -70Z', '#2a2320', 5); duong(g, 'M-122 -74Q-128 -160 0 -166Q128 -160 122 -74Z', '#26365a', 7); duong(g, 'M-116 -78Q20 -104 150 -62Q90 -50 -116 -62Z', '#17203a', 6); elip(g, 8, -124, 17, 17, '#ffcf33', 5); }
  if (c.muyta) { duong(g, 'M-66 -116L-54 -170Q0 -184 54 -170L66 -116Q0 -134 -66 -116Z', '#fff', 6); g.fillStyle = '#d3222f'; g.fillRect(-6, -164, 12, 34); g.fillRect(-17, -153, 34, 12); }
  if (c.voan) { duong(g, 'M-72 -120Q0 -158 72 -120L58 -150L34 -138L0 -168L-34 -138L-58 -150Z', '#eef3f8', 5); [-34, 0, 34].forEach(x => elip(g, x, -138, 5, 5, '#8fd0f5', 2)); }
  if (c.tramVang) { co(g, -2, -164, 16, -172, 34, -169, 4.5, '#e9c25a'); elip(g, 38, -168, 7, 7, '#4fc0a0', 3); elip(g, 28, -158, 4.5, 6.5, '#e9c25a', 2.8); }
  if (k === 'bui' && c.the) { duong(g, 'M34 -168L58 -156L50 -140L28 -150Z', '#c9a24a', 4); } // kẹp tóc thư ký
};
mat = function (g, e, m, c, t) {
  if (e === 'lanh' && !c.kinhden) { // lạnh lùng: mí sụp, mày thẳng sắc
    g.save(); g.translate(6, 6);
    for (const p of [{ x: -44, y: -16 }, { x: 44, y: -16 }]) { g.save(); g.beginPath(); g.rect(p.x - 40, p.y - 7, 80, 42); g.clip(); matDep(g, p.x, p.y + 1, 26, 20, 3, 3, c.nu, c.mat); g.restore(); co(g, p.x - 30, p.y - 4, p.x, p.y - 13, p.x + 30, p.y - 4, 10); }
    co(g, -78, -54, -48, -58, -16, -44, 13); co(g, 78, -54, 48, -58, 16, -44, 13);
    co(g, 2, 0, 13, 22, 1, 28, 5.5, 'rgba(90,55,40,.8)'); if (m < .12) co(g, -17, 63, 1, 59, 24, 63, 8);
    g.restore(); if (m >= .12) _mieng(g, m);
  } else if (e === 'khoc' || e === 'yeu') {
    g.save(); g.translate(6, 6); const y = e === 'yeu';
    for (const x of [-44, 44]) { matDep(g, x, -18, 27, 30, 2, 3, 1, c.mat);
      if (!y) { const tg = g.createLinearGradient(0, 8, 0, 102); tg.addColorStop(0, 'rgba(150,205,245,.92)'); tg.addColorStop(1, 'rgba(110,180,235,.75)');
        duong(g, `M${x - 13} 10C${x - 17} 46 ${x - 13} 82 ${x - 11} 100Q${x} 108 ${x + 9} 100C${x + 11} 78 ${x + 13} 42 ${x + 11} 10Q${x} 18 ${x - 13} 10Z`, tg, 3.5);
        co(g, x - 6, 22, x - 8, 56, x - 6, 92, 4.5, 'rgba(255,255,255,.75)'); elip(g, x + 16, 16, 4, 7, 'rgba(150,205,245,.9)'); } }
    if (y) { co(g, -74, -60, -46, -74, -18, -62, 8); co(g, 18, -62, 46, -74, 72, -60, 8); }
    else { co(g, -76, -44, -47, -70, -18, -72, 10); co(g, 18, -72, 47, -70, 74, -44, 10); }
    co(g, 2, 2, 13, 22, 1, 28, 5.5, 'rgba(90,55,40,.8)');
    if (m < .12) y ? co(g, -15, 54, 1, 72, 22, 54, 7.5) : co(g, -18, 68, 1, 50, 26, 68, 8.5);
    g.globalAlpha = .42; elip(g, -68, 28, 19, 11, '#f08a7c'); elip(g, 68, 28, 19, 11, '#f08a7c'); g.globalAlpha = 1;
    g.restore(); if (m >= .12) _mieng(g, m);
  } else _mat(g, e, m, c, t);
  if (c.son && m < .12 && ['lanh', 'n', 'vua', 'thuong', 'gian'].includes(e)) { const v = e === 'vua' ? 5 : 0;
    duong(g, `M${-12} ${66 - v}C${-6} ${57 - v} ${0} ${60 - v} ${6} ${64 - v}C${12} ${60 - v} ${18} ${57 - v} ${24} ${65 - v * 2}C${18} ${76 - v} ${-6} ${76 - v} ${-12} ${66 - v}Z`, grad(g, -12, 56, 24, 76, c.son, .18, .22), 3);
    co(g, -4, 70 - v, 6, 73 - v, 16, 69 - v, 3.5, 'rgba(255,255,255,.4)'); }
  if (c.khau) { duong(g, 'M-102 22Q6 4 114 20L94 84Q6 126 -74 92Z', grad(g, -102, 4, 114, 126, '#2a2a32', .12, .3), 7); co(g, -58, 44, 6, 32, 84, 42, 5, '#4a4a55'); }
  if (c.ria) duong(g, 'M-36 48C-16 34 -4 38 6 44C16 38 30 34 48 48C32 54 18 52 6 50C-8 54 -22 54 -36 48Z', c.ria, 4);
  if (c.seo) { co(g, 68, -60, 60, -28, 78, 28, 8, '#c2604f'); co(g, 58, -10, 68, -14, 80, -16, 4.5, '#c2604f'); }
};
function _mieng(g, m) { g.save(); g.translate(6, 6); const b = 5 + 26 * m, a = 23 + 6 * (1 - m); g.beginPath(); g.ellipse(0, 62, a, b, 0, 0, TAU); g.fillStyle = '#5d1420'; g.fill(); g.save(); g.clip(); elip(g, 1, 62 + b * .95, a * .72, b * .58, '#e0616b'); g.fillStyle = '#fff'; g.fillRect(-a, 62 - b, a * 2, Math.min(8, b * .42)); g.restore(); g.beginPath(); g.ellipse(0, 62, a, b, 0, 0, TAU); g.lineWidth = 5.5; g.strokeStyle = DEN; g.stroke(); g.restore(); }
function aoThem(g, c, bung) { // chạy khi đã cắt theo thân
  const V = c.vien || '#fff', cx = 6;
  if (c.do === 'vestmo') { duong(g, 'M-28 -224L6 -108L42 -224Z', grad(g, -28, -224, 42, -108, c.so, .12, .25), 5); duong(g, 'M-12 -224L6 -178L26 -224Z', c.da, 4);
    duong(g, 'M-28 -224L6 -108L-8 -100L-36 -196Z', pha(c.ao, '#cbbfa8', .3), 4); duong(g, 'M42 -224L6 -108L20 -100L50 -196Z', pha(c.ao, '#cbbfa8', .3), 4);
    duong(g, 'M6 -110L6 -72', 0, 4.5); elip(g, 17, -96, 4, 4, '#c9a24a', 2.5); duong(g, 'M-52 -92L52 -92', 0, 5, 'rgba(0,0,0,.18)'); }
  if (c.do === 'vestno') { duong(g, 'M-24 -224L6 -120L36 -224Z', '#fff', 5); duong(g, 'M6 -196L-16 -208L-16 -184ZM6 -196L28 -208L28 -184Z', '#17171c', 4); duong(g, 'M6 -120L6 -70', 0, 5); [-108, -92].forEach(y => elip(g, 16, y, 4, 4, '#e9c25a')); }
  if (c.do === 'tapde') { duong(g, 'M-16 -222L6 -198L28 -222', 0, 5); duong(g, 'M-34 -178L46 -178L56 -60L-46 -60Z', c.td, 6); duong(g, 'M-34 -178L-26 -222M46 -178L36 -222', 0, 7); duong(g, 'M-14 -132h40v30h-40z', 0, 4); }
  if (c.do === 'hoodie') { duong(g, 'M-50 -222Q6 -176 58 -222L50 -204Q6 -158 -42 -204Z', c.ao, 5); duong(g, 'M-6 -186L-8 -150', 0, 5, '#fff'); duong(g, 'M20 -186L22 -150', 0, 5, '#fff'); duong(g, 'M-30 -118L40 -118L52 -84L-42 -84Z', 0, 5); if (c.balo) { duong(g, 'M-46 -224L-52 -110', 0, 17); duong(g, 'M-46 -224L-52 -110', 0, 9, c.balo); duong(g, 'M54 -224L58 -110', 0, 17); duong(g, 'M54 -224L58 -110', 0, 9, c.balo); } }
  if (c.do === 'tau') { duong(g, 'M6 -222L6 -70', 0, 5); [-190, -160, -130, -100].forEach(y => duong(g, `M-10 ${y}h32`, 0, 6, '#e8b42e')); g.globalAlpha = .35; [[-34, -150], [44, -120], [-30, -100]].forEach(([x, y]) => { elip(g, x, y, 15, 15, '#e8b42e'); elip(g, x, y, 8, 8, c.ao); }); g.globalAlpha = 1; }
  if (c.do === 'blouse') { duong(g, 'M-20 -222L6 -150L32 -222Z', '#8fc4d8', 5); duong(g, 'M6 -150L6 -70', 0, 5); duong(g, 'M24 -130h28v26h-28z', 0, 4); duong(g, 'M-22 -214C-30 -150 -6 -140 -4 -124', 0, 6, '#33414f'); elip(g, -4, -118, 9, 9, '#aeb8c2', 4); }
  if (c.do === 'dam') {
    if (c.tay0) { duong(g, 'M-72 -232L-72 -176Q-32 -198 6 -170Q44 -198 78 -176L78 -232Z', grad(g, -72, -232, 78, -170, c.da, .16, .2), 6);
      co(g, -70, -178, -32, -198, 6, -172, 5, pha(c.ao, '#ffffff', .35)); co(g, 78, -178, 44, -198, 6, -172, 5, pha(c.ao, '#ffffff', .35));
      [-40, -16, 28, 52].forEach(x => elip(g, x, -186 + Math.abs(x - 6) * .18, 3.2, 3.2, 'rgba(255,240,200,.9)')); }
    else { duong(g, 'M-26 -226Q6 -176 38 -226Z', grad(g, -26, -226, 38, -176, c.da, .16, .2), 5); co(g, -24, -222, 6, -182, 36, -222, 4.5, pha(c.ao, '#ffffff', .3)); }
    co(g, -34, -168, -30, -132, -26, -108, 4, 'rgba(0,0,0,.2)'); co(g, 46, -168, 42, -132, 38, -108, 4, 'rgba(0,0,0,.2)'); co(g, -6, -164, -4, -130, -2, -108, 3.5, 'rgba(255,255,255,.28)');
    duong(g, 'M-64 -112Q6 -98 74 -112L74 -96Q6 -84 -64 -96Z', pha(c.ao, '#000000', .18)); co(g, -60, -104, 6, -92, 70, -104, 4, 'rgba(255,255,255,.3)');
    if (c.no) { duong(g, 'M6 -164L-12 -175L-12 -153ZM6 -164L24 -175L24 -153Z', grad(g, -12, -175, 24, -153, c.no, .1, .18), 4); elip(g, 6, -164, 5, 5, '#fff', 3); } }
  if (c.do === 'long') { duong(g, 'M-26 -226L6 -158L38 -226Z', grad(g, -26, -226, 38, -158, c.da, .14, .2), 5);
    duong(g, 'M-26 -226L6 -158L38 -226', 0, 15, '#8a6a1f'); duong(g, 'M-26 -226L6 -158L38 -226', 0, 9, '#e9c25a');
    duong(g, 'M6 -156L6 -98', 0, 4); [-140, -122].forEach(y => elip(g, 15, y, 3.6, 3.6, '#e9c25a', 2.5));
    elip(g, -36, -168, 8, 10, '#4fc0a0', 4); elip(g, -38.5, -171.5, 2.8, 3.6, 'rgba(255,255,255,.75)');
    g.globalAlpha = .15; [[-38, -128], [44, -116], [-30, -96]].forEach(([x, y]) => { elip(g, x, y, 13, 13, '#e9c25a'); elip(g, x, y, 7, 7, c.ao); }); g.globalAlpha = 1;
    duong(g, 'M-66 -98Q6 -86 74 -98', 0, 10, '#8a6a1f'); duong(g, 'M-66 -98Q6 -86 74 -98', 0, 5, '#e9c25a'); }
  if (c.do === 'linh') { duong(g, 'M-20 -222L6 -186L32 -222', 0, 6); duong(g, 'M6 -186L6 -70', 0, 5); [[-32, -164], [42, -164]].forEach(([x, y]) => duong(g, `M${x - 15} ${y}h30v26h-30z`, 0, 5)); ['#d3222f', '#ffcf33', '#5fa8d8'].forEach((m, i) => { g.fillStyle = m; g.fillRect(29 + i * 9, -182, 8, 10); }); duong(g, 'M-80 -100h170v18h-170z', '#17130f'); duong(g, 'M-6 -102h26v22h-26z', '#e8b42e', 4); }
  if (c.do === 'dai') { duong(g, 'M6 -222L6 -70', 0, 5, '#4a4a55'); duong(g, 'M-60 -212L58 -100', 0, 13, '#4a3a30'); duong(g, 'M-80 -100h170v16h-170z', '#4a3a30', 4); }
  if (c.do === 'somivay') { duong(g, 'M-20 -226L6 -182L32 -226Z', c.da, 5);
    duong(g, 'M-24 -228L6 -196L-6 -182L-34 -214Z', pha(c.ao, '#cbbfa8', .35), 4); duong(g, 'M36 -228L6 -196L18 -182L46 -214Z', pha(c.ao, '#cbbfa8', .35), 4);
    duong(g, 'M6 -180L6 -96', 0, 4); [-166, -146, -126].forEach(y => elip(g, 6, y, 3.4, 3.4, '#8a7a63', 2));
    co(g, -36, -160, -32, -128, -28, -102, 3.5, 'rgba(0,0,0,.14)'); co(g, 48, -160, 44, -128, 40, -102, 3.5, 'rgba(0,0,0,.14)');
    duong(g, 'M-58 -100L66 -100L66 -86L-58 -86Z', '#23232e'); duong(g, 'M-2 -100h18v14h-18z', 0, 3.5, '#c9a24a');
    if (c.the) { duong(g, 'M-16 -218L6 -160L28 -218', 0, 6, '#7a1622'); duong(g, 'M-6 -162h26v36h-26z', '#fdfbf6', 4); elip(g, 7, -150, 6, 6, '#8fa3b8', 2.5); duong(g, 'M-1 -138h16M-1 -132h11', 0, 3, '#5d6878'); } }
  if (c.do === 'bao') { duong(g, 'M-30 -230L10 -120L44 -230Z', '#fffdf6', 5); duong(g, 'M-36 -226L18 -104', 0, 20); duong(g, 'M-36 -226L18 -104', 0, 12, V); duong(g, 'M48 -226L4 -122', 0, 20); duong(g, 'M48 -226L4 -122', 0, 12, V); duong(g, 'M-90 -112h190v30h-190z', V, 5); elip(g, 6, -97, 10, 10, '#4fc0a0', 4); if (c.theu) [-46, 56].forEach(x => { elip(g, x, -150, 15, 15, c.theu, 3); elip(g, x, -150, 8, 8, c.ao, 2); }); }
  if (c.do === 'giap') { for (let y = -196; y < -80; y += 22) for (let x = -72 + ((y / 22) % 2 ? 11 : 0); x < 84; x += 22) duong(g, `M${x} ${y}h20v12q-10 12 -20 0z`, '#a5b0bd', 3); elip(g, 6, -158, 24, 24, '#e8b42e', 6); elip(g, 6, -158, 11, 11, '#a8201e', 4); duong(g, 'M-90 -104h190v22h-190z', '#6b2a1f', 5); }
  if (c.ngoc) { for (let i = 0; i < 9; i++) { const nx = -30 + i * 9, ny = -206 + Math.sin(i / 8 * Math.PI) * 25; elip(g, nx, ny, 6, 6, grad(g, nx - 6, ny - 6, nx + 6, ny + 6, '#fdf6ec', .1, .22), 2.8); elip(g, nx - 2, ny - 2, 1.8, 1.8, '#fff'); }
    elip(g, 6, -176, 7, 9, '#bfe0f5', 3.5); elip(g, 3.5, -180, 2.2, 3, '#fff'); }
}
// bản mở rộng của nguoi(): cùng cách gọi, thêm váy, áo choàng, đạo cụ, cỡ người
nguoi = function (g, ten, p) {
  const c = AI[ten]; _ng(g, ten, { ...p, s: (p.s || 1) * (c.be || c.to || 1) });
};
