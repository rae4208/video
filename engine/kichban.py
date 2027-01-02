# -*- coding: utf-8 -*-
"""Đọc kịch bản và tự chọn hình trong kho.

Kịch bản (mỗi Ô cách nhau 1 dòng trống):

    TIÊU ĐỀ: Máy gập này có đáng tiền?
    NGUỒN: Trải nghiệm hai tuần

    MÁY GẬP | đáng tiền không?
    Mình dùng hai tuần rồi, giờ nói thật luôn cho bạn nghe.

    1. Màn hình ngoài | tiện
    Một: xem tin nhắn, chụp selfie không cần mở máy lên.

Dòng đầu của Ô = chữ viết lên bảng ("chữ to | chữ nhỏ"). Các dòng sau = lời đọc.
Thêm @ten_hinh để tự chọn hình, @logo cho Ô kết (logo + lời kêu gọi).
"""
import json, os, re, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
KHO = os.path.join(HERE, 'assets', 'kho')

META = {'tieu de': 'title', 'nguon': 'source', 'giong': 'voice', 'bo anh': 'bo_anh'}
ITEM_RX = re.compile(r'^\s*(?:[-•✓✔+*●▪◦·]|\u2013)\s+')                # dòng liệt kê trong ô so sánh / các bước / danh sách
KIND = {'sosanh': 'sosanh', 'so_sanh': 'sosanh', 'cacbuoc': 'cacbuoc', 'cac_buoc': 'cacbuoc', 'timeline': 'cacbuoc',
        'danhsach': 'danhsach', 'danh_sach': 'danhsach', 'checklist': 'danhsach'}


def khong_dau(s):
    s = unicodedata.normalize('NFD', s.lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def don_dep(text):
    """ChatGPT hay đổi "- " thành "* ", chèn dòng trống sau dòng @sosanh, bọc ``` và **đậm**: đưa về dạng chuẩn. (giống donDep trong page.html)"""
    text = re.sub(r'(?m)^[ \t]*```.*$', '', text).replace('**', '')
    text = re.sub(r'(?m)^[ \t]*[*●▪◦·][ \t]+', '- ', text)
    text = re.sub(r'(?im)^([^\n]*\|[^\n]*@(?:sosanh|so_sanh|cacbuoc|cac_buoc|timeline|danhsach|danh_sach|checklist)[ \t]*)\n(?:[ \t]*\n)+(?=[ \t]*[-•✓✔+–][ \t])', r'\1\n', text)
    return re.sub(r'(?m)^([ \t]*[-•✓✔+–][ \t][^\n]*)\n(?:[ \t]*\n)+(?=[ \t]*[-•✓✔+–][ \t])', r'\1\n', text)


def parse(text):
    """Trả về dict: title, source, voice, blocks[], warnings[]."""
    text = (text or '').replace('\r\n', '\n').replace('\r', '\n')
    text = don_dep(re.sub(r'[\u2060\ufffc\u200b\ufeff]', '', text))          # ký tự rác khi chép link từ ChatGPT
    # "TIÊU ĐỀ: ... NGUỒN: ..." dính chung một dòng -> tách ra
    text = re.sub(r'(?im)^((?:TIÊU ĐỀ|TIEU DE|NGUỒN|NGUON|GIỌNG|GIONG|TRƯỜNG|TRUONG)\s*:[^\n|]*?)\s+((?:NGUỒN|NGUON|GIỌNG|GIONG|TRƯỜNG|TRUONG)\s*:)', r'\1\n\2', text)
    out = {'title': '', 'source': '', 'voice': '', 'bo_anh': '', 'blocks': [], 'warnings': []}
    groups, cur = [], []
    last_meta = None
    for raw in text.split('\n'):
        line = raw.strip()
        if '|' not in line and re.match(r'^(KIỂM TRA|KIEM TRA)\b', line):   # phần soát nguồn của AI (viết HOA): không đưa vào video
            break
        m = re.match(r'^([^:|@]{2,12}):\s*(.*)$', line)
        if m and khong_dau(m.group(1)).strip() in META:
            last_meta = META[khong_dau(m.group(1)).strip()]
            out[last_meta] = m.group(2).strip()
            continue
        if line and last_meta and not cur and '|' not in line:   # dòng nối tiếp của NGUỒN / TIÊU ĐỀ
            out[last_meta] = (out[last_meta] + ' ; ' + line).strip(' ;')
            continue
        last_meta = None
        if not line or re.fullmatch(r'-{3,}', line):
            if cur:
                groups.append(cur); cur = []
            continue
        if '|' in line and cur and not ITEM_RX.match(line):   # dòng có "|" luôn là Ô mới (trừ dòng liệt kê "- ")
            groups.append(cur); cur = []
        cur.append(line)
    if cur:
        groups.append(cur)
    for gi, g in enumerate(groups):
        head = g[0]
        g = list(g)
        mi = re.match(r'^(.*?@[A-Za-z0-9_./-]+)\s+([^@].*)$', head)   # "CHỮ TO | chữ nhỏ @hinh Lời đọc..." viết liền một dòng
        if mi and '|' not in mi.group(2):
            head = mi.group(1)
            g = [head, mi.group(2)] + g[1:]
        imgs = re.findall(r'@([A-Za-z0-9_./-]+)', head)
        head = re.sub(r'\s*@[A-Za-z0-9_./-]+', '', head).strip()
        num = None
        m = re.match(r'^(\d{1,2})[.)]\s+(.*)$', head)
        if m:
            num, head = m.group(1), m.group(2)
        parts = [p.strip() for p in head.split('|')]
        big = parts[0] if parts else ''
        small = ' '.join(p for p in parts[1:] if p)
        if not big:                                            # "@logo | chữ" -> lấy chữ nhỏ làm chữ to
            big, small = small, ''
        if not big and imgs and imgs[0].lower() == 'logo':
            big = 'Comment cho mình biết nhé!'
        items = [ITEM_RX.sub('', l).strip() for l in g[1:] if ITEM_RX.match(l)]
        says = [l for l in g[1:] if not ITEM_RX.match(l)]
        kind = KIND.get((imgs[0] if imgs else '').lower())
        say = ' '.join(says).strip() or ' '.join(p for p in parts if p)
        b = {'big': big, 'small': small, 'say': say, 'num': num,
             'img': None if kind else (imgs[0] if imgs else None), 'cta': bool(imgs and imgs[0].lower() == 'logo')}
        if kind:
            ok = len(items) >= (3 if kind == 'sosanh' else 2)
            if ok:
                b['kind'], b['items'] = kind, items[:6]
            else:
                out['warnings'].append(f'Ô {gi + 1}: @{imgs[0]} cần các dòng bắt đầu bằng "- " (so sánh: dòng đầu là 2 cột, sau đó ít nhất 2 dòng).')
        if len(big) > 26:
            out['warnings'].append(f'Ô {gi + 1}: chữ to dài {len(big)} ký tự, nên dưới 20 để bảng đẹp.')
        if len(small) > 34:
            out['warnings'].append(f'Ô {gi + 1}: chữ nhỏ dài, nên dưới 30 ký tự.')
        if not g[1:]:
            out['warnings'].append(f'Ô {gi + 1}: chưa có lời đọc, máy sẽ đọc chữ trên bảng.')
        out['blocks'].append(b)
    if not out['source']:
        out['warnings'].append('Chưa có dòng NGUỒN: nên ghi nguồn chính thức để nội dung đáng tin.')
    if not out['blocks']:
        out['warnings'].append('Kịch bản trống.')
    return out


def estimate_seconds(blocks):
    """Ước lượng thời lượng: giọng đọc ~ 4,2 tiếng/giây (đo từ video thật) + nghỉ giữa các ô + mở/kết."""
    words = sum(len(b['say'].split()) for b in blocks)
    return round(words / 4.2 + len(blocks) * 0.35 + 4)


# ---------------- chọn hình ----------------
_INDEX = None


def kho_index():
    global _INDEX
    if _INDEX is not None:
        return _INDEX
    try:
        meta = json.load(open(os.path.join(KHO, '_tu_khoa.json'), encoding='utf-8'))
    except Exception:
        meta = {}
    idx = {}
    for f in sorted(os.listdir(KHO)):
        if not f.endswith('.png'):
            continue
        name = f[:-4]
        m = meta.get(name, {})
        kws = [k.lower().strip() for k in m.get('tu_khoa', []) if len(k.strip()) >= 2]
        ten = khong_dau(m.get('ten', ''))
        idx[name] = {'kws': kws, 'ten': ten, 'words': set(name.split('_')) | set(re.findall(r'\w+', ten))}
    df = {}
    for it in idx.values():
        for k in set(it['kws']):
            df[k] = df.get(k, 0) + 1
    for it in idx.values():                       # từ khoá phổ biến ít giá trị
        it['w'] = {k: (0.35 if k in CHUNG else 1.0) / (1.0 + df[k] / 14.0) for k in it['kws']}
    _INDEX = idx
    return idx


CHUNG = {'học sinh', 'sinh viên', 'nhật bản', 'trung quốc'}
STOP = set('va la co cho cua the nhung mot cac nhieu khi thi se da duoc de den tu voi trong ban minh nay do ra vao len'.split())
# Khớp ảnh theo vật thể (giống web/src/page.html): câu nhắc vật gì thì hình phải có vật đó,
# không đủ khớp thì để trống (None) thay vì chèn bừa một từ chung chung như "hai"/"xem".
KHAI_NIEM = [
    ('dien_thoai', r'dien thoai|may gap|xiaomi|flip|smartphone|man hinh ngoai|selfie'),
    ('man_hinh', r'man hinh'),
    ('may_tinh', r'may tinh|laptop|may vi tinh'),
    ('tien', r'tien|gia ca|chi phi|dang tien|re hon|dat hon|ngan sach|tiet kiem'),
    ('chup_anh', r'chup anh|selfie|camera|may anh'),
    ('xe', r'xe may|o to|xe hoi|xe dap|xe buyt|tau dien|may bay'),
    ('nha', r'ngoi nha|can nha|phong tro|chung cu|biet thu'),
    ('an_uong', r'an uong|mon an|nha hang|quan an|ca phe|tra sua|banh'),
    ('benh', r'benh vien|bac si|kham benh|thuoc|om dau'),
    ('cuoi', r'dam cuoi|le cuoi|co dau|chu re|hon le'),
    ('lam_viec', r'van phong|cong ty|di lam|sep |dong nghiep|luong'),
    ('gia_dinh', r'gia dinh|bo me|cha me|con cai|vo chong'),
]
TRUONG_RX = re.compile(r'hoc_sinh|sinh_vien|truong|lop_hoc|chung_chi|ho_so_xa_nha|phong_o_chung|nuoc_xa|xa_nha|tien_hoc|tien_thuong|vao_hoc|len_may_bay|hoc_tieng|giao_vien|bang_diem|bang_tot_nghiep|the_cu_tru|ho_chieu|giay_to|tu_van|le_phi|don_dang_ky|thu_moi|thu_tuc')
TRUONG_OK = re.compile(r'truong hoc|hoc sinh|sinh vien|hoc tieng|lop hoc')
DUNG = set('hai ba bon nam sau bay tam chin muoi nguoi ban minh toi xem nhin noi nghe thay biet muon duoc khong rat cung nhu nhung thi la cua cho voi trong ngoai tren duoi nay do kia ay qua lam hon nhat moi cac mot chiec cai con su viec dieu'.split())


def khai_niem(t):
    t = re.sub(r'uu tien|tien loi|tien con|tien ban|tien phong|tien bo|tien trinh|tien hanh|tien si|cuoi tuan|cuoi thang|cuoi cung|cuoi nam', ' ', t)
    return [k for k, rx in KHAI_NIEM if re.search(rx, t)]


ANH_RIENG = os.path.join(HERE, 'assets', 'anh_rieng')


def anh_rieng_photos(bo_anh):
    """Ảnh thật của trường: {tên: {'file':..., 'kws': [...]}} (logo để riêng)."""
    d = os.path.join(ANH_RIENG, bo_anh or '')
    if not bo_anh or not os.path.isdir(d):
        return {}
    try:
        meta = json.load(open(os.path.join(d, '_anh.json'), encoding='utf-8'))
    except Exception:
        meta = {}
    out = {}
    for f in sorted(os.listdir(d)):
        name, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.jpeg', '.png', '.webp'):
            continue
        m = meta.get(name, {})
        kws = [k.lower() for k in m.get('tu_khoa', [])] + [w for w in name.split('_') if len(w) > 2 and w != 'anh']
        out[name] = {'file': f'anh_rieng/{bo_anh}/{f}', 'kws': kws, 'logo': 'logo' in name}
    return out


def _diem_hinh(name, it, big, say, used):
    text = big + ' ' + say
    mo_ta = khong_dau(name.replace('_', ' ') + ' ' + it.get('ten', '') + ' ' + ' '.join(it['kws']))
    if (TRUONG_RX.search(name) or TRUONG_RX.search(mo_ta.replace(' ', '_'))) :  # art học sinh/trường không tự chèn nữa
        return -1
    if re.search(r'\bsim\b', mo_ta) and not re.search(r'\bsim\b', text):
        return -1
    if re.search(r'khan cap|cap cuu', mo_ta) and not re.search(r'khan cap|cap cuu|nguy hiem', text):
        return -1
    khai = khai_niem(text)
    khai_hinh = khai_niem(mo_ta)
    chung = [k for k in khai if k in khai_hinh]
    if ('dien_thoai' in khai or 'man_hinh' in khai) and 'may_tinh' in khai_hinh and 'may_tinh' not in khai:
        return -1
    if 'may_tinh' in khai and 'dien_thoai' in khai_hinh and 'dien_thoai' not in khai:
        return -1
    sc, cum = len(chung) * 3.0, 0
    for kw in it['kws']:
        kwd = khong_dau(kw)
        if not re.search(r'\b' + re.escape(kwd) + r'\b', text):
            continue
        if len(kwd.split()) >= 2:
            cum += 1
        sc += (4.0 if re.search(r'\b' + re.escape(kwd) + r'\b', big) else 1.6) * it['w'][kw] * (1 + min(len(kwd.split()), 3) * 0.4)
    words = {w for w in re.findall(r'\w+', text) if len(w) > 2 and w not in DUNG}
    trung = [w for w in words if w in it['words']]
    if len(trung) >= 2:
        sc += 0.4 * len(trung)
    chinh = [k for k in khai if k in ('dien_thoai', 'man_hinh', 'may_tinh', 'chup_anh')]
    if chinh and not any(k in khai_hinh for k in chinh) and not cum:
        return -1
    if khai and not chung and not cum:
        return -1
    if name in used:
        sc *= 0.05
    return sc


def pick_image(block, used=(), bo_anh=None):
    idx = kho_index()
    img = block.get('img')
    if img == 'trong':
        return None
    if img and '/' in img:
        return img if img.startswith('anh_rieng/') else 'anh_rieng/' + img
    photos = anh_rieng_photos(bo_anh)
    if img and img in photos:
        return photos[img]['file']
    big = khong_dau((block['big'] + ' ' + block['small']).lower())
    say = khong_dau(block['say'].lower())
    if img and img in idx and _diem_hinh(img, idx[img], big, say, ()) >= 1.2:
        return img
    if photos:
        text = big + ' ' + say
        for name, ph in photos.items():
            words = [w for w in name.split('_') if len(w) > 3 and w not in DUNG and w not in ('anh', 'logo')]
            if not ph['logo'] and ph['file'] not in used and sum(1 for w in words if w in text) >= 2:
                return ph['file']
    best, score = None, 0.0
    for name, it in idx.items():
        sc = _diem_hinh(name, it, big, say, used)
        if sc > score:
            best, score = name, sc
    return best if score >= 2.2 else None


if __name__ == '__main__':
    import sys
    d = parse(open(sys.argv[1], encoding='utf-8').read())
    used = []
    for b in d['blocks']:
        im = 'logo' if b['cta'] else pick_image(b, used, d['bo_anh'])
        used.append(im)
        print(f"[{im}] {b['num'] or ''} {b['big']} | {b['small']}  ->  {b['say'][:60]}")
    print('Ước lượng', estimate_seconds(d['blocks']), 'giây'); print('\n'.join(d['warnings']))
