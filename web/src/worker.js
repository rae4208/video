// Xưởng video của Rae.
// Trang web chỉ nhận kịch bản và chuyển lệnh; video được dựng trên GitHub Actions và lưu ở mục Releases.
import PAGE from './page.html';
import KC_PAGE from './ke_chuyen.html';
import PH_PAGE from './phim_hay.html';
import KT_PAGE from './kich_tinh.html';
import AM_PAGE from './anime.html';
import SUA_CANH from './sua_canh.html';
import KHO_NV_PAGE from './kho_nhan_vat.html';
import GHEP_NV_PAGE from './ghep_nhan_vat.html';
import KHO_GIONG_PAGE from './kho_giong.html';
import KHO_ANH_PAGE from './kho_anh_nen.html';
import LICH_SU_PAGE from './lich_su.html'; // kho ảnh nền Openverse/Pexels // kho nhân vật của Rae     // bảng sửa từng cảnh
import CHUNG from './chung.html';           // thanh chuyển phần mềm, lưu vào Ảnh, xem phim trong trang: dùng chung cho mọi trang

const WF = 'render.yml';
const KC_WF = 'ke-chuyen.yml';        // phim người que
const PH_WF = 'phim-hay.yml';         // phim hoạt hình 2D, máy dựng ở kho kenhgt247/Phim-hay
const AM_WF = 'anime.yml';            // phim anime vẽ bằng code, máy dựng ở anime/
const THREE_WF = 'three.yml';         // phim 3D Three.js, máy dựng ở three/ (cùng định dạng kịch bản, cùng release am-)
const MAY_WF = { three: THREE_WF, motion: 'motion.yml', que3d: 'que3d.yml', tranh: 'tranh.yml', toonkit: 'toonkit.yml' }; // máy vẽ thêm: chữ động, người que 3D
const KT_WF = 'kich-tinh.yml';        // phim kịch tính (tổng tài, thần y, xuyên không), máy dựng ở tong_tai/
const enc = new TextEncoder();

async function sha256(s) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });
}
const err = (msg, status = 400) => json({ error: msg }, status);
function cookieVal(req, name) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : null;
}
async function authed(req, env) {
  return !!env.APP_PASSWORD && cookieVal(req, 'hdvt') === await sha256(env.APP_PASSWORD + '|hdvetay');
}

function phuDeChon(d){if(!d||typeof d!=='object')return null;const mau=/^#[0-9a-fA-F]{6}$/.test(d.mau||'')?d.mau:'';const co=[0.8,1,1.25].includes(+d.co)?+d.co:1;const vt=d.vt==='giua'?'giua':'duoi';return{mau,co,vt}}
function gh(env, path, opt = {}) {
  return fetch(`https://api.github.com/repos/${env.REPO}${path}`, {
    ...opt,
    headers: {
      authorization: `Bearer ${env.GH_TOKEN}`, 'user-agent': 'hdvetay', 'x-github-api-version': '2022-11-28',
      accept: 'application/vnd.github+json', ...(opt.headers || {}),
    },
  });
}
async function ghJson(env, path) {
  const r = await gh(env, path);
  return r.ok ? r.json() : null;
}
function b64utf8(s) {
  const bytes = enc.encode(s); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
// AI miễn phí của Cloudflare: thử lần lượt từng mô hình, chỉ nhận câu trả lời đúng dạng
async function goiAI(env, lenh, dung) {
  let loi = '';
  for (const [m, o] of [['@cf/openai/gpt-oss-120b', { input: lenh, reasoning: { effort: 'medium' } }], ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages: [{ role: 'user', content: lenh }], max_tokens: 3000 }]]) {
    try {
      const r = await env.AI.run(m, o);
      const t = String((typeof r === 'string' ? r : typeof r.response === 'string' ? r.response : r.output_text || r.choices?.[0]?.message?.content || (r.output || []).filter(x => x.type === 'message' || !x.type).flatMap(x => x.content || []).map(x => x.text || '').join('\n')) || '').normalize('NFC');
      if (dung(t)) return { t };
      loi = 'AI trả lời sai dạng';
    } catch (e) { loi = String(e && e.message || e).slice(0, 160); }
  }
  return { loi };
}
async function rawFile(env, path) {
  return gh(env, `/contents/${path}`, { headers: { accept: 'application/vnd.github.raw' } });
}

// ---------- Claude viết kịch bản (cần CLAUDE_KEY) ----------
// Claude không nhận yêu cầu từ vài nơi (vd máy chủ Hồng Kông gần Việt Nam) -> gọi qua Durable Object đặt ở Mỹ
export class AiProxy {
  constructor(state, env) { this.env = env; }
  async fetch(req) {
    const { body } = await req.json();
    const r = await fetch((this.env.CLAUDE_BASE_URL || 'https://api.nghimmo.com') + '/v1/messages', {
      method: 'POST', body,
      headers: { 'content-type': 'application/json', 'x-api-key': this.env.CLAUDE_KEY, 'anthropic-version': '2023-06-01' },
    });
    return new Response(await r.text(), { status: r.status, headers: { 'content-type': 'application/json' } });
  }
}
function claudeFetch(env, body) {
  if (env.AIPROXY) {
    const stub = env.AIPROXY.get(env.AIPROXY.idFromName('ai-wnam'), { locationHint: 'wnam' });
    return stub.fetch('https://proxy/', { method: 'POST', body: JSON.stringify({ body: JSON.stringify(body) }) });
  }
  return fetch((env.CLAUDE_BASE_URL || 'https://api.nghimmo.com') + '/v1/messages', {
    method: 'POST', body: JSON.stringify(body),
    headers: { 'content-type': 'application/json', 'x-api-key': env.CLAUDE_KEY, 'anthropic-version': '2023-06-01' },
  });
}
const OFFICIAL = ['roc-taiwan.org', 'studyintaiwan.org', 'edu.tw', 'gov.tw', 'go.kr', 'ac.kr', 'gov.vn', 'mofa.go.kr', 'studyinkorea.go.kr', 'hikorea.go.kr'];
// Gọi Claude một tác vụ. traCuu=true mới bật web_search (tốn thêm tiền + chậm); mặc định tắt.
// Trả {text, script, sources, usage, model}; lỗi ném Error với .status để endpoint báo đúng mã.
async function claudeCall(env, { system, user, maxTokens = 4000, traCuu = false }) {
  if (!env.CLAUDE_KEY) { const e = new Error('Chưa gắn khoá Claude API (secret CLAUDE_KEY trong kho GitHub). Gắn xong bấm chạy lại workflow "Dang trang web" để web nhận khoá.'); e.status = 400; throw e; }
  const model = env.CLAUDE_MODEL || 'nghi/claude-sonnet-5';
  const chinhHang = (env.CLAUDE_BASE_URL || '').includes('anthropic.com');
  if (!chinhHang) traCuu = false; // qua trung gian khong co web_search chinh hang
  const tool = { type: 'web_search_20250305', name: 'web_search', max_uses: 6 };
  let domains = traCuu;
  const blocks = []; let usage = null;
  const call = async (messages, extra = {}) => {
    for (let k = 0; k < 2; k++) {
      const body = { model, max_tokens: maxTokens, system, messages, ...extra };
      if (traCuu && !extra.tool_choice) body.tools = [domains ? { ...tool, allowed_domains: OFFICIAL } : tool];
      const r = await claudeFetch(env, body);
      const d = await r.json().catch(() => ({}));
      if (r.ok) { usage = d.usage || usage; return d; }
      const msg = (d.error && d.error.message) || ('Claude lỗi ' + r.status);
      if (r.status === 400 && domains && /domain/i.test(msg)) { domains = false; continue; }
      const e = new Error(
        /credit|balance|quota|insufficient|token/i.test(msg) || r.status === 402 ? 'Key Claude đã hết token/tiền nạp. Nạp thêm cho key rồi bấm lại.'
        : /web search/i.test(msg) ? 'Cần bật Web search trong Claude Console → Settings, hoặc tắt tra cứu.'
        : r.status === 401 || r.status === 403 ? 'Key Claude sai, hết hạn hoặc bị thu hồi (kiểm tra secret CLAUDE_KEY).'
        : r.status === 429 ? 'Claude đang giới hạn tốc độ, chờ một phút rồi bấm lại.'
        : 'Claude lỗi ' + r.status + ': ' + msg.slice(0, 200));
      e.status = [401,402,403,429].includes(r.status) ? r.status : 502;
      throw e;
    }
    const e = new Error('Claude từ chối danh sách trang chính thức'); e.status = 502; throw e;
  };
  for (let step = 0; step < 5; step++) {
    const msgs = blocks.length ? [{ role: 'user', content: user }, { role: 'assistant', content: blocks }] : [{ role: 'user', content: user }];
    const d = await call(msgs);
    blocks.push(...(d.content || []));
    if (d.stop_reason !== 'pause_turn') break;
  }
  const textOf = () => blocks.filter(b => b.type === 'text').map(b => b.text).join('');
  if (traCuu && !/```/.test(textOf())) {
    const d = await call([{ role: 'user', content: user }, { role: 'assistant', content: blocks },
      { role: 'user', content: 'Bạn đã tra đủ. Viết NGAY kết quả trong một khối ``` theo đúng định dạng, không tìm thêm.' }], { tool_choice: { type: 'none' } });
    blocks.push(...(d.content || []));
  }
  const text = textOf().trim();
  const m = text.match(/```[a-z]*\n?([\s\S]*?)```/);
  const sources = [];
  for (const b of blocks) if (b.type === 'text') for (const c of (b.citations || [])) if (c.url && !sources.includes(c.url)) sources.push(c.url);
  return { text, script: (m ? m[1] : text).trim(), sources, usage, model };
}
// Định dạng kịch bản từng loại phim, tóm tắt để Claude bám khi trang không gửi kèm câu lệnh đầy đủ.
// Trang Anime/Kịch tính gửi kèm "lenh" (câu lệnh có sẵn danh sách cảnh/vai/cử chỉ thật) nên chính xác hơn.
const DINH_DANG = {
  anime: 'Kịch bản phim Anime, mỗi lệnh một dòng: "TÊN: ..." (dưới 8 chữ); "VAI: Tên = kiểu nhân vật; Tên = kiểu nhân vật"; "CẢNH: tên nơi, buổi (sáng/chiều/đêm) | Tên, Tên"; thoại "Tên (nét mặt, cử chỉ): lời thoại"; hành động "[Tên: cử chỉ, nét mặt]"; "KỂ: lời dẫn"; "VÀO: Tên" / "RA: Tên"; cuối "KẾT: câu chốt | dòng nhỏ". Nét mặt chỉ dùng: bình thường, cười, mừng rỡ, buồn, khóc, giận, ngạc nhiên, lạnh, vênh.',
  'kich-tinh': 'Kịch bản phim Kịch tính, mỗi lệnh một dòng: "TÊN: ..."; "VAI: Tên = kiểu nhân vật; ..."; "CẢNH: tên bối cảnh"; "CÓ: Tên" cho người có mặt chưa nói; thoại "Tên (nét mặt, cử chỉ): lời thoại"; "KỂ (Tên): lời nghĩ trong đầu"; cuối dừng ở chỗ gay cấn nhất. Nhịp 3-7-21: 3 giây đầu có biến cố, 7 giây hiểu ai với ai, 21 giây có cú lật; không mở bằng giới thiệu, không giảng đạo lý.',
  've-tay': 'Kịch bản Vẽ tay: "TIÊU ĐỀ: ...", "NGUỒN: ..." nếu có; mỗi Ô cách nhau một dòng trống, dòng đầu Ô là "chữ to | chữ nhỏ" (chữ to tối đa khoảng 18 ký tự, có thể kèm @ten_hinh), các dòng sau là lời đọc; đánh số ý bằng "1. " "2. "; Ô cuối thêm @logo; phần KIỂM TRA ở cuối liệt kê nguồn, không đưa vào video.',
  'phim-hay': 'Kịch bản Phim hay: "TÊN: ..."; "CẢNH: tên bối cảnh có sẵn"; thoại "Tên vai (biểu cảm, chuyển động): lời thoại" chỉ dùng vai/bối cảnh/biểu cảm/chuyển động trong danh sách gửi kèm; "KỂ: lời kể" dùng ít; mỗi dòng một câu ngắn dưới 22 chữ.',
  'ke-chuyen': 'Kịch bản Kể chuyện một người kể xưng "tôi": "TÊN: ..."; "KIỂU: một người kể"; "VAI: Tên = kiểu nhân vật; ..."; "NGƯỜI KỂ: Tôi"; "CẢNH: tên nơi, buổi | Tên"; "KỂ: câu kể | Tên (nét mặt, cử chỉ)" tối đa 3 người; cuối "KẾT: câu chốt | dòng nhỏ".',
};
const TAC_VU = {
  'viet-kich-ban': { maxTokens: 12000 },
  'hook': { maxTokens: 2500 },
  'sua-kich-ban': { maxTokens: 12000 },
  'y-tuong': { maxTokens: 3000 },
  'lenh': { maxTokens: 12000 },
  'bai-dang': { maxTokens: 2500 },
};

async function claudeTask(env, d) {
  const task = String(d.task || 'viet-kich-ban');
  const loai = DINH_DANG[d.loai] ? d.loai : 'anime';
  if (!TAC_VU[task]) { const e = new Error('Tác vụ Claude không hợp lệ: ' + task); e.status = 400; throw e; }
  const chuDe = String(d.chuDe || d.theLoai || '').slice(0, 2000), ghiChu = String(d.ghiChu || '').slice(0, 2000);
  const kichBan = String(d.kichBan || ''), lenh = String(d.lenh || '');
  if (kichBan.length > 45000 || lenh.length > 60000) { const e = new Error('Nội dung gửi cho Claude quá dài.'); e.status = 400; throw e; }
  // Chỉ tra cứu khi được yêu cầu rõ, hoặc chủ đề cần số liệu thật (luật/quy định/tin tức). Còn lại tắt cho rẻ và nhanh.
  const traCuu = d.traCuu === true || (d.traCuu !== false && /tin tức|luật|quy định|số liệu thật|giá hiện tại/i.test(chuDe + ' ' + ghiChu));
  const chung = 'Bạn là biên kịch phim ngắn dọc (TikTok/Facebook/YouTube Shorts) cho xưởng video của Rae. Viết tiếng Việt tự nhiên, giọng miền Bắc, câu ngắn. '
    + (chuDe ? 'CHỦ ĐỀ / THỂ LOẠI BẮT BUỘC: ' + chuDe + '. Theo đúng chủ đề này, thắng mọi preset/gợi ý khác trong câu lệnh kèm theo; không tự đổi sang chủ đề nào khác. ' : 'Chủ đề tự do theo nội dung được gửi. ')
    + 'Định dạng bắt buộc của loại phim này: ' + DINH_DANG[loai] + ' '
    + 'Chỉ dùng cảnh, kiểu nhân vật, nét mặt, cử chỉ có trong câu lệnh/danh sách được gửi kèm; không bịa tên mới. '
    + 'Trả kết quả trong MỘT khối ``` duy nhất, không giải thích ngoài khối.';
  let system = chung, user = '';
  if (task === 'viet-kich-ban' && d.system && d.user) { // trang Vẽ tay gửi sẵn system/user riêng
    system = String(d.system).slice(0, 20000); user = String(d.user).slice(0, 20000);
    system += '\n\nKhông ghi @tên_hình cho Ô nội dung: ảnh tạo riêng theo nội dung sau. Trả kịch bản (kể cả phần KIỂM TRA) trong MỘT khối ``` duy nhất.';
  } else if (task === 'viet-kich-ban') {
    user = (lenh || `Viết kịch bản phim ${loai}${d.doDai ? ', độ dài khoảng ' + String(d.doDai).slice(0, 30) : ''}.`)
      + (chuDe ? `\n\nCHỦ ĐỀ: ${chuDe}` : '') + (ghiChu ? `\nGHI CHÚ: ${ghiChu}` : '');
    if (loai === 've-tay') system += '\nKhông ghi @tên_hình cho Ô nội dung: ảnh tạo riêng theo nội dung sau.';
  } else if (task === 'hook') {
    if (kichBan.trim().length < 20) { const e = new Error('Chưa có kịch bản để sửa hook.'); e.status = 400; throw e; }
    system += ' Nhiệm vụ: viết lại 3 giây đầu cho hút người xem.';
    user = 'Viết lại phần mở đầu (2-3 câu đầu) của kịch bản dưới đây cho thật hút: giây đầu đã có biến cố/mâu thuẫn đang xảy ra, không chào hỏi, không giới thiệu, gây tò mò phải xem tiếp. Giữ nguyên định dạng các dòng lệnh, giữ nguyên phần còn lại của kịch bản, trả về TOÀN BỘ kịch bản đã sửa trong một khối ```.\n\nKỊCH BẢN:\n' + kichBan;
  } else if (task === 'sua-kich-ban') {
    if (kichBan.trim().length < 20) { const e = new Error('Chưa có kịch bản để sửa.'); e.status = 400; throw e; }
    system += ' Nhiệm vụ: sửa kịch bản thô/lỗi thành đúng định dạng.';
    user = (lenh ? lenh + '\n\n' : '') + 'Sửa kịch bản dưới đây thành đúng định dạng của loại phim này: bổ sung dòng lệnh còn thiếu, đổi nét mặt/cử chỉ/cảnh không có trong danh sách thành cái gần nhất có sẵn, giữ nguyên cốt truyện và lời thoại hay, cắt câu thừa. Trả về TOÀN BỘ kịch bản đã sửa trong một khối ```, không giải thích.\n\nKỊCH BẢN GỐC:\n' + kichBan + (ghiChu ? '\n\nGHI CHÚ: ' + ghiChu : '');
  } else if (task === 'lenh' || task === 'bai-dang') {
    if (!lenh.trim() && !kichBan.trim()) { const e = new Error('Chưa có nội dung gửi Claude.'); e.status = 400; throw e; }
    system += task === 'bai-dang' ? ' Nhiệm vụ: viết bài đăng cho phim.' : ' Nhiệm vụ: làm đúng câu lệnh được gửi, trả kết quả trong một khối ```.';
    user = lenh + (kichBan ? '\n\nKỊCH BẢN:\n' + kichBan : '') + (ghiChu ? '\n\nGHI CHÚ: ' + ghiChu : '');
  } else { // y-tuong
    system += ' Nhiệm vụ: gợi ý ý tưởng phim.';
    user = (lenh || `Gợi ý 5 ý tưởng phim ${loai} khác hẳn nhau${chuDe ? ' theo chủ đề: ' + chuDe : ''}.`)
      + '\n\nTrả về đúng 5 ý tưởng, mỗi ý 3 dòng: tên phim; chuyện gì xảy ra (câu mồi 3 giây đầu); câu chốt bỏ lửng. Chưa viết kịch bản. Đặt trong một khối ```.';
  }
  const r = await claudeCall(env, { system, user, maxTokens: TAC_VU[task].maxTokens, traCuu });
  return { ok: true, task, loai, ...r };
}

// ---------- danh sách video: chỉ hiện video làm trong 2 ngày gần đây, video cũ tự ẩn (không xoá). Thêm ?het=1 để xem hết. ----------
// Dùng published_at (lúc dựng xong). created_at của GitHub là ngày của bản mã nguồn, không phải ngày làm video.
const GIU_NGAY = 2;
const sachTieuDe = t => String(t || '').trim();
async function dsPhim(env, url, dau, mon) {
  const het = url.searchParams.get('het') === '1', han = Date.now() - GIU_NGAY * 864e5, items = []; let an = 0;
  for (let trang = 1; trang <= (het ? 5 : 1); trang++) {
    const rels = await ghJson(env, `/releases?per_page=100&page=${trang}`) || [];
    for (const r of rels) {
      if (!r.tag_name.startsWith(dau)) continue;
      let info = {}; try { info = JSON.parse(r.body || '{}'); } catch (e) { /* bỏ qua */ }
      if (!info.ok) continue;
      const at = r.published_at || r.created_at;
      if (!het && Date.parse(at) < han) { an++; continue; }
      items.push({ id: r.tag_name.slice(dau.length), title: sachTieuDe(info.title), seconds: info.seconds, at, script: info.script || '', ...mon(info) });
    }
    if (rels.length < 100) break;
  }
  items.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return { items, an };
}

// ---------- chép lời video (TikTok / Facebook / YouTube) qua Supadata (cần SUPADATA_KEY) ----------
// Video dài: Supadata trả mã việc, trang web tự hỏi lại vài giây một lần nên không bị giới hạn thời gian chờ của máy chủ.
const supadata = (env, path) => fetch('https://api.supadata.ai/v1/transcript' + path, { headers: { 'x-api-key': env.SUPADATA_KEY } });
function loiSupadata(ma, d) {
  if (ma === 404) return 'Không tìm thấy video (riêng tư hoặc đã xoá).';
  if (ma === 403) return 'Video bị giới hạn, cần đăng nhập mới xem được.';
  if (ma === 206) return 'Video này không có lời nói để lấy.';
  if (ma === 401) return 'Khoá Supadata sai.';
  if (ma === 402 || ma === 429) return 'Hết lượt lấy lời miễn phí tháng này, hoặc bấm quá nhanh (Supadata).';
  const m = d && (d.message || d.details || (d.error && d.error.message) || d.error);
  return 'Không lấy được lời video này' + (m ? ': ' + (typeof m === 'string' ? m : JSON.stringify(m)).slice(0, 200) : ' (lỗi ' + ma + ').');
}
function gonLoi(c) {
  const text = (Array.isArray(c) ? c.map(x => x.text).join(' ') : String(c || '')).replace(/\s+/g, ' ').trim();
  if (text.length < 20) throw new Error('Video này gần như không có lời nói.');
  return { text: text.slice(0, 60000) };
}
async function getTranscript(env, link) {
  const r = await supadata(env, '?text=true&mode=auto&lang=vi&url=' + encodeURIComponent(link));
  const d = await r.json().catch(() => ({}));
  if (r.status === 202 && d.jobId) return { job: String(d.jobId) };
  if (!r.ok || r.status === 206) throw new Error(loiSupadata(r.status, d));
  return gonLoi(d.content);
}
async function hoiTranscript(env, job) {
  const r = await supadata(env, '/' + encodeURIComponent(job));
  const d = await r.json().catch(() => ({}));
  if (r.status === 429 || r.status >= 500) return { job };          // bận tạm thời: lát hỏi lại
  if (!r.ok) throw new Error(loiSupadata(r.status, d));
  if (d.status === 'failed') throw new Error(loiSupadata(500, d));
  if (d.status && d.status !== 'completed') return { job };
  return gonLoi(d.content);
}

// ---------- dữ liệu cho trang: danh sách hình + từ khoá + từ điển phát âm ----------
let KHO_MEMO = null;
async function khoData(env) {
  if (KHO_MEMO && Date.now() - KHO_MEMO.t < 300000) return KHO_MEMO.d;
  const [list, kw] = await Promise.all([ghJson(env, '/contents/engine/assets/kho'), rawFile(env, 'engine/assets/kho/_tu_khoa.json')]);
  const names = (list || []).map(f => f.name).filter(n => n.endsWith('.png')).map(n => n.slice(0, -4));
  const dirs = (await ghJson(env, '/contents/engine/assets/anh_rieng') || []).filter(f => f.type === 'dir').map(f => f.name);
  const rieng = {};
  await Promise.all(dirs.map(async id => {
    const files = await ghJson(env, `/contents/engine/assets/anh_rieng/${id}`) || [];
    rieng[id] = files.map(f => f.name).filter(n => /\.(jpe?g|png|webp)$/i.test(n));
  }));
  const meta = kw.ok ? await kw.json() : {};
  const d = { names, meta, rieng };
  KHO_MEMO = { t: Date.now(), d };
  return d;
}
async function phatAm(env) {
  const r = await gh(env, '/contents/engine/phat_am.json');
  if (!r.ok) return { map: {}, sha: null };
  const j = await r.json();
  const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
  return { map: JSON.parse(txt), sha: j.sha };
}


// ---------- PHIM HAY (phim hoạt hình 2D) ----------
// Máy dựng, ảnh nhân vật có sẵn và bối cảnh nằm ở kho công khai kenhgt247/Phim-hay (thư mục phim3).
// Nhân vật anh tự thêm trên trang web lưu ở phim_hay/nhan_vat trong kho này.
const PH_POSES = ['bình thường', 'vẫy tay', 'chỉ tay', 'tức giận', 'lo lắng', 'ngạc nhiên', 'cười', 'điện thoại', 'suy nghĩ'];
const PH_MOTIONS = ['nhẹ nhàng', 'gật đầu', 'lắc đầu', 'nghiêng đầu', 'giật mình', 'nhún vai', 'cúi đầu', 'nhấn mạnh'];
const PH_SCENES = ['Sân bay B7', 'Sân nhà', 'Phòng khách', 'Bếp nhà', 'Phòng ngủ', 'Băng chuyền hành lý', 'Máy bay', 'Đại học', 'Lớp học',
  'Thư viện', 'Phòng ngủ', 'Văn phòng', 'Căng tin', 'Chợ đêm', 'Nhà hàng', 'Bếp nhà hàng', 'Cửa hàng tiện lợi', 'Tàu điện',
  'Đường phố', 'Bệnh viện', 'Ngân hàng', 'Công viên', 'Đón taxi', 'Lễ tốt nghiệp', 'Chợ Tết'];
const PH_BRAND = 'Rae';
const PH_USER = 'phim_hay/nhan_vat';
function phRaw(env, path) {
  return fetch(`https://raw.githubusercontent.com/kenhgt247/Phim-hay/${env.PH_REF || 'main'}/phim3/${path}`, { cf: { cacheTtl: 300 } });
}
function phSlug(name) {
  return String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'nhan_vat';
}
async function phUserList(env) {
  const r = await gh(env, `/contents/${PH_USER}/nhan_vat.json`);
  if (!r.ok) return { list: [], sha: null };
  const j = await r.json();
  try {
    const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
    const list = JSON.parse(txt);
    return { list: Array.isArray(list) ? list : [], sha: j.sha };
  } catch (e) { return { list: [], sha: j.sha }; }
}
// Cùng thứ tự với kho.py: nhân vật có sẵn trước, rồi nhân vật tự thêm, bỏ tên trùng.
async function phCatalog(env) {
  const [r, user] = await Promise.all([phRaw(env, 'nhan_vat.json'), phUserList(env)]);
  if (!r.ok) throw new Error('Không đọc được nhan_vat.json từ kho Phim-hay (' + r.status + '). Hãy gộp yêu cầu Phim Hay 4.1 vào nhánh chính.');
  const base = await r.json();
  const voices = base.giong.map(g => g.vieneu), seen = new Set(), items = [];
  const vIndex = g => typeof g === 'string' ? Math.max(0, voices.findIndex(v => v.toLowerCase() === g.toLowerCase())) : Math.min(Math.max(+g || 0, 0), voices.length - 1);
  for (const nv of base.nhan_vat) items.push({ ...nv, tu_them: false });
  for (const nv of user.list) if (nv && nv.ten && nv.anh && Array.isArray(nv.mieng) && nv.mieng.length === 9) items.push({ ...nv, tu_them: true });
  const list = items.filter(nv => !seen.has(nv.ten) && seen.add(nv.ten)).map(nv => ({ ...nv, giong: vIndex(nv.giong) }));
  return { base, user, list, voices };
}
async function phSaveUser(env, list, sha, message) {
  const r = await gh(env, `/contents/${PH_USER}/nhan_vat.json`, { method: 'PUT', body: JSON.stringify({ message, content: b64utf8(JSON.stringify(list, null, 1)), sha: sha || undefined }) });
  if (!r.ok) throw new Error('Không lưu được danh sách nhân vật: ' + r.status);
}

// ---------- KHO NHÂN VẬT của Rae: ảnh + index.json trong kho-nhan-vat/ của repo ----------
const KHO_NV = 'kho-nhan-vat';
// Config nhân vật ghép ở trang /ghep-nhan-vat: {he:'kich-tinh'|'nguoi-que', vai_goc, e, nu, giay, cfg:{...}}.
// cfg là bảng phẳng tóc/mặt/đồ/phụ kiện/đồ cầm/màu của máy vẽ tương ứng; lọc chặt trước khi lưu/gửi dựng.
function ghepSach(d) {
  if (!d || typeof d !== 'object' || !['kich-tinh', 'nguoi-que'].includes(d.he)) return null;
  const cfg = {};
  if (d.cfg && typeof d.cfg === 'object' && !Array.isArray(d.cfg)) {
    for (const [k, v] of Object.entries(d.cfg).slice(0, 48)) {
      if (!/^[A-Za-z][A-Za-z0-9_]{0,20}$/.test(k)) continue;
      if (typeof v === 'string' && /^[a-zA-Z0-9_#.-]{0,40}$/.test(v)) cfg[k] = v;
      else if (typeof v === 'number' && Number.isFinite(v)) cfg[k] = Math.max(-10, Math.min(10, v));
      else if (typeof v === 'boolean') cfg[k] = v ? 1 : 0;
    }
  }
  if (!Object.keys(cfg).length) return null;
  const out = { he: d.he, vai_goc: String(d.vai_goc || '').replace(/[^a-z0-9_]/g, '').slice(0, 40),
    e: String(d.e || '').replace(/[^a-z]/g, '').slice(0, 12), cfg };
  if (d.nu !== undefined) out.nu = d.nu ? 1 : 0;
  if (/^#[0-9a-fA-F]{3,8}$/.test(String(d.giay || ''))) out.giay = String(d.giay);
  return out;
}
async function khoNvList(env) {
  const r = await gh(env, `/contents/${KHO_NV}/index.json`);
  if (!r.ok) return { list: [], sha: null };
  const j = await r.json();
  try {
    const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
    const list = JSON.parse(txt);
    return { list: (Array.isArray(list) ? list : []).map(nv => { const g = ghepSach(nv.ghep);
      return { ...nv, file: nv.file || nv.anh, ...(g ? { ghep: g } : { ghep: undefined }) }; }), sha: j.sha };
  } catch (e) { return { list: [], sha: j.sha }; }
}
async function khoNvSave(env, list, sha, message) {
  const sach = list.map(({ id, ten, vai, ghi_chu, file, ghep }) => { const g = ghepSach(ghep);
    return { id, ten, vai: vai || '', ghi_chu: ghi_chu || '', anh: file, ...(g ? { ghep: g } : {}) }; });
  const r = await gh(env, `/contents/${KHO_NV}/index.json`, { method: 'PUT', body: JSON.stringify({ message, content: b64utf8(JSON.stringify(sach, null, 2) + '\n'), sha: sha || undefined }) });
  if (!r.ok) throw new Error('Không lưu được kho nhân vật: ' + r.status);
}
function khoNvChon(d) { // lựa chọn nhân vật gửi kèm lệnh dựng phim (dàn vai máy + kho của Rae)
  if (!Array.isArray(d)) return [];
  return d.slice(0, 8).map(x => ({
    id: String(x && x.id || '').replace(/[^a-z0-9-]/g, '').slice(0, 60),
    ten: String(x && x.ten || '').slice(0, 60),
    vai: String(x && x.vai || '').slice(0, 60),
    file: String(x && (x.file || x.anh) || '').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 80),
    nguon: x && x.nguon === 'may' ? 'may' : 'cua-minh',
    vai_id: String(x && x.vai_id || '').replace(/[^a-z0-9_]/g, '').slice(0, 40),
    ...(x && ghepSach(x.ghep) ? { ghep: ghepSach(x.ghep) } : {}),
  })).filter(x => x.id && /\.(jpe?g|png|webp)$/i.test(x.file));
}
async function khoMayList(env) { // dàn vai máy Kịch tính, kho-may/index.json
  const r = await gh(env, '/contents/kho-may/index.json');
  if (!r.ok) return [];
  try {
    const j = await r.json();
    const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
    return JSON.parse(txt).nhan_vat || [];
  } catch (e) { return []; }
}

// ---------- KHO ẢNH NỀN: Openverse (không cần key) + Pexels (secret PEXELS_KEY) ----------
// Ảnh đã chọn lưu vào kho-anh-nen/ trong repo như kho nhân vật, máy dựng đọc thẳng từ checkout.
const KHO_ANH = 'kho-anh-nen';
const anhCache = new Map(); // cache nhẹ kết quả tìm kiếm trong isolate
async function khoAnhList(env) {
  const r = await gh(env, `/contents/${KHO_ANH}/index.json`);
  if (!r.ok) return { list: [], sha: null };
  const j = await r.json();
  try {
    const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
    const list = JSON.parse(txt);
    return { list: Array.isArray(list) ? list : [], sha: j.sha };
  } catch (e) { return { list: [], sha: j.sha }; }
}
async function khoAnhSave(env, list, sha, message) {
  const r = await gh(env, `/contents/${KHO_ANH}/index.json`, { method: 'PUT', body: JSON.stringify({ message, content: b64utf8(JSON.stringify(list, null, 2) + '\n'), sha: sha || undefined }) });
  if (!r.ok) throw new Error('Không lưu được kho ảnh nền: ' + r.status);
}
function nenChon(d) { // ảnh nền gửi kèm lệnh dựng phim
  if (!d || typeof d !== 'object') return null;
  const file = String(d.file || '').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 100);
  const url = String(d.url || '').slice(0, 600);
  const out = { id: String(d.id || '').replace(/[^a-z0-9-]/g, '').slice(0, 80), ten: String(d.ten || '').slice(0, 120),
    nguon: d.nguon === 'pexels' ? 'pexels' : 'openverse', giay_phep: String(d.giay_phep || '').slice(0, 60),
    tac_gia: String(d.tac_gia || '').slice(0, 120), trang_nguon: /^https:\/\//.test(String(d.trang_nguon || '')) ? String(d.trang_nguon).slice(0, 400) : '' };
  if (file && /\.(jpe?g|png|webp)$/i.test(file)) out.file = file;
  else if (/^https:\/\//.test(url)) out.url = url;
  else return null;
  return out;
}
async function timAnhNen(env, q, nguon, trang) {
  const key = nguon + '|' + q.toLowerCase() + '|' + trang;
  const cu = anhCache.get(key);
  if (cu && Date.now() - cu.t < 600000) return cu.d;
  let items;
  if (nguon === 'pexels') {
    if (!env.PEXELS_KEY) { const e = new Error('Chưa gắn key Pexels. Tạo key miễn phí ở pexels.com/api rồi thêm secret PEXELS_KEY trong kho GitHub và chạy lại workflow "Dang trang web". Openverse dùng ngay không cần key.'); e.status = 400; throw e; }
    const r = await fetch('https://api.pexels.com/v1/search?' + new URLSearchParams({ query: q, per_page: '24', page: String(trang), orientation: 'portrait' }),
      { headers: { authorization: env.PEXELS_KEY } });
    if (!r.ok) { const e = new Error('Pexels lỗi ' + r.status + (r.status === 401 ? ' (key sai?)' : '')); e.status = 502; throw e; }
    const d = await r.json();
    items = (d.photos || []).map(a => ({ id: 'px' + a.id, ten: a.alt || q, anh: a.src.large2x || a.src.large, nho: a.src.medium,
      nguon: 'pexels', giay_phep: 'Pexels License', tac_gia: a.photographer || '', trang_nguon: a.url,
      rong: a.width, cao: a.height }));
  } else {
    const u = 'https://api.openverse.org/v1/images/?' + new URLSearchParams({ q, license_type: 'commercial,modification',
      page_size: '24', page: String(trang), filter_dead: 'false',
      fields: 'id,title,url,thumbnail,license,license_version,creator,foreign_landing_url,width,height,source' });
    const r = await fetch(u, { headers: { 'user-agent': 'rae-video (xuong video ca nhan)' } });
    if (r.status === 429) { const e = new Error('Openverse đang giới hạn lượt tìm ẩn danh, chờ khoảng một phút rồi tìm lại. Ảnh đã lưu trong kho vẫn dùng bình thường.'); e.status = 429; throw e; }
    if (!r.ok) { const e = new Error('Openverse lỗi ' + r.status); e.status = 502; throw e; }
    const d = await r.json();
    items = (d.results || []).filter(a => a.url).map(a => ({ id: 'ov' + a.id, ten: a.title || q, anh: a.url, nho: a.thumbnail || a.url,
      nguon: 'openverse', giay_phep: ('CC ' + String(a.license || '').toUpperCase() + ' ' + (a.license_version || '')).trim(),
      tac_gia: a.creator || '', trang_nguon: a.foreign_landing_url || '', rong: a.width, cao: a.height }));
  }
  const d = { items, trang };
  anhCache.set(key, { t: Date.now(), d });
  if (anhCache.size > 60) anhCache.delete(anhCache.keys().next().value);
  return d;
}

// ---------- trạng thái một video ----------
async function status(env, id, loai = 'job', wf = WF) {
  const rel = await ghJson(env, `/releases/tags/${loai}-${id}`);
  if (rel) {
    let info = {};
    try { info = JSON.parse(rel.body || '{}'); } catch (e) { info = {}; }
    const mp4 = (rel.assets || []).find(a => a.name.endsWith('.mp4'));
    if (info.ok && mp4) return { state: 'xong', info, name: mp4.name };
    return { state: 'loi', error: info.error || 'Máy dựng báo lỗi.' };
  }
  const runs = await ghJson(env, `/actions/workflows/${wf}/runs?per_page=20`);
  const run = (runs && runs.workflow_runs || []).find(r => (r.display_title || '') === `${loai} ${id}`);
  if (!run) return { state: 'cho' };
  if (run.status === 'completed' && run.conclusion !== 'success') {
    // máy chưa chạy bước nào = GitHub chặn tài khoản (thường do thanh toán), không phải lỗi phần mềm
    const js = await ghJson(env, `/actions/runs/${run.id}/jobs`);
    if (js && js.jobs && js.jobs.length && js.jobs.every(j => j.conclusion === 'failure' && !(j.steps || []).length))
      return { state: 'loi', error: 'GitHub chưa cho máy dựng chạy, thường do thẻ thanh toán bị từ chối. Kịch bản của anh không sai. Mở mục Billing trên GitHub để xử lý rồi dựng lại.', url: 'https://github.com/settings/billing' };
    return { state: 'loi', error: run.conclusion === 'startup_failure' || run.conclusion === 'failure' && !run.run_started_at
      ? 'GitHub Actions không chạy được (kho riêng tư cần thanh toán, hãy đặt kho ở chế độ Public).'
      : 'Máy dựng gặp lỗi. Mở mục Actions trên GitHub để xem chi tiết.', url: run.html_url };
  }
  return { state: run.status === 'queued' ? 'cho' : 'dang', url: run.html_url, since: run.run_started_at || run.created_at };
}

async function videoProxy(req, env, id, dl, loai = 'job') {
  const rel = await ghJson(env, `/releases/tags/${loai}-${id}`);
  const ngang = String(dl).startsWith('ngang'), la169 = a => a.name.endsWith('_ngang_16x9.mp4');
  const asset = rel && (rel.assets || []).find(a => dl === 'bia_ngang' ? a.name === 'bia_ngang.jpg' : dl === 'bia' ? a.name.endsWith('.jpg') : a.name.endsWith('.mp4') && la169(a) === ngang);
  if (!asset) return new Response('Chưa có video', { status: 404 });
  const r = await gh(env, `/releases/assets/${asset.id}`, { headers: { accept: 'application/octet-stream' }, redirect: 'manual' });
  const loc = r.headers.get('location');
  const range = req.headers.get('range');
  const src = loc ? await fetch(loc, { headers: range ? { range } : {} }) : r;
  const h = new Headers({ 'content-type': String(dl).startsWith('bia') ? 'image/jpeg' : 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400' });
  for (const k of ['content-length', 'content-range', 'etag', 'last-modified']) { const v = src.headers.get(k); if (v) h.set(k, v); }
  if (dl === '1' || dl === 'ngang_tai') h.set('content-disposition', `attachment; filename="${asset.name.replace(/[^A-Za-z0-9_.-]/g, '_')}"`);
  return new Response(src.body, { status: src.status === 206 ? 206 : 200, headers: h });
}

// ---------- nghe thử giọng Edge thật (HoaiMy/NamMinh) qua máy chủ ----------
// Edge read-aloud không có key riêng: token dưới đây là hằng số công khai của tính năng
// đọc to trong Edge (thư viện edge-tts cũng dùng), không phải secret của xưởng.
// Từ 2025 dịch vụ bắt token Sec-MS-GEC v2 (hash tùy biến) — port từ edge_tts/drm.py,
// đã đối chiếu khớp vector của bản Python. Chỉ đọc câu mẫu cố định, sau đăng nhập.
const EDGE_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const EDGE_K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const EDGE_INIT = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
const EDGE_STATE = [0xfd9fbea2,0x91243ce7,0xbe499094,0xcd2e1e0a,0x6c006f49,0x04bd35ab,0xfeb0a7e4,0x03effbd2];
const EDGE_SCHED = [0xeb24bf9e,0x1558691f,0xa0c09ee2,0x0cfa32ba,0xa622ee8c,0xd1dd9491,0xc0dd25a0,0xf9e70ab6,0xf0c31573,0x7058ce4e,0x7188e606,0x00e5ab33,0xd258b060,0x72766564];
const EDGE_CS64 = [[0xe82e91b1,0xb32700d0],[0x44de24c6,0x88dff51d],[0x3beb65bc,0x29514038],[0xc89c5933,0xb328cbdf],[0x8d1ec211,0xd405b4d5],[0x314ef5d5,0x26e55f3c],[0xe92491b1,0x607801c6],[0xf0a5b9d5,0x82b2c1fb],[0x06064cf3,0xfa51a3da],[0xda79fa60,0x207cc464],[0xbed20560,0x3c3c74f3],[0x89f9c9f8,0xd2d14b61],[0x35fa38c6,0xbb04a2c1],[0xcb49e3c6,0xc5626167]];
const edgeRol16 = v => ((v << 16) | (v >>> 16)) >>> 0;
const edgeSig0 = v => ((v >>> 7) ^ (v << 25) ^ (v >>> 18) ^ (v << 14) ^ (v >>> 3)) >>> 0;
const edgeSig1 = v => ((v >>> 17) ^ (v << 15) ^ (v >>> 19) ^ (v << 13) ^ (v >>> 10)) >>> 0;
const edgeRotr = (v, n) => ((v >>> n) | (v << (32 - n))) >>> 0;
function edgeRounds(state, words, first) {
  const cons = first === 14 ? EDGE_K.map((k, i) => i === 14 ? 0xc9dc06a7 : k) : EDGE_K;
  let [a, b, c, d, e, f, g, h] = state;
  for (let i = first; i < 64; i++) {
    const t1 = (h + (edgeRotr(e, 6) ^ edgeRotr(e, 11) ^ edgeRotr(e, 25)) + ((e & f) ^ (~e & g)) + cons[i] + words[i]) >>> 0;
    const t2 = ((edgeRotr(a, 2) ^ edgeRotr(a, 13) ^ edgeRotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
    h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
  }
  return [a, b, c, d, e, f, g, h];
}
function edgeExpand(words, first) {
  for (let i = first; i < 64; i++) words.push((edgeSig1(words[i - 2]) + words[i - 7] + edgeSig0(words[i - 15]) + words[i - 16]) >>> 0);
}
function edgeShaDigest(data) {
  const words = new Array(14).fill(0);
  words.push((data[0] << 16) | (data[1] << 8) | data[2]);
  words.push(((data[3] << 24) | (data[4] << 16) | (data[5] << 8) | data[6]) >>> 0);
  for (let i = 16; i < 30; i++) {
    let v = EDGE_SCHED[i - 16];
    if (i - 2 >= 14) v += i === 16 ? (edgeSig1(words[i - 2]) ^ 0x000b92c0) >>> 0 : edgeSig1(words[i - 2]);
    if (i - 7 >= 14) v += words[i - 7];
    if (i - 15 >= 14) v += i === 29 ? (edgeSig0(words[i - 15]) ^ 0x059c0b80) >>> 0 : edgeSig0(words[i - 15]);
    words.push(v >>> 0);
  }
  words.push((edgeSig1(words[28]) + words[23] + edgeSig0(words[15]) + words[14] + 0xc9dc06a7 - EDGE_K[14]) >>> 0);
  edgeExpand(words, 31);
  const initWorking = edgeRounds(EDGE_STATE, words, 14);
  let state = EDGE_INIT.map((x, i) => (x + initWorking[i]) >>> 0);
  const length = 57 + data.length;
  const zeros = (((55 - length) % 64) + 64) % 64;
  const padded = new Uint8Array(data.length - 7 + 1 + zeros + 8);
  padded.set(data.subarray(7));
  padded[data.length - 7] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 4, (length * 8) >>> 0);
  dv.setUint32(padded.length - 8, Math.floor(length * 8 / 2 ** 32));
  for (let off = 0; off < padded.length; off += 64) {
    const w = [];
    for (let i = 0; i < 16; i++) w.push(dv.getUint32(off + i * 4));
    edgeExpand(w, 16);
    const working = edgeRounds(state, w, 0);
    state = state.map((x, i) => (x + working[i]) >>> 0);
  }
  const out = new Uint8Array(32), od = new DataView(out.buffer);
  state.forEach((x, i) => od.setUint32(i * 4, x));
  return out;
}
function edgeCs64(data, digest) {
  const dv = new DataView(digest.buffer, digest.byteOffset, digest.byteLength);
  const keyA = (dv.getUint32(0, true) | 1) >>> 0, keyB = (dv.getUint32(4, true) | 1) >>> 0;
  const factors = [Math.imul(keyA, 0x82893933) >>> 0, Math.imul(keyB, 0x82893933) >>> 0];
  const terms = EDGE_CS64.map((c, i) => Math.imul(c[0], factors[i % 2]) >>> 0);
  const offsets = EDGE_CS64.map(c => c[1]);
  const buf = new Uint8Array(1 + data.length);
  buf.set(data, 1);
  const words = [];
  for (let i = 0; i < buf.length; i += 4) {
    let w = 0;
    for (let j = 0; j < 4; j++) w = (w | ((buf[i + j] || 0) << (8 * j))) >>> 0;
    words.push(w);
  }
  if (words.length % 2) words.push(0);
  words.forEach((word, index) => {
    let term = Math.imul(word, index % 2 === 0 ? keyA : keyB) >>> 0;
    let offset = Math.imul(edgeRol16(word), index % 2 === 0 ? 0xef0569fb : 0xc31713db) >>> 0;
    if (index === 0) { term = (term + Math.imul(0xf2f90b1a, factors[0])) >>> 0; offset = (offset + 0x0b1a0000) >>> 0; }
    terms.push(term); offsets.push(offset);
  });
  let swapAcc = 0, swapLast = 0, state = 0, acc = 0;
  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i], y = terms[i + 1];
    let t = edgeRol16((offsets[i] + x) >>> 0);
    let q = Math.imul(t, 0x76f50f34) >>> 0;
    swapAcc = (swapAcc + Math.imul(edgeRol16(q), 0xc3efea97) + q) >>> 0;
    t = edgeRol16((offsets[i + 1] + y) >>> 0);
    q = Math.imul(t, 0x1881ce3c) >>> 0;
    swapLast = (Math.imul(edgeRol16(q), 0x35bd1ec9) + q) >>> 0;
    swapAcc = (swapAcc + swapLast) >>> 0;
    state = (Math.imul(state, keyA) + x) >>> 0;
    state = Math.imul(edgeRol16(state), 0xcf98b111) >>> 0;
    state = Math.imul(edgeRol16(state), 0x87085b9f) >>> 0;
    state = Math.imul(edgeRol16(state), 0x12ceb96d) >>> 0;
    state = Math.imul(edgeRol16(state), 0x257e1d83) >>> 0;
    acc = (acc + state) >>> 0;
    t = (Math.imul(state, keyB) + y) >>> 0;
    t = Math.imul(edgeRol16(t), 0xa27416f5) >>> 0;
    t = Math.imul(edgeRol16(t), 0xd38396ff) >>> 0;
    state = Math.imul(edgeRol16(Math.imul(edgeRol16(t), 0x7c932b89) >>> 0), 0xbfa49f69) >>> 0;
    acc = (acc + state) >>> 0;
  }
  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
}
function edgeGecToken() {
  let ticks = Date.now() / 1000 + 11644473600;
  ticks -= ticks % 300;
  ticks *= 1e7;
  const data = enc.encode(String(Math.round(ticks)) + EDGE_TOKEN);
  const digest = edgeShaDigest(data);
  const [lo, hi] = edgeCs64(data, digest);
  const cs = new Uint8Array(8), dv = new DataView(cs.buffer);
  dv.setUint32(0, lo, true); dv.setUint32(4, hi, true);
  const hex = bs => [...bs].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return hex(cs) + '-' + hex(digest);
}
async function edgeNgheThu(g) {
  const nu = g !== 'nam';
  const voice = nu ? 'vi-VN-HoaiMyNeural' : 'vi-VN-NamMinhNeural';
  const cau = nu ? 'Xin chào, đây là giọng nữ HoaiMy. Chào mừng bạn đến với xưởng video của Rae.'
    : 'Xin chào, đây là giọng nam NamMinh. Chào mừng bạn đến với xưởng video của Rae.';
  const url = 'https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1'
    + '?TrustedClientToken=' + EDGE_TOKEN
    + '&ConnectionId=' + crypto.randomUUID().replace(/-/g, '')
    + '&Sec-MS-GEC=' + edgeGecToken()
    + '&Sec-MS-GEC-Version=2-143.0.3650.75';
  const muid = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  const r = await fetch(url, {
    headers: {
      Upgrade: 'websocket',
      Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
      'Accept-Language': 'en-US,en;q=0.9',
      Pragma: 'no-cache', 'Cache-Control': 'no-cache',
      Cookie: 'muid=' + muid + ';',
    },
  });
  const ws = r.webSocket;
  if (!ws) throw new Error('dịch vụ Edge từ chối kết nối (' + r.status + ')');
  ws.accept();
  const ngay = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getUTCDay()] + ' '
    + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][new Date().getUTCMonth()] + ' '
    + String(new Date().getUTCDate()).padStart(2, '0') + ' ' + new Date().getUTCFullYear() + ' '
    + new Date().toISOString().slice(11, 19) + ' GMT+0000 (Coordinated Universal Time)';
  const mp3 = await new Promise((resolve, reject) => {
    const chunks = [];
    let tong = 0, xong = false;
    const het = setTimeout(() => ketThuc(new Error('dịch vụ Edge chờ quá lâu')), 20000);
    const ketThuc = loi => {
      if (xong) return;
      xong = true;
      clearTimeout(het);
      try { ws.close(); } catch (e) { /* đã đóng */ }
      if (loi) reject(loi);
      else if (!tong) reject(new Error('dịch vụ Edge không trả tiếng'));
      else {
        const out = new Uint8Array(tong);
        let o = 0;
        for (const c of chunks) { out.set(c, o); o += c.length; }
        resolve(out);
      }
    };
    ws.addEventListener('message', ev => {
      if (typeof ev.data === 'string') {
        if (ev.data.includes('Path:turn.end')) ketThuc();
      } else {
        const b = new Uint8Array(ev.data);
        if (b.length < 2) return;
        const hlen = (b[0] << 8) | b[1];
        const head = new TextDecoder().decode(b.subarray(2, 2 + hlen));
        if (head.includes('Path:audio')) { chunks.push(b.subarray(2 + hlen)); tong += b.length - 2 - hlen; }
      }
    });
    ws.addEventListener('close', () => ketThuc(tong ? null : new Error('dịch vụ Edge đóng kết nối sớm')));
    ws.addEventListener('error', () => ketThuc(new Error('kết nối dịch vụ Edge bị lỗi')));
    ws.send('X-Timestamp:' + ngay + '\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n'
      + '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n');
    const ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>"
      + "<voice name='" + voice + "'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>" + cau + '</prosody></voice></speak>';
    ws.send('X-RequestId:' + crypto.randomUUID().replace(/-/g, '')
      + '\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:' + ngay + 'Z\r\nPath:ssml\r\n\r\n' + ssml);
  });
  return mp3;
}


// Tên kênh mặc định Rae; giá trị cũ của máy gốc tự thay khi gửi/lưu.
const sachKenh = k => { const v = String(k ?? '').trim().slice(0, 60); return !v || /b\u00f9i v\u0103n b\u1eafc|du h\u1ecdc|h\u1ea3i d\u01b0\u01a1ng/i.test(v) ? 'Rae' : v; };
const DON_KENH = `<script>try{for(const k of Object.keys(localStorage)){const v=localStorage.getItem(k);if(v&&/b\u00f9i v\u0103n b\u1eafc|du h\u1ecdc|h\u1ea3i d\u01b0\u01a1ng/i.test(v))localStorage.setItem(k,v.replace(/b\u00f9i v\u0103n b\u1eafc/gi,'Rae').replace(/chuy\u1ec7n du h\u1ecdc/gi,'Kể chuyện đời thường').replace(/du h\u1ecdc/gi,'đời thường').replace(/h\u1ea3i d\u01b0\u01a1ng/gi,'Rae'));}}catch(e){}</` + `script>`;

const trang = h => { const goc = h.replace(/\s*(<\/body>\s*)?<\/html>\s*$/, ''); return new Response(DON_KENH + goc + CHUNG + SUA_CANH + '</body></html>', { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }); };
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (p === '/' || p === '/index.html') {
      return trang(PAGE);
    }
    if (p === '/phim-hay' || p === '/phim-hay/') {
      return trang(PH_PAGE);
    }
    if (p === '/anime' || p === '/anime/') {
      return trang(AM_PAGE);
    }
    if (p === '/kich-tinh' || p === '/kich-tinh/') {
      return trang(KT_PAGE);
    }
    if (p === '/ke-chuyen/mot-nguoi' || p === '/ke-chuyen/mot-nguoi/') {   // một người kể: dùng máy của Kịch tính, câu lệnh riêng
      return trang(KT_PAGE.replace(/(<body[^>]*>)/, '$1<script>window.DH=1</script>'));
    }
    if (p === '/ke-chuyen' || p === '/ke-chuyen/') {
      return trang(KC_PAGE);
    }
    if (p === '/kho-nhan-vat' || p === '/kho-nhan-vat/') {
      return trang(KHO_NV_PAGE);
    }
    if (p === '/ghep-nhan-vat' || p === '/ghep-nhan-vat/') {
      return trang(GHEP_NV_PAGE);
    }
    if (p === '/lich-su' || p === '/lich-su/') { return trang(LICH_SU_PAGE); }
    if (p === '/api/lich-su' && req.method === 'GET') {
      const rel = await ghJson(env, '/releases?per_page=50') || [];
      return json({ items: rel.map(r => ({ id: r.id, ten: sachTieuDe(r.name || r.tag_name), tag: r.tag_name, ngay: r.created_at, link: r.html_url, assets: (r.assets || []).filter(a => /\.mp4$/i.test(a.name)).map(a => ({ ten: a.name, size: a.size, tai: a.browser_download_url })) })) });
    }
    if (p === '/api/lich-su/xoa' && req.method === 'POST') {
      const d = await req.json().catch(() => ({}));
      if (!d.id || d.xac_nhan !== 'xoa') return json({ loi: 'Chưa xác nhận' }, 400);
      const r = await gh(env, '/releases/' + Number(d.id), { method: 'DELETE' });
      return json({ ok: r.ok }, r.ok ? 200 : 502);
    }
    if (p === '/kho-giong' || p === '/kho-giong/') {
      return trang(KHO_GIONG_PAGE);
    }
    if (p === '/kho-anh-nen' || p === '/kho-anh-nen/') {
      return trang(KHO_ANH_PAGE);
    }
    // ---------- biểu tượng ứng dụng (thêm vào màn hình chính) ----------
    if (p === '/apple-touch-icon.png' || p === '/apple-touch-icon-precomposed.png' || p === '/icon-180.png' || p === '/icon-512.png' || p === '/favicon.ico') {
      const r = await rawFile(env, `engine/assets/app_icon_${p === '/icon-512.png' ? 512 : 180}.png`);
      return new Response(r.body, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
    }
    if (p === '/manifest.webmanifest') {
      return new Response(JSON.stringify({
        name: 'Xưởng video của Rae', short_name: 'Xưởng video', start_url: '/', scope: '/', display: 'standalone',
        background_color: '#f7f3e9', theme_color: '#2046aa', lang: 'vi',
        icons: [{ src: '/icon-180.png', sizes: '180x180', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
      }), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
    }
    if (p === '/api/login' && req.method === 'POST') {
      const { pw } = await req.json().catch(() => ({}));
      if (!env.APP_PASSWORD || pw !== env.APP_PASSWORD) return err('Sai mật khẩu', 401);
      const v = await sha256(env.APP_PASSWORD + '|hdvetay');
      return json({ ok: true }, 200, { 'set-cookie': `hdvt=${v}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax` });
    }
    if (p === '/api/hoat-hinh/claude') {
      const cors = { 'access-control-allow-origin': 'https://rae4208.github.io', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
      if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
      if (req.method !== 'POST') return err('Chỉ POST', 405);
      const d = await req.json().catch(() => ({}));
      if (!env.APP_PASSWORD || (d.pw !== env.APP_PASSWORD && !await authed(req, env))) return new Response(JSON.stringify({ loi: 'Sai mật khẩu xưởng video' }), { status: 401, headers: { 'content-type': 'application/json', ...cors } });
      const chuDe = String(d.chuDe || '').slice(0, 500);
      if (!chuDe) return new Response(JSON.stringify({ loi: 'Nhập chủ đề đã' }), { status: 400, headers: { 'content-type': 'application/json', ...cors } });
      try {
        const SYS = 'Bạn viết cảnh clip hoạt hình 2D Việt dọc 35-55 giây cho Rae. Trả DUY NHẤT JSON hợp lệ, không markdown: {"ten":"...","canh":[{"boi":"choNoi","nv1":"anHai","nv2":"baNam","ve1":"vui","ve2":"cuoi","loi":"...","dan":"..."}]}. Đúng 8-10 cảnh. boi chỉ: choNoi,tro,tiem,hem,quan,san,bep,pho,duong,toi. nv1/nv2 chỉ: anHai,baNam,ongTu,coTho,chuBay,beMi,ven,ga,vit,heo. ve1/ve2 chỉ: vui,cuoi,hoang,buon,gian,liec,ngo,me,ngu. QUAN TRỌNG NHẤT: loi mỗi cảnh là MỘT câu tiếng Việt trọn ý, đủ chủ ngữ và vị ngữ, 8-18 từ, kết thúc bằng dấu chấm, chấm hỏi hoặc chấm than. Không câu cụt, không thiếu chữ, không bỏ lửng, không viết tắt, đọc lên nghe đủ nghĩa một mình. Tiếng miền Nam tự nhiên. Cảnh đầu có biến cố ngay, cảnh cuối hỏi gắn tên người quen. dan là cụm 2-4 từ NGUYÊN VĂN trích từ loi của chính cảnh đó, viết hoa, không thêm chữ ngoài loi. Phụ đề hiện đúng loi nên loi phải đúng chính tả từng chữ.';
        const demTu = t => String(t||'').trim().split(/\s+/).filter(Boolean).length;
        const kiem = data => {
          const loi = [];
          if (!data || !Array.isArray(data.canh) || data.canh.length < 8 || data.canh.length > 10) loi.push('số cảnh phải 8-10');
          (data?.canh||[]).forEach((c,i)=>{
            const t=String(c.loi||'').trim(), n=demTu(t);
            if (n<8||n>18) loi.push(`cảnh ${i+1} có ${n} từ, cần 8-18`);
            if (!/[.?!…]$/.test(t)) loi.push(`cảnh ${i+1} thiếu dấu kết thúc câu`);
            const dan=String(c.dan||'').trim().toLowerCase();
            if (!dan || !t.toLowerCase().includes(dan)) loi.push(`cảnh ${i+1} chữ lớn không phải cụm nguyên văn trong lời`);
          });
          return loi;
        };
        let r = await claudeCall(env, { maxTokens: 3000, traCuu: false, system: SYS, user: 'Chủ đề: ' + chuDe });
        let m = r.script.match(/\{[\s\S]*\}/); let data = JSON.parse(m ? m[0] : r.script);
        let loiKiem = kiem(data);
        if (loiKiem.length) {
          const r2 = await claudeCall(env, { maxTokens: 3000, traCuu: false, system: SYS,
            user: 'Chủ đề: ' + chuDe + '\nBản trước bị lỗi: ' + loiKiem.join('; ') + '\nViết lại TOÀN BỘ JSON sửa hết các lỗi trên, giữ ý hay của bản trước: ' + JSON.stringify(data) });
          m = r2.script.match(/\{[\s\S]*\}/); data = JSON.parse(m ? m[0] : r2.script);
          r = { usage: { input_tokens: (r.usage?.input_tokens||0)+(r2.usage?.input_tokens||0), output_tokens: (r.usage?.output_tokens||0)+(r2.usage?.output_tokens||0) }, model: r2.model };
          loiKiem = kiem(data);
        }
        // chữ lớn lệch nguyên văn thì tự cắt cụm từ lời cho khớp phụ đề
        (data.canh||[]).forEach(c=>{ const t=String(c.loi||'').trim(); c.loi=t;
          if (!t.toLowerCase().includes(String(c.dan||'').trim().toLowerCase())) c.dan=t.split(/\s+/).slice(0,3).join(' ').toUpperCase(); });
        return new Response(JSON.stringify({ ok: true, ...data, canh_bao: loiKiem, usage: r.usage, model: r.model }), { headers: { 'content-type': 'application/json', ...cors } });
      } catch (e) { return new Response(JSON.stringify({ loi: e.message || String(e) }), { status: e.status || 502, headers: { 'content-type': 'application/json', ...cors } }); }
    }

    if (p === '/api/hoat-hinh/dung' || p === '/api/hoat-hinh/trang-thai') {
      const cors = { 'access-control-allow-origin': 'https://rae4208.github.io', 'access-control-allow-methods': 'POST, GET, OPTIONS', 'access-control-allow-headers': 'content-type' };
      if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
      const HH = 'rae4208/hoat-hinh-2d-viet';
      const ghHH = (path, opt = {}) => fetch(`https://api.github.com/repos/${HH}${path}`, { ...opt, headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'hdvetay', 'x-github-api-version': '2022-11-28', ...(opt.headers || {}) } });
      const tra = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json', ...cors } });
      if (p.endsWith('/dung')) {
        if (req.method !== 'POST') return tra({ loi: 'Chỉ POST' }, 405);
        const d = await req.json().catch(() => ({}));
        if (!env.APP_PASSWORD || (d.pw !== env.APP_PASSWORD && !await authed(req, env))) return tra({ loi: 'Sai mật khẩu xưởng video' }, 401);
        const ma = String(d.ma || 'clip_cua_rae').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60) || 'clip_cua_rae';
        const kbJson = String(d.kich_ban_json || ''), kbJs = String(d.kich_ban_js || '');
        if (!kbJson || kbJson.length > 30000 || kbJs.length > 30000) return tra({ loi: 'Kịch bản trống hoặc quá dài' }, 400);
        try { const j = JSON.parse(kbJson); if (!Array.isArray(j.canh) || !j.canh.length) return tra({ loi: 'Kịch bản không có cảnh' }, 400); } catch { return tra({ loi: 'Kịch bản JSON sai' }, 400); }
        const giongOk = ['edge:nu','edge:nam','Mỹ Duyên','Thiện Minh','Hải Đăng','Mai Bé Phương'];
        let giong = String(d.giong || 'edge:nu');
        if (!giongOk.includes(giong) && !giong.startsWith('clone:') && !giong.startsWith('v4:')) giong = 'edge:nu';
        const tu = new Date().toISOString();
        const ma2 = ma + '-' + Date.now().toString(36);
        const j = JSON.parse(kbJson); j.ma = ma2;
        const r = await gh(env, '/actions/workflows/dung-hoat-hinh.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { ma: ma2, ten: String(d.ten || ma).slice(0, 100), giong, kich_ban_json: JSON.stringify(j), kich_ban_js: kbJs } }) });
        if (!r.ok) return tra({ loi: 'GitHub không nhận dựng: ' + r.status + ' ' + (await r.text()).slice(0, 200) }, 502);
        return tra({ ok: true, ma: ma2, tu, run_url: 'https://github.com/rae4208/video/actions/workflows/dung-hoat-hinh.yml' });
      }
      const ma = (url.searchParams.get('ma') || '').replace(/[^a-zA-Z0-9_-]/g, '_');
      const tu = url.searchParams.get('tu') || '';
      const rr = await gh(env, '/actions/workflows/dung-hoat-hinh.yml/runs?per_page=10');
      if (!rr.ok) return tra({ loi: 'Không đọc được trạng thái' }, 502);
      const runs = (await rr.json()).workflow_runs || [];
      const run = runs.find(x => !tu || x.created_at >= tu) || runs[0];
      const rel0 = await gh(env, '/releases?per_page=20');
      if (rel0.ok) { const hit = (await rel0.json()).find(x => ma && x.tag_name.startsWith('hh-' + ma + '-')); if (hit) return tra({ status: 'completed', conclusion: 'success', run_url: run ? run.html_url : hit.html_url, release_url: hit.html_url }); }
      let release_url = 'https://github.com/rae4208/video/releases';
      if (run && run.status === 'completed' && run.conclusion === 'success') {
        const rel = await gh(env, '/releases?per_page=20');
        if (rel.ok) { const hit = (await rel.json()).find(x => x.tag_name.startsWith('hh-' + ma + '-')); if (hit) release_url = hit.html_url; }
      }
      return tra({ status: run ? run.status : 'queued', conclusion: run ? run.conclusion : null, run_url: run ? run.html_url : release_url, release_url });
    }
    if (!await authed(req, env)) {
      if (p.startsWith('/api/') || p.startsWith('/img/')) return err('Cần đăng nhập', 401);
      return new Response('Không tìm thấy', { status: 404 });
    }
    try {
      // ---------- KHO NHÂN VẬT ----------
      if (p === '/api/kho-nv' && req.method === 'GET') {
        const [{ list }, may] = await Promise.all([khoNvList(env), khoMayList(env)]);
        return json({ items: list, may });
      }
      let kx = p.match(/^\/kho-may\/anh\/([a-zA-Z0-9_.-]+\.(?:jpe?g|png|webp))$/i);
      if (kx) {
        const r = await rawFile(env, `kho-may/${kx[1]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        const ct = /\.png$/i.test(kx[1]) ? 'image/png' : /\.webp$/i.test(kx[1]) ? 'image/webp' : 'image/jpeg';
        return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'private, max-age=86400' } });
      }
      let knv = p.match(/^\/kho-nv\/anh\/([a-zA-Z0-9_.-]+\.(?:jpe?g|png|webp))$/i);
      if (knv) {
        const r = await rawFile(env, `${KHO_NV}/${knv[1]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        const ct = /\.png$/i.test(knv[1]) ? 'image/png' : /\.webp$/i.test(knv[1]) ? 'image/webp' : 'image/jpeg';
        return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'private, max-age=3600' } });
      }
      if (p === '/api/kho-nv/them' && req.method === 'POST') {
        const d = await req.json();
        const ten = String(d.ten || '').split(/\s+/).join(' ').trim().slice(0, 60);
        if (!ten) return err('Đặt tên cho nhân vật đã.');
        const m = String(d.anh || '').match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
        if (!m) return err('Ảnh phải là JPG, PNG hoặc WebP.');
        const b64 = m[2];
        if (b64.length < 1000 || b64.length > 3_500_000) return err('Ảnh quá lớn (tối đa khoảng 2,5 MB sau khi nén).');
        const head = atob(b64.slice(0, 24));
        const dung = m[1] === 'png' ? head.startsWith('\x89PNG') : m[1] === 'jpeg' ? head.startsWith('\xff\xd8') : head.startsWith('RIFF');
        if (!dung) return err('File không đúng định dạng ảnh đã khai.');
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        const id = phSlug(ten).replace(/_/g, '-') + '-' + Date.now().toString(36).slice(-4);
        const file = id + '.' + ext;
        const up = await gh(env, `/contents/${KHO_NV}/${file}`, { method: 'PUT', body: JSON.stringify({ message: 'Kho nhân vật: thêm ' + ten, content: b64 }) });
        if (!up.ok) return err('Không lưu được ảnh: ' + up.status, 500);
        const { list, sha } = await khoNvList(env);
        const entry = { id, ten, vai: String(d.vai || '').slice(0, 80), ghi_chu: String(d.ghi_chu || '').slice(0, 200), file,
          ...(ghepSach(d.ghep) ? { ghep: ghepSach(d.ghep) } : {}) };
        await khoNvSave(env, [...list, entry], sha, 'Kho nhân vật: ghi ' + ten);
        return json({ ok: true, item: entry });
      }
      if (p === '/api/kho-nv/sua' && req.method === 'POST') {
        const d = await req.json();
        const { list, sha } = await khoNvList(env);
        const nv = list.find(x => x.id === d.id);
        if (!nv) return err('Không thấy nhân vật này trong kho.', 404);
        nv.ten = String(d.ten || nv.ten).split(/\s+/).join(' ').trim().slice(0, 60) || nv.ten;
        nv.vai = String(d.vai ?? nv.vai ?? '').slice(0, 80);
        if (d.ghi_chu !== undefined) nv.ghi_chu = String(d.ghi_chu).slice(0, 200);
        await khoNvSave(env, list, sha, 'Kho nhân vật: sửa ' + nv.ten);
        return json({ ok: true, item: nv });
      }
      if (p === '/api/kho-nv/xoa' && req.method === 'POST') {
        const d = await req.json();
        const { list, sha } = await khoNvList(env);
        const nv = list.find(x => x.id === d.id);
        if (!nv) return err('Không thấy nhân vật này trong kho.', 404);
        const cur = await ghJson(env, `/contents/${KHO_NV}/${nv.file}`);
        if (cur && cur.sha) await gh(env, `/contents/${KHO_NV}/${nv.file}`, { method: 'DELETE', body: JSON.stringify({ message: 'Kho nhân vật: xóa ảnh ' + nv.ten, sha: cur.sha }) });
        const fresh = await khoNvList(env);
        await khoNvSave(env, fresh.list.filter(x => x.id !== nv.id), fresh.sha, 'Kho nhân vật: xóa ' + nv.ten);
        return json({ ok: true });
      }

      async function khoMayList(env) { // dàn vai máy Kịch tính, kho-may/index.json
  const r = await gh(env, '/contents/kho-may/index.json');
  if (!r.ok) return [];
  try {
    const j = await r.json();
    const txt = new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
    return JSON.parse(txt).nhan_vat || [];
  } catch (e) { return []; }
}

// ---------- KHO ẢNH NỀN ----------
      if (p === '/api/anh-nen' && req.method === 'GET') {
        const { list } = await khoAnhList(env);
        return json({ items: list, pexels: !!env.PEXELS_KEY });
      }
      if (p === '/api/anh-nen/tim' && req.method === 'GET') {
        const q = String(url.searchParams.get('q') || '').trim().slice(0, 80);
        if (!q) return err('Nhập từ khóa tìm ảnh nền đã.');
        const nguon = url.searchParams.get('nguon') === 'pexels' ? 'pexels' : 'openverse';
        const trangSo = Math.min(20, Math.max(1, parseInt(url.searchParams.get('trang') || '1', 10) || 1));
        try { return json(await timAnhNen(env, q, nguon, trangSo), 200, { 'cache-control': 'private, max-age=300' }); }
        catch (e) { return err(e.message, e.status || 502); }
      }
      let kan = p.match(/^\/anh-nen\/anh\/([a-zA-Z0-9_.-]+\.(?:jpe?g|png|webp))$/i);
      if (kan) {
        const r = await rawFile(env, `${KHO_ANH}/${kan[1]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        const ct = /\.png$/i.test(kan[1]) ? 'image/png' : /\.webp$/i.test(kan[1]) ? 'image/webp' : 'image/jpeg';
        return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'private, max-age=86400' } });
      }
      if (p === '/api/anh-nen/luu' && req.method === 'POST') {
        const d = await req.json();
        const anhUrl = String(d.anh || '');
        if (!/^https:\/\//.test(anhUrl) || anhUrl.length > 600) return err('Link ảnh không hợp lệ.');
        const { list } = await khoAnhList(env);
        const daCo = list.find(x => x.anh_goc === anhUrl);
        if (daCo) return json({ ok: true, item: daCo, da_co: true });
        const r = await fetch(anhUrl, { headers: { 'user-agent': 'rae-video' }, redirect: 'follow' });
        if (!r.ok) return err('Không tải được ảnh từ nguồn (' + r.status + ').', 502);
        const ct = r.headers.get('content-type') || '';
        const ext = /png/.test(ct) ? 'png' : /webp/.test(ct) ? 'webp' : /jpe?g/.test(ct) ? 'jpg' : '';
        if (!ext) return err('Nguồn không trả về ảnh JPG/PNG/WebP.');
        const buf = new Uint8Array(await r.arrayBuffer());
        if (buf.length < 5000 || buf.length > 6_000_000) return err('Ảnh quá nhỏ hoặc quá lớn (tối đa 6 MB).');
        let bin = '';
        for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
        const ten = String(d.ten || 'Ảnh nền').split(/\s+/).join(' ').trim().slice(0, 120) || 'Ảnh nền';
        const id = phSlug(ten).replace(/_/g, '-') + '-' + Date.now().toString(36).slice(-4);
        const file = id + '.' + ext;
        const up = await gh(env, `/contents/${KHO_ANH}/${file}`, { method: 'PUT', body: JSON.stringify({ message: 'Kho ảnh nền: thêm ' + ten, content: btoa(bin) }) });
        if (!up.ok) return err('Không lưu được ảnh: ' + up.status, 500);
        const entry = { id, ten, file, nguon: d.nguon === 'pexels' ? 'pexels' : 'openverse',
          giay_phep: String(d.giay_phep || '').slice(0, 60), tac_gia: String(d.tac_gia || '').slice(0, 120),
          trang_nguon: /^https:\/\//.test(String(d.trang_nguon || '')) ? String(d.trang_nguon).slice(0, 400) : '',
          anh_goc: anhUrl };
        const fresh = await khoAnhList(env);
        await khoAnhSave(env, [...fresh.list, entry], fresh.sha, 'Kho ảnh nền: ghi ' + ten);
        return json({ ok: true, item: entry });
      }
      if (p === '/api/anh-nen/luu-data' && req.method === 'POST') {
        const d = await req.json();
        const m = String(d.anh || '').match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
        if (!m) return err('Ảnh phải là JPG, PNG hoặc WebP.');
        if (m[2].length < 1000 || m[2].length > 8_000_000) return err('Ảnh quá lớn.');
        const ten = String(d.ten || 'Ảnh AI mới').split(/\s+/).join(' ').trim().slice(0, 120) || 'Ảnh AI mới';
        const id = phSlug(ten).replace(/_/g, '-') + '-' + Date.now().toString(36).slice(-4);
        const file = id + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
        const up = await gh(env, `/contents/${KHO_ANH}/${file}`, { method: 'PUT', body: JSON.stringify({ message: 'Kho ảnh nền: thêm ' + ten, content: m[2] }) });
        if (!up.ok) return err('Không lưu được ảnh: ' + up.status, 500);
        const entry = { id, ten, file, nguon: String(d.nguon || 'Workers AI · FLUX').slice(0, 80),
          giay_phep: String(d.giay_phep || 'Ảnh AI sinh riêng, không logo').slice(0, 80), tac_gia: '',
          trang_nguon: /^https:\/\//.test(String(d.trang_nguon || '')) ? String(d.trang_nguon).slice(0, 400) : '', anh_goc: '' };
        const fresh = await khoAnhList(env);
        await khoAnhSave(env, [...fresh.list, entry], fresh.sha, 'Kho ảnh nền: ghi ' + ten);
        return json({ ok: true, item: entry });
      }
      if (p === '/api/anh-nen/xoa' && req.method === 'POST') {
        const d = await req.json();
        const { list } = await khoAnhList(env);
        const it = list.find(x => x.id === d.id);
        if (!it) return err('Không thấy ảnh này trong kho.', 404);
        const cur = await ghJson(env, `/contents/${KHO_ANH}/${it.file}`);
        if (cur && cur.sha) await gh(env, `/contents/${KHO_ANH}/${it.file}`, { method: 'DELETE', body: JSON.stringify({ message: 'Kho ảnh nền: xóa ảnh ' + it.ten, sha: cur.sha }) });
        const fresh = await khoAnhList(env);
        await khoAnhSave(env, fresh.list.filter(x => x.id !== it.id), fresh.sha, 'Kho ảnh nền: xóa ' + it.ten);
        return json({ ok: true });
      }
      // ---------- PHIM HAY ----------
      if (p === '/api/ph/catalog') {
        const { base, list, voices } = await phCatalog(env);
        const teller = Math.max(0, list.findIndex(nv => nv.nguoi_ke));
        return json({
          actor: list.map(nv => nv.ten), voices, piper: base.giong.map(g => g.piper), default_cast: list.map(nv => nv.giong),
          added: list.filter(nv => nv.tu_them).map(nv => nv.ten), teller, walker: list.map(nv => !!nv.di_bo),
          pose: PH_POSES, motion: PH_MOTIONS, scene: PH_SCENES, brand: PH_BRAND,
        });
      }
      let ph = p.match(/^\/ph\/nv\/(\d{1,3})\.png$/);
      if (ph) {
        const { list } = await phCatalog(env);
        const nv = list[+ph[1]];
        if (!nv) return new Response('Không có', { status: 404 });
        const r = nv.tu_them ? await rawFile(env, `${PH_USER}/${nv.anh}`) : await phRaw(env, 'assets/' + nv.anh);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/png', 'cache-control': 'private, max-age=600' } });
      }
      ph = p.match(/^\/ph\/canh\/(\d{1,2})\.jpg$/);
      if (ph && +ph[1] < PH_SCENES.length) {
        const r = await phRaw(env, `assets/canh/${+ph[1]}.jpg`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800' } });
      }
      if (p === '/ph/mau.txt') {
        const r = await phRaw(env, 'MAU.txt');
        return new Response(r.ok ? r.body : '', { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'private, max-age=300' } });
      }
      if (p === '/api/ph/tao' && req.method === 'POST') {
        const d = await req.json();
        const script = String(d.script || '').replace(/\[mang túi\]/g, '[k\u00e9o vali]');
        if (script.trim().length < 10) return err('Kịch bản quá ngắn.');
        if (script.length > 45000) return err('Kịch bản quá dài.');
        const giong = {};
        for (const [k, v] of Object.entries(d.giong || {}).slice(0, 60)) giong[String(k).slice(0, 30)] = String(v).slice(0, 40);
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({
          id, script, voice: d.voice === 'piper' ? 'piper' : 'vieneu', khung: ['doc', 'ngang', 'ca_hai'].includes(d.khung) ? d.khung : 'doc',
          hd: d.hd !== false, music: ['tắt', 'ấm áp', 'căng thẳng', 'bí ẩn', 'buồn'].includes(d.music) ? d.music : 'ấm áp',
          intro: !!d.intro, subs: d.subs !== false, kenh: sachKenh(d.kenh), giong,
        });
        if (job.length > 60000) return err('Kịch bản quá dài.');
        const r = await gh(env, `/actions/workflows/${PH_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job, ph_ref: env.PH_REF || 'main' } }) });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      ph = p.match(/^\/api\/ph\/trangthai\/([a-z0-9]+)$/);
      if (ph) return json(await status(env, ph[1], 'ph', PH_WF));
      ph = p.match(/^\/ph\/v\/([a-z0-9]+)(?:\/(tai|ngang|ngang_tai))?$/);
      if (ph) return videoProxy(req, env, ph[1], ph[2] === 'tai' ? '1' : ph[2] || '', 'ph');
      if (p === '/api/ph/ds') return json(await dsPhim(env, new URL(req.url), 'ph-', i => ({ ngang: !!i.file_ngang, khung: i.khung })));
      if (p === '/api/ph/xoa' && req.method === 'POST') {
        const id = String((await req.json()).id || '').replace(/[^a-z0-9]/g, '');
        const rel = id && await ghJson(env, `/releases/tags/ph-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/ph-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      if (p === '/api/ph/them-nv' && req.method === 'POST') {
        const d = await req.json();
        const ten = String(d.ten || '').split(/\s+/).join(' ').trim();
        if (!/^[\p{L}\p{N} ]{1,20}$/u.test(ten)) return err('Tên nhân vật 1–20 chữ, không dùng ký hiệu.');
        const { base, user, voices } = await phCatalog(env);
        const taken = base.nhan_vat.flatMap(nv => [nv.ten, ...(nv.goi_khac || [])]).map(n => n.toLowerCase());
        if (taken.includes(ten.toLowerCase())) return err('Tên này trùng nhân vật có sẵn.');
        if (!voices.includes(d.giong)) return err('Chọn giọng cho nhân vật.');
        const pts = (v, n) => Array.isArray(v) && v.length === n && v.every(q => Array.isArray(q) && q.length === 2 && q.every(x => typeof x === 'number' && x >= 0 && x <= 1))
          ? v.map(q => [Math.round(q[0] * 418), Math.round(q[1] * 418)]) : null;
        const mieng = pts(d.mieng, 9), mat = pts(d.mat, 2);
        if (!mieng || !mat) return err('Chưa bấm đủ điểm miệng và mắt.');
        const b64 = String(d.anh || '').split(',').pop();
        if (!/^[A-Za-z0-9+/=]+$/.test(b64) || b64.length < 1000 || b64.length > 9_000_000) return err('Ảnh không hợp lệ hoặc quá lớn.');
        const head = atob(b64.slice(0, 16));
        if (!head.startsWith('\x89PNG')) return err('Ảnh phải gửi dạng PNG.');
        const file = phSlug(ten) + '.png';
        const old = await ghJson(env, `/contents/${PH_USER}/${file}`);
        const up = await gh(env, `/contents/${PH_USER}/${file}`, { method: 'PUT', body: JSON.stringify({ message: 'Phim Hay: ảnh nhân vật ' + ten, content: b64, sha: old && old.sha }) });
        if (!up.ok) return err('Không lưu được ảnh: ' + up.status, 500);
        const gap = Math.abs(mat[1][0] - mat[0][0]);
        const entry = { ten, anh: file, giong: d.giong, mieng, mat: { 0: { diem: mat, co: [Math.max(6, Math.round(gap * 0.22)), Math.max(4, Math.round(gap * 0.14))] } } };
        const fresh = await phUserList(env);
        await phSaveUser(env, [...fresh.list.filter(nv => nv.ten !== ten), entry], fresh.sha, 'Phim Hay: thêm nhân vật ' + ten);
        return json({ ok: true });
      }
      if (p === '/api/ph/xoa-nv' && req.method === 'POST') {
        const ten = String((await req.json()).ten || '');
        const { list, sha } = await phUserList(env);
        const keep = list.filter(nv => nv.ten !== ten);
        if (keep.length === list.length) return err('Chỉ xóa được nhân vật anh tự thêm.');
        await phSaveUser(env, keep, sha, 'Phim Hay: xóa nhân vật ' + ten);
        return json({ ok: true });
      }
      // ---------- PHIM ANIME (vẽ bằng code) ----------
      let am = p.match(/^\/am\/(?:([a-z0-9_]+)\.js|mau\/([a-z_]+)\.txt)$/);
      if (am) {
        const r = await rawFile(env, am[1] ? `anime/${am[1]}.js` : `anime/mau/${am[2]}.txt`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': (am[1] ? 'text/javascript' : 'text/plain') + '; charset=utf-8', 'cache-control': 'private, max-age=300' } });
      }
      if (p === '/api/am/tao' && req.method === 'POST') {
        const d = await req.json(), script = String(d.script || '');
        if (script.trim().length < 20) return err('Kịch bản quá ngắn.');
        if (script.length > 40000 || script.split(/^VẼ (?:ĐỒ|CẢNH|NGƯỜI)/m)[0].length > 16000) return err('Kịch bản quá dài. Kiểu này dựng tối đa khoảng 8 phút, hãy chia thành nhiều phần.');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const may = MAY_WF[d.may] ? d.may : 'codien';
        const job = JSON.stringify({ id, script, che: ['ke', 'nhieu_vai', 'cotich'].includes(d.che) ? d.che : 'ke', nhac: String(d.nhac || '').replace(/[^a-z0-9_]/g, '').slice(0, 50), nhac_vol: 50, giong_ke: String(d.giong_ke || '').replace(/[^\w:.-]/g, '').slice(0, 80), may, kho_nv: khoNvChon(d.kho_nv), nen: nenChon(d.nen), phu_de: phuDeChon(d.phu_de) });
        const r = await gh(env, `/actions/workflows/${MAY_WF[may] || AM_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }) });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      // vẽ thử trên máy chủ, cho máy tính yếu
      if (p === '/api/am/xemthu' && req.method === 'POST') {
        const d = await req.json(), script = String(d.script || '');
        if (script.trim().length < 20 || script.length > 40000) return err('Kịch bản quá ngắn hoặc quá dài.');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ script, che: ['ke', 'nhieu_vai', 'cotich'].includes(d.che) ? d.che : 'ke' });
        const r = await gh(env, '/actions/workflows/xem-thu.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }) });
        if (!r.ok) return err('GitHub không nhận lệnh vẽ thử (' + r.status + ').', 502);
        return json({ ok: true, id });
      }
      am = p.match(/^\/api\/am\/xemthu\/([a-z0-9]+)$/);
      if (am) {
        const rel = await ghJson(env, `/releases/tags/axt-${am[1]}`);
        if (!rel) { const s = await status(env, am[1], 'axt', 'xem-thu.yml'); return json(s); }
        let info = {}; try { info = JSON.parse(rel.body || '{}'); } catch (e) { /* bỏ qua */ }
        return json(info.ok ? { state: 'xong', info } : { state: 'loi', error: info.error || 'Máy chủ chưa vẽ được.' });
      }
      am = p.match(/^\/am\/x\/([a-z0-9]+)$/);
      if (am) return videoProxy(req, env, am[1], 'bia', 'axt');
      // máy tự vẽ thứ còn thiếu: AI chỉ trả về danh sách khối hình (dữ liệu), trang web kiểm tra rồi mới dùng
      if (p === '/api/am/ve' && req.method === 'POST') {
        const lenh = String((await req.json()).lenh || '');
        if (lenh.length < 200 || lenh.length > 9000) return err('Câu lệnh vẽ không hợp lệ.');
        if (!env.AI) return err('Chưa bật máy tự vẽ.', 503);
        const { t, loi } = await goiAI(env, lenh, x => /VẼ\s+(ĐỒ|CẢNH|NGƯỜI)/iu.test(x));
        if (t) return json({ ok: true, ve: t });
        return err('Máy tự vẽ đang bận hoặc hết lượt miễn phí hôm nay (' + loi + ').', 503);
      }
      am = p.match(/^\/api\/am\/trangthai\/([a-z0-9]+)$/);
      if (am) { const s = await status(env, am[1], 'am', AM_WF); return json(s.state === 'cho' ? await status(env, am[1], 'am', THREE_WF) : s); }
      am = p.match(/^\/am\/v\/([a-z0-9]+)(?:\/(tai|bia))?$/);
      if (am) return videoProxy(req, env, am[1], am[2] === 'tai' ? '1' : am[2] || '', 'am');
      if (p === '/api/am/ds') return json(await dsPhim(env, new URL(req.url), 'am-', i => ({ che: i.che, bai: i.bai || '', doc_chua_ro: i.doc_chua_ro || [], cau_mat_tieng: i.cau_mat_tieng || [], chua_kiem_giong: !!i.chua_kiem_giong })));
      if (p === '/api/am/xoa' && req.method === 'POST') {
        const id = String((await req.json()).id || '').replace(/[^a-z0-9]/g, '');
        const rel = id && await ghJson(env, `/releases/tags/am-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/am-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      if (p === '/que/may.js' || p === '/que/phim.html') {
        const r = await rawFile(env, p === '/que/may.js' ? 'que3d/may.js' : 'que3d/phim.html');
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': (p.endsWith('.js') ? 'text/javascript' : 'text/html') + '; charset=utf-8', 'cache-control': 'private, max-age=60' } });
      }
      // ---------- PHIM KỊCH TÍNH ----------
      let kt = p.match(/^\/kt\/(nhan_vat|kho|do_vat|ghep|may)\.js$/);
      if (kt || p === '/kt/mau.txt' || p === '/kt/mau_ke.txt') {
        const r = await rawFile(env, kt ? `tong_tai/${kt[1]}.js` : p === '/kt/mau_ke.txt' ? 'tong_tai/phim/hon_le_mot_nguoi_ke.txt' : 'tong_tai/phim/trong_sinh_thu.txt');
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': (kt ? 'text/javascript' : 'text/plain') + '; charset=utf-8', 'cache-control': 'private, max-age=60' } });
      }
      kt = p.match(/^\/kt\/nen\/(cu\/)?([a-z0-9_]+\.jpg)$/);
      if (kt) {
        const r = await rawFile(env, `${kt[1] ? 'ke_chuyen' : 'tong_tai'}/nen/${kt[2]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800' } });
      }
      if (p === '/api/kt/tao' && req.method === 'POST') {
        const d = await req.json(), script = String(d.script || '');
        if (script.trim().length < 20) return err('Kịch bản quá ngắn.');
        if (script.length > 45000) return err('Kịch bản quá dài (tối đa khoảng 20 phút). Hãy chia thành nhiều tập.');
        const id = (d.che === 'nhieu_vai' ? 'nv' : '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ id, script, khung: ['doc', 'ngang'].includes(d.khung) ? d.khung : 'ca', nhac: String(d.nhac || 'tram_lang').replace(/[^a-z0-9_]/g, '').slice(0, 50), nhac_vol: 50, giong_ke: String(d.giong_ke || '').replace(/[^\w:.-]/g, '').slice(0, 80), kho_nv: khoNvChon(d.kho_nv), nen: nenChon(d.nen), phu_de: phuDeChon(d.phu_de) });
        const r = await gh(env, `/actions/workflows/${KT_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }) });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      kt = p.match(/^\/api\/kt\/trangthai\/([a-z0-9]+)$/);
      if (kt) return json(await status(env, kt[1], 'kt', KT_WF));
      kt = p.match(/^\/kt\/v\/([a-z0-9]+)(?:\/(tai|bia|bia_ngang|ngang|ngang_tai))?$/);
      if (kt) return videoProxy(req, env, kt[1], kt[2] === 'tai' ? '1' : kt[2] || '', 'kt');
      if (p === '/api/kt/ds') return json(await dsPhim(env, new URL(req.url), 'kt-', i => ({ file_ngang: i.file_ngang, co_doc: i.co_doc, bai: i.bai || '', doc_chua_ro: i.doc_chua_ro || [], cau_mat_tieng: i.cau_mat_tieng || [], chua_kiem_giong: !!i.chua_kiem_giong })));
      if (p === '/api/kt/xoa' && req.method === 'POST') {
        const id = String((await req.json()).id || '').replace(/[^a-z0-9]/g, '');
        const rel = id && await ghJson(env, `/releases/tags/kt-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/kt-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      // ---------- KỂ CHUYỆN (phim người que) ----------
      if (p === '/kc/may_dien.js' || p === '/kc/mau.txt' || p === '/kc/mau_yt.txt' || p === '/kc/mau_chuyen.txt' || p === '/kc/mau_phim.txt' || p === '/kc/mau_phim_lanh.txt' || p === '/kc/cau_lenh_nen.txt' || p === '/kc/tay.ttf' || p === '/kc/chu.ttf' || /^\/kc\/than-(500|700|800)\.otf$/.test(p)) {
        const [f, ct, age] = { '/kc/may_dien.js': ['ke_chuyen/may_dien.js', 'text/javascript; charset=utf-8', 300], '/kc/mau.txt': ['ke_chuyen/MAU_NHIEU_VAI.txt', 'text/plain; charset=utf-8', 300], '/kc/mau_yt.txt': ['ke_chuyen/LANG_TAP_1.txt', 'text/plain; charset=utf-8', 300], '/kc/mau_chuyen.txt': ['ke_chuyen/PHO_TAP_1.txt', 'text/plain; charset=utf-8', 300], '/kc/mau_phim_lanh.txt': ['ke_chuyen/MAU_PHIM_LANH.txt', 'text/plain; charset=utf-8', 300], '/kc/mau_phim.txt': ['ke_chuyen/MAU_NHIEU_VAI.txt', 'text/plain; charset=utf-8', 300], '/kc/cau_lenh_nen.txt': ['ke_chuyen/CAU_LENH_NEN.txt', 'text/plain; charset=utf-8', 300], '/kc/tay.ttf': ['engine/assets/PatrickHand-Regular.ttf', 'font/ttf', 604800], '/kc/chu.ttf': ['engine/assets/fonts/Montserrat.ttf', 'font/ttf', 604800] }[p] || ['ke_chuyen/chu/' + p.slice(4), 'font/otf', 604800];
        const r = await rawFile(env, f);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'private, max-age=' + age } });
      }
      // kho nền của kiểu phim: xem đã có hình nào, tải hình lên, thêm nơi mới, xóa
      if (p === '/api/kc/nen' && req.method === 'GET') {
        const ds = await ghJson(env, '/contents/ke_chuyen/nen') || [];
        const r = await rawFile(env, 'ke_chuyen/nen/_them.json');
        return json({ co: ds.filter(f => /\.jpg$/.test(f.name)).map(f => f.name.slice(0, -4)), them: r.ok ? await r.json().catch(() => []) : [] });
      }
      if (p === '/api/kc/nen' && req.method === 'POST') {
        const b = await req.json();
        const id = String(b.id || '');
        if (!/^[a-z0-9_]{2,40}$/.test(id)) return err('Mã nơi không đúng.');
        const b64 = String(b.b64 || '').replace(/^data:image\/jpeg;base64,/, '');
        if (b64.length < 2000 || b64.length > 9e6 || !/^\/9j\//.test(b64)) return err('Ảnh không đúng dạng JPG hoặc quá nặng.');
        if (b.moi) { // nơi anh tự đặt tên
          const ten = String(b.moi.ten || '').trim().slice(0, 40), tu = String(b.moi.k || '').trim().slice(0, 200), amb = String(b.moi.amb || 'phong').replace(/[^a-z]/g, '');
          if (ten.length < 3) return err('Tên nơi quá ngắn.');
          const cu = await ghJson(env, '/contents/ke_chuyen/nen/_them.json');
          const ds = cu ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(cu.content.replace(/\n/g, '')), c => c.charCodeAt(0)))) : [];
          const r = await gh(env, '/contents/ke_chuyen/nen/_them.json', { method: 'PUT', body: JSON.stringify({ message: `Nền: thêm nơi ${ten}`, content: b64utf8(JSON.stringify([...ds.filter(x => x.id !== id), { id, ten, k: tu, amb }], null, 1)), sha: cu && cu.sha || undefined }) });
          if (!r.ok) return err('Không lưu được tên nơi: ' + r.status, 502);
        }
        const old = await ghJson(env, `/contents/ke_chuyen/nen/${id}.jpg`);
        const r = await gh(env, `/contents/ke_chuyen/nen/${id}.jpg`, { method: 'PUT', body: JSON.stringify({ message: `Nền: ${old ? 'thay' : 'thêm'} ${id}`, content: b64, sha: old && old.sha || undefined }) });
        if (!r.ok) return err('Không lưu được ảnh: ' + r.status, 502);
        return json({ ok: true });
      }
      let k = p.match(/^\/kc\/nen\/([a-z0-9_]+\.jpg)$/);
      if (k) {
        const r = await rawFile(env, `ke_chuyen/nen/${k[1]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=600' } });
      }
      if (p === '/api/kc/tao' && req.method === 'POST') {
        const { script, nhac, nhac_vol, kenh, ghichu, bia, che, khung } = await req.json();
        if (!script || script.trim().length < 20) return err('Kịch bản quá ngắn.');
        if (script.length > 45000) return err('Kịch bản quá dài (tối đa khoảng 20 phút).');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ id, script, nhac: String(nhac || '').replace(/[^a-z0-9_]/g, '').slice(0, 50), nhac_vol: Math.max(0, Math.min(100, Number(nhac_vol ?? 50) || 0)),
          kenh: sachKenh(kenh), ghichu: String(ghichu ?? '').slice(0, 80), che: ['yt','doi','sankhau','phim'].includes(che) ? che : 'nhieu_vai', khung: ['doc', 'ngang', 'ca_hai'].includes(khung) ? khung : 'ca_hai',
          bia: bia ? { k: Number(bia.k) || 0, d1: String(bia.d1 ?? '').slice(0, 60), d2: String(bia.d2 ?? '').slice(0, 60) } : undefined });
        const r = await gh(env, `/actions/workflows/${KC_WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }) });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      k = p.match(/^\/api\/kc\/trangthai\/([a-z0-9]+)$/);
      if (k) return json(await status(env, k[1], 'kc', KC_WF));
      k = p.match(/^\/kc\/v\/([a-z0-9]+)(?:\/(tai|bia|ngang|ngang_tai))?$/);
      if (k) return videoProxy(req, env, k[1], k[2] === 'tai' ? '1' : k[2] || '', 'kc');
      if (p === '/api/kc/ds') return json(await dsPhim(env, new URL(req.url), 'kc-', i => ({ ngang: !!i.file_ngang, khung: i.khung || (i.file_ngang ? 'ca_hai' : 'doc'), che: i.che || 'nhieu_vai', chuong: i.chuong || [] })));
      if (p === '/api/kc/xoa' && req.method === 'POST') {
        const id = String((await req.json()).id || '').replace(/[^a-z0-9]/g, '');
        const rel = id && await ghJson(env, `/releases/tags/kc-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/kc-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      if (p === '/api/kho') return json({ ...(await khoData(env)), ai: !!env.CLAUDE_KEY, link: !!env.SUPADATA_KEY });
      let m = p.match(/^\/img\/a\/anh_rieng\/([a-z0-9_]+)\/([a-z0-9_]+\.(jpe?g|png|webp))$/i);
      if (m) {
        const r = await rawFile(env, `engine/assets/anh_rieng/${m[1]}/${m[2]}`);
        if (!r.ok) return new Response('Không có ảnh', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': m[3].toLowerCase() === 'png' ? 'image/png' : 'image/jpeg', 'cache-control': 'private, max-age=604800' } });
      }
      if (p === '/api/anh-rieng' && req.method === 'POST') {
        const { boAnh, name, b64 } = await req.json();
        const sid = String(boAnh || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40);
        const nm = String(name || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40);
        if (!sid || !nm || !b64) return err('Thiếu mã, tên ảnh hoặc ảnh.');
        const path = `engine/assets/anh_rieng/${sid}/${nm}.jpg`;
        const old = await ghJson(env, `/contents/${path}`);
        const r = await gh(env, `/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message: `Ảnh ${sid}: ${nm}`, content: b64, sha: old && old.sha }) });
        if (!r.ok) return err('Không lưu được ảnh: ' + r.status, 500);
        KHO_MEMO = null;
        return json({ ok: true, file: `${nm}.jpg` });
      }
      // ---------- nhạc nền: danh sách, nghe thử, tải nhạc của mình lên ----------
      if (p === '/api/nhac' && req.method === 'GET') {
        const [dir, ds] = await Promise.all([ghJson(env, '/contents/engine/assets/nhac'), rawFile(env, 'engine/assets/nhac/_danh_sach.json')]);
        const meta = ds.ok ? await ds.json().catch(() => ({})) : {};
        const files = (dir || []).map(f => f.name).filter(n => /\.(m4a|mp3|aac|wav|ogg)$/i.test(n));
        const list = files.map(f => { const k = f.replace(/\.[^.]+$/, ''); const m = meta[k] || {}; return { key: k, file: f, ten: m.ten || k.replace(/_/g, ' '), mo_ta: m.mo_ta || 'Nhạc tải lên', tu_soan: !!m.tu_soan }; })
          .sort((a, b) => (b.tu_soan - a.tu_soan) || (a.key === 'nhe_nhang' ? -1 : 0));
        return json({ list });
      }
      m = p.match(/^\/a\/nhac\/([a-z0-9_]+\.(m4a|mp3|aac|wav|ogg))$/i);
      if (m) {
        const r = await rawFile(env, `engine/assets/nhac/${m[1]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        const ct = { m4a: 'audio/mp4', mp3: 'audio/mpeg', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg' }[m[2].toLowerCase()];
        return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'private, max-age=86400' } });
      }
      if (p === '/api/nhac' && req.method === 'POST') {
        const b = await req.json();
        const ext = String(b.ext || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!['m4a', 'mp3', 'aac', 'wav', 'ogg'].includes(ext)) return err('Chỉ nhận file nhạc mp3, m4a, aac, wav, ogg.');
        const ten = String(b.ten || '').trim().slice(0, 50);
        const key = 'tl_' + ten.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
        if (key === 'tl_') return err('Đặt tên cho bài nhạc.');
        if (!b.b64 || b.b64.length > 20e6) return err('File trống hoặc quá lớn (tối đa khoảng 14 MB).');
        let r = await gh(env, `/contents/engine/assets/nhac/${key}.${ext}`, { method: 'PUT', body: JSON.stringify({ message: `Nhạc nền: thêm ${ten}`, content: b.b64 }) });
        if (!r.ok) return err('Không lưu được nhạc: ' + r.status, 500);
        const cur = await ghJson(env, '/contents/engine/assets/nhac/_danh_sach.json');
        const meta = cur ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(cur.content.replace(/\n/g, '')), c => c.charCodeAt(0)))) : {};
        meta[key] = { ten, mo_ta: String(b.nguon || 'Nhạc tải lên').slice(0, 120) };
        await gh(env, '/contents/engine/assets/nhac/_danh_sach.json', { method: 'PUT', body: JSON.stringify({ message: `Nhạc nền: ghi tên ${ten}`, content: b64utf8(JSON.stringify(meta, null, 1)), sha: cur && cur.sha }) });
        return json({ ok: true, key });
      }
      // ---------- kho hình: thêm ảnh (1 hình hoặc lưới 2x2), xoá ảnh, xem ảnh đang xử lý ----------
      if (p === '/api/kho-them' && req.method === 'POST') {
        const b = await req.json();
        const ext = String(b.ext || 'png').toLowerCase().replace(/[^a-z]/g, '');
        if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return err('Chỉ nhận ảnh png, jpg, webp.');
        const names = (Array.isArray(b.names) ? b.names : []).map(x => String(x || '').trim().slice(0, 60));
        if (!b.b64) return err('Chưa có ảnh.');
        if (b.b64.length > 14e6) return err('Ảnh quá lớn (tối đa khoảng 10 MB).');
        if (!names.some(x => x && x !== '-')) return err('Hãy đặt tên cho hình (VD: quán cà phê).');
        const tu_khoa = (Array.isArray(b.tu_khoa) ? b.tu_khoa : []).map(a => (Array.isArray(a) ? a : String(a || '').split(',')).map(x => String(x).trim()).filter(Boolean).slice(0, 8));
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const meta = { names, grid: !!b.grid, tu_khoa };
        // ghi file mô tả trước, ảnh sau (ảnh lên mới chạy xử lý)
        let r = await gh(env, `/contents/engine/assets/kho_moi/${id}.json`, { method: 'PUT', body: JSON.stringify({ message: `Kho: mô tả ${id}`, content: b64utf8(JSON.stringify(meta)) }) });
        if (!r.ok) return err('Không lưu được: ' + r.status, 500);
        r = await gh(env, `/contents/engine/assets/kho_moi/${id}.${ext}`, { method: 'PUT', body: JSON.stringify({ message: `Kho: thêm ${names.filter(x => x && x !== '-').join(', ')}`, content: b.b64 }) });
        if (!r.ok) return err('Không lưu được ảnh: ' + r.status, 500);
        KHO_MEMO = null;
        return json({ ok: true, id });
      }
      // ---------- ô chưa có hình hợp: AI chọn trong kho hoặc chọn đồ vật để trang tự ghép; hình ghép lưu thẳng vào kho ----------
      if (p === '/api/kho-chon' && req.method === 'POST') {
        const lenh = String((await req.json()).lenh || '');
        if (lenh.length < 200 || lenh.length > 40000) return err('Câu lệnh chọn hình không hợp lệ.');
        if (!env.AI) return err('Chưa bật máy tự chọn hình.', 503);
        const { t, loi } = await goiAI(env, lenh, x => /^\W*Ô\s*\d+\s*[:=]/imu.test(x));
        return t ? json({ ok: true, chon: t }) : err('Máy chọn hình đang bận hoặc hết lượt miễn phí hôm nay (' + loi + ').', 503);
      }
      if (p === '/api/kho-ve' && req.method === 'POST') {
        const b = await req.json(), nm = String(b.name || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 60), im = String(b.b64 || '');
        if (!/^ve_[a-z0-9]/.test(nm) || !im.startsWith('iVBOR')) return err('Hình không hợp lệ.');
        if (im.length > 4e6) return err('Hình quá lớn.');
        const path = `/contents/engine/assets/kho/${nm}.png`, old = await ghJson(env, path);
        if (!old) {
          const r = await gh(env, path, { method: 'PUT', body: JSON.stringify({ message: `Kho: máy vẽ ${nm}`, content: im }) });
          if (!r.ok) return err('Không lưu được hình: ' + r.status, 500);
          for (let k = 0; k < 3; k++) {          // hai người cùng ghi thì đọc lại rồi ghi tiếp
            const mj = await ghJson(env, '/contents/engine/assets/kho/_tu_khoa.json'); if (!mj) break;
            const meta = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(mj.content.replace(/\n/g, '')), c => c.charCodeAt(0))));
            meta[nm] = { ten: String(b.ten || nm).slice(0, 80), tu_khoa: (Array.isArray(b.tu_khoa) ? b.tu_khoa : []).map(x => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 8), may_ve: 1 };
            if ((await gh(env, '/contents/engine/assets/kho/_tu_khoa.json', { method: 'PUT', body: JSON.stringify({ message: `Kho: từ khoá ${nm}`, content: b64utf8(JSON.stringify(meta, null, 1)), sha: mj.sha }) })).ok) break;
          }
        }
        KHO_MEMO = null;
        return json({ ok: true, name: nm });
      }
      if (p === '/api/kho-cho') {
        const list = await ghJson(env, '/contents/engine/assets/kho_moi') || [];
        return json({ n: list.filter(f => /\.(png|jpe?g|webp)$/i.test(f.name)).length });
      }
      if (p === '/api/kho-xoa' && req.method === 'POST') {
        const { name } = await req.json();
        const nm = String(name || '').replace(/[^a-z0-9_]/g, '');
        const cur = await ghJson(env, `/contents/engine/assets/kho/${nm}.png`);
        if (!cur) return err('Không thấy hình này.', 404);
        await gh(env, `/contents/engine/assets/kho/${nm}.png`, { method: 'DELETE', body: JSON.stringify({ message: `Kho: xoá ${nm}`, sha: cur.sha }) });
        const mj = await ghJson(env, '/contents/engine/assets/kho/_tu_khoa.json');
        if (mj) {
          const meta = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(mj.content.replace(/\n/g, '')), c => c.charCodeAt(0))));
          if (meta[nm]) {
            delete meta[nm];
            await gh(env, '/contents/engine/assets/kho/_tu_khoa.json', { method: 'PUT', body: JSON.stringify({ message: `Kho: xoá từ khoá ${nm}`, content: b64utf8(JSON.stringify(meta, null, 1)), sha: mj.sha }) });
          }
        }
        KHO_MEMO = null;
        return json({ ok: true });
      }
      m = p.match(/^\/img\/kho\/([a-z0-9_]+)\.png$/);
      if (m) {
        const r = await rawFile(env, `engine/assets/kho/${m[1]}.png`);
        if (!r.ok) return new Response('Không có hình', { status: 404 });
        return new Response(r.body, { headers: { 'content-type': 'image/png', 'cache-control': 'private, max-age=604800' } });
      }
      if (p === '/api/giong/edge' && req.method === 'GET') {
        try {
          const mp3 = await edgeNgheThu(url.searchParams.get('g') === 'nam' ? 'nam' : 'nu');
          return new Response(mp3, { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'private, max-age=86400' } });
        } catch (e) { return err('Không lấy được giọng Edge: ' + (e.message || e), 502); }
      }
      if (p === '/api/giong' && req.method === 'GET') {
        const [rels, dir] = await Promise.all([ghJson(env, '/releases?per_page=100'), ghJson(env, '/contents/engine/assets/giong')]);
        let voices = [];
        for (const r of rels || []) {
          let info = {}; try { info = JSON.parse(r.body || '{}'); } catch (e) { /* bỏ qua */ }
          if (Array.isArray(info.voices) && info.voices.length) { voices = info.voices; break; }
        }
        const clones = (dir || []).map(f => f.name).filter(n => /\.(wav|mp3|m4a|aac|ogg|webm|mp4)$/i.test(n));
        return json({ voices, clones });
      }
      if (p === '/api/giong' && req.method === 'POST') {
        const { name, b64, ext } = await req.json();
        const safe = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
          .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
        const e = String(ext || 'm4a').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!safe || !b64) return err('Thiếu tên hoặc file ghi âm.');
        if (b64.length > 6_000_000) return err('File quá lớn, hãy ghi âm 10–15 giây thôi.');
        const path = `engine/assets/giong/${safe}.${e}`;
        const old = await ghJson(env, `/contents/${path}`);
        const r = await gh(env, `/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message: 'Giọng mẫu: ' + safe, content: b64, sha: old && old.sha }) });
        if (!r.ok) return err('Không lưu được giọng: ' + r.status, 500);
        return json({ ok: true, file: `${safe}.${e}` });
      }
      if (p === '/api/giong/xoa' && req.method === 'POST') {
        const { file } = await req.json().catch(() => ({}));
        const ten = String(file || '').split('/').pop();
        if (!/^[a-z0-9_.-]+\.(wav|mp3|m4a|aac|ogg|webm)$/i.test(ten)) return err('File giọng không hợp lệ.');
        const cur = await ghJson(env, `/contents/engine/assets/giong/${ten}`);
        if (!cur || !cur.sha) return err('Không thấy giọng này trong kho.', 404);
        const r = await gh(env, `/contents/engine/assets/giong/${ten}`, { method: 'DELETE', body: JSON.stringify({ message: 'Kho giọng: xóa ' + ten, sha: cur.sha }) });
        if (!r.ok) return err('Không xóa được: ' + r.status, 500);
        return json({ ok: true });
      }
      let kg = p.match(/^\/kho-giong\/mau\/([a-zA-Z0-9_.-]+\.(?:wav|mp3|m4a|aac|ogg|webm))$/i);
      if (kg) {
        const r = await rawFile(env, `engine/assets/giong/${kg[1]}`);
        if (!r.ok) return new Response('Không có', { status: 404 });
        const ct = { wav: 'audio/wav', mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', webm: 'audio/webm' }[kg[1].split('.').pop().toLowerCase()] || 'audio/mpeg';
        return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'private, max-age=3600' } });
      }


      // Mô tả nhân vật cho prompt ảnh: rút giới/tóc/trang phục/phụ kiện từ config vai
      // (tong_tai/kho.js), dàn người que (que3d/may.js) hoặc bản ghép đã lưu, dịch sang
      // tiếng Anh để Claude + máy sinh ảnh giữ cùng một nhân vật ở mọi Ô.
      const MAU_TEN = [[0,0,0,'black'],[255,255,255,'white'],[128,128,128,'gray'],[122,22,34,'deep red'],[195,40,58,'red'],
        [224,123,57,'orange'],[242,193,78,'yellow'],[91,143,106,'green'],[47,98,176,'blue'],[31,39,57,'dark navy'],
        [58,36,24,'dark brown'],[201,138,58,'light brown'],[232,200,119,'gold'],[244,241,234,'cream'],[255,127,165,'pink'],
        [122,79,163,'purple'],[47,111,115,'teal'],[169,165,157,'silver gray']];
      const mauTen = hex => { const m = String(hex || '').match(/^#([0-9a-f]{6})$/i); if (!m) return '';
        const [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
        return MAU_TEN.map(([R, G, B, t]) => [(r-R)**2 + (g-G)**2 + (b-B)**2, t]).sort((a, b) => a[0] - b[0])[0][1]; };
      const TOC_TEN = { nguoc: 'slicked-back hair', roi: 'messy hair', nam: 'short neat hair', bui: 'hair in a bun',
        bob: 'bob haircut', duoi: 'ponytail', cua: 'buzz cut', dai: 'long hair', xoan: 'curly hair', hoi: 'balding hair',
        haibim: 'two braids', haibui: 'two buns', vuot: 'swept-back hair', phuong: 'traditional royal hairstyle',
        non: 'conical hat', mu: 'hat', trum: 'headscarf', troc: 'shaved head', vua: 'crown' };
      const DO_TEN = { vest: 'tailored suit', vestmo: 'open blazer outfit', vestno: 'tuxedo with bow tie',
        somivay: 'blouse and pencil skirt', hoodie: 'hoodie', blouse: 'doctor coat', tapde: 'apron outfit',
        dam: 'dress', nut: 'button-up outfit', bao: 'work uniform', dai: 'ao dai', giap: 'armor', hoa: 'floral outfit',
        linh: 'soldier uniform', long: 'fur-trimmed robe', tau: 'traditional Chinese-style outfit' };
      const CAM_TEN = { ly_ruou: 'wine glass', cap: 'briefcase', ho_so: 'folder of documents', dien_thoai: 'phone',
        may_tinh: 'calculator', khay_banh: 'tray of cakes', khay_cafe: 'coffee tray', hop_hang: 'delivery box',
        em_be: 'baby', hoa: 'bouquet', sach: 'book', kiem: 'sword', quat: 'fan', tui_xach: 'handbag',
        the_tien: 'bank card', micro: 'microphone', gio: 'basket', keo: 'scissors', bua: 'hammer', co_le: 'wrench' };
      function moTaCfg(cfg, nu) {
        if (!cfg || typeof cfg !== 'object') return '';
        const p = [nu || cfg.nu ? 'a Vietnamese woman' : 'a Vietnamese man'];
        if (cfg.toc && TOC_TEN[cfg.toc]) p.push((mauTen(cfg.mau) ? mauTen(cfg.mau) + ' ' : '') + TOC_TEN[cfg.toc]);
        if (cfg.do && DO_TEN[cfg.do]) p.push('wearing a ' + (mauTen(cfg.ao) ? mauTen(cfg.ao) + ' ' : '') + DO_TEN[cfg.do]);
        else if (cfg.ao) p.push('wearing a ' + mauTen(cfg.ao) + ' top');
        if (cfg.vay) p.push(mauTen(cfg.vay) + ' skirt');
        if (cfg.quan) p.push(mauTen(cfg.quan) + ' trousers');
        if (cfg.cavat) p.push(mauTen(cfg.cavat) + ' tie');
        if (cfg.khanTui) p.push(mauTen(cfg.khanTui) + ' pocket square');
        if (cfg.kinh) p.push('glasses');
        if (cfg.kinhden) p.push('black sunglasses');
        if (cfg.the) p.push('employee ID badge');
        if (cfg.khuyen) p.push(mauTen(cfg.khuyen) + ' earrings');
        if (cfg.dongho) p.push('wristwatch');
        if (cfg.got) p.push('high heels');
        if (cfg.son) p.push(mauTen(cfg.son) + ' lipstick');
        if (cfg.rau) p.push('beard');
        if (cfg.ria) p.push('mustache');
        if (cfg.tai) p.push('earpiece');
        if (cfg.camDo && CAM_TEN[cfg.camDo]) p.push('holding a ' + CAM_TEN[cfg.camDo]);
        return p.join(', ');
      }
      async function moTaNhanVat(env, ds) {
        const out = [];
        let khoTxt = '', queTxt = '';
        for (const nv of (Array.isArray(ds) ? ds : []).slice(0, 2)) {
          const ten = String(nv.ten || '').slice(0, 60), ma = String(nv.ma || '').replace(/[^a-z0-9_]/g, '');
          let mo = '';
          const g = ghepSach(nv.ghep);
          if (g) mo = moTaCfg(g.cfg, g.nu);
          if (!mo && ma && !ma.startsWith('que_')) {
            if (!khoTxt) { const r = await rawFile(env, 'tong_tai/kho.js'); khoTxt = r.ok ? await r.text() : ''; }
            const m = khoTxt.match(new RegExp("\\['" + ma + "',\\s*'[^']*',\\s*(\\{[^}]*\\})"));
            if (m) { const cfg = {}; for (const f of m[1].matchAll(/(\w+):\s*(?:'([^']*)'|([0-9.]+))/g)) cfg[f[1]] = f[2] !== undefined ? f[2] : +f[3]; mo = moTaCfg(cfg); }
          }
          if (!mo && ma.startsWith('que_')) {
            if (!queTxt) { const r = await rawFile(env, 'que3d/may.js'); queTxt = r.ok ? await r.text() : ''; }
            const m = queTxt.match(new RegExp("\\['" + ma + "',\\s*'[^']*',\\s*'([^']*)',\\s*([01])"));
            if (m) mo = (m[2] === '1' ? 'a Vietnamese woman' : 'a Vietnamese man') + ' playing the role: ' + m[1];
          }
          if (!mo) mo = 'a Vietnamese adult' + (nv.vai ? ' playing the role: ' + String(nv.vai).slice(0, 80) : '');
          out.push({ ten, mo });
        }
        return out;
      }
      if (p === '/api/prompt-anh' && req.method === 'POST') {
        try {
          const d = await req.json().catch(() => ({}));
          const cells = (Array.isArray(d.cells) ? d.cells : []).slice(0, 40).map(c => ({
            big: String(c.big || '').slice(0, 200), small: String(c.small || '').slice(0, 200), say: String(c.say || '').slice(0, 600) }));
          if (!cells.length) return err('Chưa có Ô nào để viết prompt ảnh.');
          const nhanVat = await moTaNhanVat(env, d.nhanVat);
          const sheet = nhanVat.map((n, i) => `Character ${i + 1} (${n.ten}): ${n.mo}`).join('; ');
          const LOAI_ANH = { bia: 'Vertical movie poster composition, dramatic main subject large in frame, space at top, no text.', nen: 'Empty background scene only, no people, no characters, wide establishing shot suitable as a film backdrop.', nhanvat: 'Full-body character portrait, single character standing, plain warm background, character sheet style.', canh: 'One vivid film scene with the characters acting in the setting.', minhhoa: 'One vivid illustration matching the content.' };
          // Vật thể chính rút nguyên văn từ câu thoại: prompt thiếu vật này thì gắn thêm,
          // tránh FLUX vẽ trừu tượng (quả cầu pha lê cho ô máy gập).
          const kd = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
          const VAT_THE = [
            [/may gap|xiaomi|flip|clamshell/, 'a foldable flip smartphone, half-open clamshell phone with a small outer screen', /foldable|flip phone|clamshell/],
            [/man hinh ngoai/, 'a foldable flip smartphone showing its small outer cover screen with a selfie preview', /outer (cover )?screen|cover screen/],
            [/dien thoai|smartphone/, 'a smartphone held in hand, screen facing the viewer', /smartphone|phone/],
            [/selfie|chup anh/, 'a person taking a selfie with a smartphone front camera', /selfie|front camera/],
            [/man hinh/, 'a bright smartphone screen close-up', /screen/],
            [/mo hop|unbox/, 'hands unboxing a new product box on a table', /unbox|box/],
            [/pin|sac /, 'a smartphone charging cable plugged in with a battery icon shape', /charg|battery/],
            [/camera|may anh/, 'a camera lens close-up', /camera/],
            [/tai nghe/, 'wireless earbuds and headphones', /earbud|headphone/],
            [/laptop|may tinh/, 'a laptop computer on a desk', /laptop|computer/],
            [/dong ho/, 'a smartwatch on a wrist', /smartwatch|watch/],
            [/tien|gia|dang tien|chi phi|tiet kiem|luong/, 'Vietnamese banknotes and coins on a table', /banknote|money|cash|coin/],
            [/xe may/, 'a motorbike on a Vietnamese street', /motorbike|motorcycle/],
            [/o to|xe hoi/, 'a car on a city street', /\bcar\b/],
            [/benh vien|bac si|kham benh/, 'a doctor in a hospital room', /doctor|hospital/],
            [/dam cuoi|le cuoi|co dau/, 'a bride and groom at a wedding', /bride|wedding/],
            [/nhan cuoi|chiec nhan/, 'a gold wedding ring in an open box', /ring/],
            [/cho |sieu thi|mua sam/, 'a busy Vietnamese market stall with goods', /market|shop/],
            [/ca phe|tra sua/, 'a cup of Vietnamese iced coffee on a cafe table', /coffee|cafe/],
            [/cong ty|van phong|di lam/, 'people working at desks in an office', /office|desk/],
            [/gia dinh|bo me|con cai/, 'a Vietnamese family together at home', /family/],
            [/cho |meo /, 'a pet dog and cat at home', /dog|cat/],
            [/nau an|nau com|bep/, 'a person cooking in a home kitchen', /cook|kitchen/],
            [/mua |ngap/, 'heavy rain on a flooded street with umbrellas', /rain|flood/],
            [/bien|bai bien/, 'a sunny beach with waves and palm trees', /beach|sea/],
            [/sinh nhat|banh kem/, 'a birthday cake with candles', /birthday cake|cake/],
            [/qua tang|hop qua/, 'a wrapped gift box with a ribbon', /gift/],
          ];
          const vatThe = c => { const t = kd(c.big + ' ' + c.small + ' ' + c.say); const hit = VAT_THE.filter(([rx]) => rx.test(t)); return hit.slice(0, 2).map(([, en, check]) => ({ en, check })); };
          const system = 'You write image-generation prompts. Image type: ' + (LOAI_ANH[d.loai] || LOAI_ANH.minhhoa) + ' Reply with ONLY a JSON array of strings, one prompt per cell, same order. Each prompt in English, one vivid scene matching exactly that cell content and the overall topic, consistent style: warm hand-drawn cartoon illustration, brown outlines, cel shading, adult everyday Vietnamese people, clear main subject centered, plain warm background. No text, no letters, no numbers, no watermark, no logo in the image. No students or school unless the cell content is explicitly about school. CRITICAL: name the literal main object or action from the narration as the first subject of the prompt (for example a foldable flip smartphone for a flip phone review). Never replace a concrete object with an abstract symbol: no glowing orb, no crystal ball, no neon sphere, no abstract light, unless the narration explicitly mentions one.' +
            (nhanVat.length ? ' The SAME main character(s) must appear in every image with the exact same face, hairstyle and outfit described in the character sheet; only the setting, action and facial expression change per cell. Repeat each character description word for word in every prompt. If a cell is purely about an object or product, show the character holding or using it.' : '');
          const user = 'Topic: ' + String(d.topic || '').slice(0, 500) +
            (nhanVat.length ? '\nCharacter sheet (same in every image): ' + sheet : '') +
            '\nCells:\n' + cells.map((c, i) => `${i + 1}. Headline: ${c.big} | ${c.small}\nNarration: ${c.say}`).join('\n');
          const r = await claudeCall(env, { system, user, maxTokens: 2500, traCuu: false });
          const m = r.text.match(/\[[\s\S]*\]/);
          const prompts = m ? JSON.parse(m[0]) : null;
          if (!Array.isArray(prompts) || prompts.length !== cells.length) return err('Claude trả prompt ảnh không đúng dạng, bấm lại.', 502);
          // Gắn nguyên văn mô tả nhân vật vào cuối mỗi prompt để mọi Ô cùng một nhân vật,
          // kể cả khi Claude viết tắt.
          const duoi = nhanVat.length ? ' Same character(s) in every image: ' + sheet + '. Same face, hairstyle and outfit; only setting, action and expression change.' : '';
          const promptsSach = prompts.map((x, i) => {
            let p = String(x).slice(0, 700);
            // Kiểm tra vật thể chính: thiếu thì đặt vật thể lên đầu prompt.
            const thieu = vatThe(cells[i]).filter(v => !v.check.test(p.toLowerCase()));
            if (thieu.length) p = thieu.map(v => v.en).join(', ') + ', ' + p;
            const noiTruuTuong = /qua cau|pha le|neon|truu tuong/.test(kd(cells[i].big + ' ' + cells[i].say));
            if (!noiTruuTuong) {
              p = p.replace(/[^,.]*(glowing (crystal )?orb|crystal (ball|orb)|neon (sphere|orb|light)|abstract( sphere| light| orb)?)[^,.]*[,.]?/gi, '').replace(/\s{2,}/g, ' ').trim();
              p = p.replace(/[,\s]+$/, ''); p += '. Literal concrete subject only, no abstract glowing orb, no crystal ball, no neon sphere, no abstract light shapes.';
            }
            return (p + duoi).slice(0, 1200);
          });
          return json({ ok: true, prompts: promptsSach, nhanVat, usage: r.usage });
        } catch (e) { return err(e.message || String(e), e.status || 502); }
      }
      // Tạo ảnh theo nội dung: Workers AI FLUX.1 schnell qua binding AI sẵn có (miễn phí
      // 10.000 neurons/ngày, khoảng 57 ảnh 1024px, không logo/watermark). AI lỗi/hết lượt
      // thì dự phòng tìm ảnh CC trên Openverse theo từ khóa rút từ prompt, kèm nguồn/giấy phép.
      if (p === '/api/anh-content' && req.method === 'POST') {
        const d = await req.json().catch(() => ({}));
        const prompt = String(d.prompt || '').slice(0, 900);
        if (!prompt) return err('Thiếu prompt ảnh.');
        let loiAI = '';
        if (env.AI) {
          try {
            const r = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt, steps: 4 });
            if (r && r.image) return json({ ok: true, b64: r.image, nguon: 'Workers AI · FLUX.1 schnell', giay_phep: 'Ảnh AI sinh riêng, không logo' });
            loiAI = 'AI không trả ảnh';
          } catch (e) { loiAI = String(e && e.message || e).slice(0, 160); }
        } else loiAI = 'Chưa bật binding AI';
        try {
          const q = prompt.replace(/warm hand-drawn cartoon illustration|brown outlines|cel shading|plain warm background|no text|no letters|no numbers|no watermark|no logo/gi, '')
            .replace(/[^a-zA-Z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2).slice(0, 5).join(' ');
          const { items } = await timAnhNen(env, q || prompt.slice(0, 60), 'openverse', 1);
          for (const it of items.slice(0, 6)) {
            const r = await fetch(it.anh, { headers: { 'user-agent': 'rae-video (xuong video ca nhan)' } });
            if (!r.ok || !(r.headers.get('content-type') || '').includes('image')) continue;
            const buf = new Uint8Array(await r.arrayBuffer());
            if (buf.length < 5000 || buf.length > 8000000) continue;
            let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
            return json({ ok: true, b64: btoa(bin), nguon: 'Openverse · ' + (it.tac_gia || 'không rõ tác giả'),
              giay_phep: it.giay_phep, trang_nguon: it.trang_nguon, du_phong: loiAI });
          }
          return err('Máy sinh ảnh AI đang lỗi (' + loiAI + ') và Openverse không có ảnh CC khớp. Chờ rồi bấm lại.', 503);
        } catch (e) { return err('Máy sinh ảnh AI đang lỗi (' + loiAI + '); dự phòng Openverse cũng lỗi: ' + (e.message || e), e.status || 503); }
      }
      if (p === '/api/claude' && req.method === 'POST') {
        try { return json(await claudeTask(env, await req.json().catch(() => ({})))); }
        catch (e) { return err(e.message || String(e), e.status || 502); }
      }
      if (p === '/api/viet' && req.method === 'POST') {   // tương thích trang Vẽ tay cũ
        const { system, user } = await req.json().catch(() => ({}));
        if (!system || !user) return err('Thiếu nội dung.');
        try {
          const sys = String(system).slice(0, 20000) + '\nKhông ghi @tên_hình cho Ô nội dung: ảnh tạo riêng theo nội dung sau.' +
            '\n\nTrả kịch bản (kể cả phần KIỂM TRA) trong MỘT khối ``` duy nhất.';
          return json(await claudeCall(env, { system: sys, user: String(user).slice(0, 20000), maxTokens: 12000, traCuu: true }));
        } catch (e) { return err(e.message || String(e), e.status || 502); }
      }
      if (p === '/api/nghethu' && req.method === 'GET') {
        const rel = await ghJson(env, '/releases/tags/giong-mau');
        if (!rel) {
          const runs = await ghJson(env, '/actions/workflows/nghe-thu.yml/runs?per_page=1');
          const run = runs && runs.workflow_runs && runs.workflow_runs[0];
          return json({ items: [], running: !!(run && run.status !== 'completed'), at: null });
        }
        const meta = (rel.assets || []).find(a => a.name === 'giong.json');
        let list = [];
        if (meta) {
          const r = await gh(env, `/releases/assets/${meta.id}`, { headers: { accept: 'application/octet-stream' } });
          try { list = await r.json(); } catch (e) { list = []; }
        }
        const ids = Object.fromEntries((rel.assets || []).map(a => [a.name, a.id]));
        const runs = await ghJson(env, '/actions/workflows/nghe-thu.yml/runs?per_page=1');
        const run = runs && runs.workflow_runs && runs.workflow_runs[0];
        return json({ items: list.filter(x => ids[x.file]).map(x => ({ label: x.label, id: ids[x.file] })), at: rel.created_at,
          running: !!(run && run.status !== 'completed') });
      }
      if (p === '/api/nghethu' && req.method === 'POST') {
        const r = await gh(env, '/actions/workflows/nghe-thu.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main' }) });
        if (!r.ok) return err('GitHub không nhận lệnh (' + r.status + ')', 502);
        return json({ ok: true });
      }
      m = p.match(/^\/a\/giong\/(\d+)$/);
      if (m) {
        const r = await gh(env, `/releases/assets/${m[1]}`, { headers: { accept: 'application/octet-stream' }, redirect: 'manual' });
        const loc = r.headers.get('location');
        const range = req.headers.get('range');
        const src = loc ? await fetch(loc, { headers: range ? { range } : {} }) : r;
        const h = new Headers({ 'content-type': 'audio/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400' });
        for (const k of ['content-length', 'content-range']) { const v = src.headers.get(k); if (v) h.set(k, v); }
        return new Response(src.body, { status: src.status === 206 ? 206 : 200, headers: h });
      }
      if (p === '/api/chep-loi' && req.method === 'POST') {
        const { url } = await req.json();
        const link = String(url || '').trim();
        if (!/^https?:\/\/([a-z0-9-]+\.)*(tiktok\.com|facebook\.com|fb\.watch|youtube\.com|youtu\.be|instagram\.com)\//i.test(link))
          return err('Hãy dán link video TikTok, Facebook, YouTube hoặc Instagram.');
        if (!env.SUPADATA_KEY) return err('Chưa gắn khoá lấy lời video (SUPADATA_KEY). Tạm thời anh tự dán lời video vào ô bên dưới (hoặc nhờ Claude trong chat chép lời từ file video).');
        try { return json(await getTranscript(env, link)); } catch (e) { return err(String(e.message || e), 502); }
      }
      m = p.match(/^\/api\/chep-loi\/([A-Za-z0-9_-]{4,80})$/);
      if (m) {
        if (!env.SUPADATA_KEY) return err('Chưa gắn khoá lấy lời video.');
        try { return json(await hoiTranscript(env, m[1])); } catch (e) { return err(String(e.message || e), 422); }
      }
      if (p === '/api/phatam' && req.method === 'GET') return json((await phatAm(env)).map);
      if (p === '/api/phatam' && req.method === 'POST') {
        const body = await req.json();
        const { map, sha } = await phatAm(env);
        for (const [k, v] of Object.entries(body.add || {})) {
          const kk = String(k).trim(), vv = String(v).trim();
          if (kk && vv) map[kk] = vv;
        }
        for (const k of body.remove || []) delete map[k];
        const r = await gh(env, '/contents/engine/phat_am.json', {
          method: 'PUT',
          body: JSON.stringify({ message: 'Từ điển phát âm: cập nhật', content: b64utf8(JSON.stringify(map, null, 2) + '\n'), sha }),
        });
        if (!r.ok) return err('Không lưu được từ điển: ' + r.status, 500);
        return json({ ok: true, map });
      }
      if (p === '/api/tao' && req.method === 'POST') {
        const { script, voice, phone, cta, nhac, nhac_vol, mau } = await req.json();
        if (!script || script.trim().length < 20) return err('Kịch bản quá ngắn.');
        if (script.length > 60000) return err('Kịch bản quá dài (tối đa khoảng 15 phút).');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const job = JSON.stringify({ id, script, voice: voice || 'auto:nam', phone: String(phone || '').slice(0, 60), cta: cta !== false,
          nhac: String(nhac ?? 'nhe_nhang').replace(/[^a-z0-9_]/g, '').slice(0, 50) || 'tat', nhac_vol: Math.max(0, Math.min(100, Number(nhac_vol ?? 50) || 0)),
          mau: mau === 'het' ? 'het' : 'it' });
        const r = await gh(env, `/actions/workflows/${WF}/dispatches`, {
          method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { job_id: id, job } }),
        });
        if (!r.ok) return err('GitHub không nhận lệnh dựng (' + r.status + '): ' + (await r.text()).slice(0, 200), 502);
        return json({ ok: true, id });
      }
      m = p.match(/^\/api\/trangthai\/([a-z0-9]+)$/);
      if (m) return json(await status(env, m[1]));
      m = p.match(/^\/v\/([a-z0-9]+)(?:\/(tai|bia))?$/);
      if (m) return videoProxy(req, env, m[1], m[2] === 'tai' ? '1' : (m[2] === 'bia' ? 'bia' : ''));
      if (p === '/api/ds') return json(await dsPhim(env, new URL(req.url), 'job-', i => ({})));
      if (p === '/api/xoa' && req.method === 'POST') {
        const { id } = await req.json();
        const rel = await ghJson(env, `/releases/tags/job-${id}`);
        if (rel) {
          await gh(env, `/releases/${rel.id}`, { method: 'DELETE' });
          await gh(env, `/git/refs/tags/job-${id}`, { method: 'DELETE' });
        }
        return json({ ok: true });
      }
      return err('Không tìm thấy', 404);
    } catch (e) {
      return err('Lỗi máy chủ: ' + (e && e.message || e), 500);
    }
  },
};
