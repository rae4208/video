"""Kịch bản chữ -> phim nhân vật tranh kho-xin (máy tranh/, cạnh anime/ và three/).
python tranh/lam_phim.py job.json out              làm trọn trên một máy
python tranh/lam_phim.py --giong job.json tam      đọc lời, tính giờ -> tam/du_lieu.json, tieng.m4a, bia_doc.jpg, viec.json
python tranh/lam_phim.py --phan tam k              dựng khúc hình thứ k -> tam/hinh_kkk.mp4
python tranh/lam_phim.py --ghep tam out            ghép hình + tiếng -> out/<tên>.mp4, info.json
FAKE_TTS=1: thử nhanh không cần giọng. RONG/CAO: khổ hình (mặc định 1080x1920)."""
import base64, glob, json, os, re, subprocess, sys, time, traceback, unicodedata
import numpy as np
O = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(O, '..', 'ke_chuyen'))
from playwright.sync_api import sync_playwright
FF = os.environ.get('FFMPEG', 'ffmpeg'); FPS = int(os.environ.get('FPS', '24'))
KHUC = float(os.environ.get('GIAY_KHUC', '4'))
RONG = int(os.environ.get('RONG', '1080')); CAO = int(os.environ.get('CAO', '1920'))
log = lambda *a: print(*a, flush=True)

def mo(p):
    # canvas 2D thuần: không cần cờ GPU/ANGLE như máy three, vẽ CPU nhẹ hơn
    a = ['--allow-file-access-from-files', '--force-color-profile=srgb', '--disable-gpu']
    try:
        b = p.chromium.launch(args=a)
    except Exception:
        b = p.chromium.launch(args=a, channel='chrome')
    pg = b.new_page(viewport={'width': RONG, 'height': CAO}); pg.set_default_timeout(0)
    loi = []; pg.on('pageerror', lambda e: loi.append(str(e)))
    pg.goto(f'file://{O}/phim.html?w={RONG}&h={CAO}')
    pg.wait_for_function('window.san && window.san()')
    return b, pg, loi

NHAC = {'nhẹ': 'nhe_nhang', 'nhẹ nhàng': 'nhe_nhang', 'trầm': 'tram_lang', 'trầm lắng': 'tram_lang',
        'tươi': 'tuoi_sang', 'tươi sáng': 'tuoi_sang', 'tắt': 'tat', 'không': 'tat'}

def giong_cua(ten, mo_ta, job):
    s = (ten + ' ' + (mo_ta or '')).lower()
    if ten == 'KỂ':
        return job.get('giong_ke') or 'Thiện Minh'
    if re.search(r'bụt|tiên|phật|ông già|lão', s):
        return 'Phạm Tuyên'
    if re.search(r'mẹ|bà già|bà\b', s):
        return 'Đoan Trang'
    if re.search(r'phú ông|quan|vua|chủ', s):
        return 'Quốc Tuấn'
    if re.search(r'cô|chị|nàng|công chúa|vợ|tấm|cám|thị|em gái|con gái', s):
        return 'Trúc Ly'
    return 'Hải Đăng'

def doc_kich_ban(script, job):
    ten = 'Phim Chữ Động'; nhac = ''; vai = {}; cau = []; canh = ''
    cu_cho = {}
    for dong in script.splitlines():
        d = dong.strip()
        if not d:
            continue
        m = re.match(r'^(TÊN|TEN)\s*:\s*(.+)$', d, re.I)
        if m:
            ten = m.group(2).strip(); continue
        m = re.match(r'^NHẠC\s*:\s*(.+)$', d, re.I)
        if m:
            nhac = NHAC.get(m.group(1).strip().lower(), m.group(1).strip()); continue
        m = re.match(r'^VAI\s*:\s*(.+)$', d, re.I)
        if m:
            for phan in m.group(1).split(';'):
                if '=' in phan:
                    a, b = phan.split('=', 1); vai[a.strip()] = b.strip()
            continue
        m = re.match(r'^CẢNH\s*:\s*(.+)$', d, re.I)
        if m:
            canh = m.group(1).split('|')[0].strip(); continue
        m = re.match(r'^KẾT\s*:\s*(.+)$', d, re.I)
        if m:
            phan = [x.strip() for x in m.group(1).split('|')]
            cau.append({'ten': 'KỂ', 'loi': ', '.join(phan), 'cu': '', 'canh': canh, 'ket': phan}); continue
        m = re.match(r'^VÀO\s*:\s*([^(]+)(?:\(([^)]*)\))?', d, re.I)
        if m:
            cu_cho[m.group(1).strip()] = (m.group(2) or '').strip(); continue
        m = re.match(r'^\[([^\]:]+)(?::\s*([^\]]*))?\]$', d)
        if m:
            cau.append({'ten': m.group(1).strip(), 'loi': '', 'cu': (m.group(2) or '').strip(), 'canh': canh, 'im': 1.1}); continue
        m = re.match(r'^([^:(]{1,40}?)(?:\s*\(([^)]*)\))?\s*:\s*(.+)$', d)
        if m and (m.group(1).strip() in vai or m.group(1).strip().upper() in ('KỂ', 'KE') or len(m.group(1).split()) <= 3):
            ai = 'KỂ' if m.group(1).strip().upper() in ('KỂ', 'KE') else m.group(1).strip()
            cu = (m.group(2) or '').strip()
            if ai in cu_cho:
                cu = (cu_cho.pop(ai) + ', ' + cu).strip(', ')
            cau.append({'ten': ai, 'loi': m.group(3).strip(), 'cu': cu, 'canh': canh}); continue
        cau.append({'ten': 'KỂ', 'loi': d, 'cu': '', 'canh': canh})
    dem = {}
    for c in cau:
        c['giong'] = giong_cua(c['ten'], vai.get(c['ten'], ''), job)
        if c['ten'] != 'KỂ':
            if c['ten'] not in dem: dem[c['ten']] = len(dem)
            c['nv'] = nv_cua(c['ten'], vai.get(c['ten'], ''), dem[c['ten']])
            c['bc'] = bc_cua(c.get('cu'), c.get('loi'))
    return {'ten': ten, 'nhac': nhac, 'vai': vai, 'cau': cau}

KHO_XIN = json.load(open(os.path.join(O, '..', 'kho-xin', 'index.json'), encoding='utf-8'))['nhan_vat']
def nv_cua(ten, mo_ta, thu_tu):
    s = (ten + ' ' + (mo_ta or '')).lower()
    bang = [(r'tổng tài|chủ tịch|thiếu gia|giám đốc|ông chủ', 'tong-tai'),
            (r'thư ký|trợ lý nữ|nhân viên nữ', 'thu-ky'),
            (r'hôn thê|vị hôn|tiểu thư|phu nhân trẻ', 'hon-the'),
            (r'mẹ chồng|mẹ|bà|phu nhân', 'me-chong'),
            (r'trà xanh|bạch liên|tình nhân|cô gái|em gái', 'tra-xanh'),
            (r'vệ sĩ|bảo vệ|trợ lý|tài xế', 've-si')]
    for mau, nv in bang:
        if re.search(mau, s):
            return nv
    nu = re.search(r'cô|chị|nàng|vợ|em|nữ|gái|tiểu thư', s)
    vong = ['thu-ky', 'hon-the', 'tra-xanh'] if nu else ['tong-tai', 've-si']
    return vong[thu_tu % len(vong)]

def bc_cua(cu, loi):
    s = ((cu or '') + ' ' + (loi or '')).lower()
    if re.search(r'giận|gào|quát|tát|hét|nổi nóng|tức', s): return 'gian'
    if re.search(r'khóc|buồn|nước mắt|nghẹn|run rẩy', s): return 'khoc'
    if re.search(r'sốc|ngạc nhiên|hoảng|kinh hãi|sững', s): return 'soc'
    if re.search(r'cười|vui|hạnh phúc|mỉm', s): return 'cuoi'
    if re.search(r'nghĩ|lặng|im lặng|trầm ngâm|nhìn xa', s): return 'nghi'
    return 'thuong'

def anh_sprite(cau):
    can = {}
    for c in cau:
        if c.get('nv'):
            can.setdefault(c['nv'], set()).add(c.get('bc') or 'thuong'); can[c['nv']].add('thuong')
    ra = {}
    for nv in KHO_XIN:
        if nv['id'] in can:
            ra[nv['id']] = {}
            for bc in can[nv['id']]:
                f = nv['bieu_cam'].get(bc) or nv['bieu_cam']['thuong']
                raw = open(os.path.join(O, '..', 'kho-xin', f), 'rb').read()
                ra[nv['id']][bc] = 'data:image/webp;base64,' + base64.b64encode(raw).decode()
    return ra


def anh_nen(job):
    """Ảnh nền từ kho (kho-anh-nen/ trong repo) hoặc link trực tiếp -> dataURL jpeg đã thu nhỏ.
    Lỗi gì cũng trả None để phim vẫn dựng với nền vẽ sẵn."""
    nen = job.get('nen') or {}
    if not isinstance(nen, dict):
        return None
    try:
        raw = None
        f = os.path.basename(str(nen.get('file') or ''))
        if f:
            p = os.path.join(O, '..', 'kho-anh-nen', f)
            if os.path.exists(p):
                raw = open(p, 'rb').read()
        if raw is None and str(nen.get('url') or '').startswith('https://'):
            import urllib.request
            req = urllib.request.Request(nen['url'], headers={'User-Agent': 'rae-video'})
            with urllib.request.urlopen(req, timeout=30) as r:
                raw = r.read(8_000_001)
        if not raw or len(raw) > 8_000_000:
            return None
        if not (raw[:3] == b'\xff\xd8\xff' or raw[:8] == b'\x89PNG\r\n\x1a\n' or raw[:4] == b'RIFF'):
            return None
        try:
            from PIL import Image
            import io
            im = Image.open(io.BytesIO(raw)).convert('RGB')
            im.thumbnail((900, 1600))
            buf = io.BytesIO(); im.save(buf, 'JPEG', quality=82)
            raw = buf.getvalue(); mime = 'image/jpeg'
        except Exception:
            mime = 'image/png' if raw[:8] == b'\x89PNG\r\n\x1a\n' else 'image/webp' if raw[:4] == b'RIFF' else 'image/jpeg'
        log('Ảnh nền:', nen.get('ten') or f or nen.get('url'), f'{len(raw)//1024}KB')
        return f"data:{mime};base64," + base64.b64encode(raw).decode()
    except Exception as e:
        log('Không dùng được ảnh nền, dựng nền vẽ sẵn:', e)
        return None

def giong(job, tam):
    import dung_phim as D
    t0 = time.time(); os.makedirs(tam, exist_ok=True)
    kb = doc_kich_ban(job['script'], job)
    loi_doc = [c for c in kb['cau'] if c['loi']]
    if not loi_doc:
        raise RuntimeError('Kịch bản chưa có câu nào để đọc. Hãy xem kịch bản mẫu.')
    log('Phim:', kb['ten'], len(loi_doc), 'câu (máy Nhân Vật Tranh)')
    G, kt = D.doc_giong(loi_doc, tam)
    dai = iter(round(len(x) / D.SR, 3) for x in G)
    t = .4; noi = []
    for c in kb['cau']:
        if c['loi']:
            d = next(dai); c['t0'] = round(t, 3); c['t1'] = round(t + d + .45, 3)
            noi.append({'t': t}); t = c['t1']
        else:
            c['t0'] = round(t, 3); c['t1'] = round(t + c.get('im', 1.1), 3); t = c['t1']
    T = round(t + .8, 3)
    tl = {'T': T, 'noi': noi, 'am': [], 'shots': [], 'canh': [{'t0': 0, 't1': T, 'amb': 'que'}]}
    w, env = D.tron_tieng(tl, G, job.get('nhac') or kb['nhac'], float(job.get('nhac_vol', 50)), tam)
    subprocess.run([FF, '-v', 'error', '-y', '-i', w, '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100',
                    '-c:a', 'aac', '-b:a', '160k', f'{tam}/tieng.m4a'], check=True)
    du_lieu = {'ten': kb['ten'], 'T': T, 'vai': kb['vai'], 'env': env, 'nen': anh_nen(job),
               'anh': anh_sprite(kb['cau']),
               'cau': [{k: c[k] for k in ('t0', 't1', 'ten', 'loi', 'cu', 'canh', 'nv', 'bc') if k in c} | ({'ket': c['ket']} if 'ket' in c else {})
                       for c in kb['cau']]}
    N = int(round(T * FPS)); n = max(1, min(20, -(-N // int(KHUC * FPS))))
    moc = [N * i // n for i in range(n + 1)]
    json.dump({'job': job, 'du_lieu': du_lieu, 'moc': moc, 'T': T, 't0': t0,
               'doc_chua_ro': [k['cau'] for k in kt if k['diem'] < .8][:20],
               'cau_mat_tieng': [k['cau'] for k in kt if k.get('mat_tieng')][:20],
               'chua_kiem_giong': any(k.get('chua_kiem') for k in kt)},
              open(f'{tam}/du_lieu.json', 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(list(range(n)), open(f'{tam}/viec.json', 'w'))
    with sync_playwright() as p:
        b, pg, loi = mo(p)
        pg.evaluate('d=>datKB(d)', du_lieu); pg.wait_for_function('!window.nenSan || window.nenSan()', timeout=15000)
        dau = next((c for c in du_lieu['cau'] if c['loi']), None)
        bia_t = dau['t0'] + (dau['t1'] - dau['t0']) * .82 if dau else T / 2
        bia = pg.evaluate('t=>ve(t)', bia_t)
        open(f'{tam}/bia_doc.jpg', 'wb').write(base64.b64decode(bia.split(',')[1]))
        b.close(); assert not loi, loi
    log(f"Tiếng xong sau {time.time() - t0:.0f}s, phim {T:.1f}s, chia {n} khúc")
    return n

def phan(tam, k):
    d = json.load(open(f'{tam}/du_lieu.json', encoding='utf-8'))
    a, c = d['moc'][k], d['moc'][k + 1]; ra = f'{tam}/hinh_{k:03d}.mp4'; t0 = time.time()
    with sync_playwright() as p:
        b, pg, loi = mo(p)
        pg.evaluate('d=>datKB(d)', d['du_lieu']); pg.wait_for_function('!window.nenSan || window.nenSan()', timeout=15000)
        f = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS),
                              '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                              '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                              '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', ra + '.t.mp4'],
                             stdin=subprocess.PIPE)
        for i in range(a, c):
            f.stdin.write(base64.b64decode(pg.evaluate('t=>ve(t)', i / FPS).split(',')[1]))
            if (i - a) % 24 == 0:
                log(f'khúc {k}: {i - a}/{c - a} ({time.time() - t0:.0f}s)')
        f.stdin.close(); assert f.wait() == 0 and not loi, loi
        b.close()
    os.rename(ra + '.t.mp4', ra)
    log(f'khúc {k} xong: {c - a} khung trong {time.time() - t0:.1f}s')

def ghep(tam, out):
    d = json.load(open(f'{tam}/du_lieu.json', encoding='utf-8')); os.makedirs(out, exist_ok=True)
    n = len(d['moc']) - 1
    thieu = [k for k in range(n) if not os.path.exists(f'{tam}/hinh_{k:03d}.mp4')]
    if thieu:
        raise RuntimeError(f'Thiếu {len(thieu)} khúc hình, hãy bấm dựng lại.')
    ten = re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFD', d['du_lieu']['ten'].lower().replace('đ', 'd'))
                 .encode('ascii', 'ignore').decode()).strip('_')[:50] or 'phim'
    open(f'{tam}/ds.txt', 'w').write(''.join(f"file 'hinh_{k:03d}.mp4'\n" for k in range(n)))
    subprocess.run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tam}/ds.txt', '-i', f'{tam}/tieng.m4a',
                    '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart',
                    f'{out}/{ten}.mp4'], check=True)
    if os.path.exists(f'{tam}/bia_doc.jpg'):
        os.replace(f'{tam}/bia_doc.jpg', f'{out}/bia_doc.jpg')
    return {'ok': True, 'loai': 'anime', 'may': 'tranh', 'che': d['job'].get('che', ''),
            'title': d['du_lieu']['ten'], 'seconds': round(d['T'], 1), 'file': ten + '.mp4', 'co_doc': True,
            'canh_bao': [], 'bai': '', 'doc_chua_ro': d['doc_chua_ro'], 'cau_mat_tieng': d['cau_mat_tieng'],
            'chua_kiem_giong': d['chua_kiem_giong'], 'phut_dung': round((time.time() - d['t0']) / 60, 1),
            'script': d['job']['script']}

def ghi(out, info):
    os.makedirs(out, exist_ok=True)
    json.dump(info, open(f'{out}/info.json', 'w', encoding='utf-8'), ensure_ascii=False)

def loi_(e):
    traceback.print_exc()
    return {'ok': False, 'loai': 'anime', 'may': 'tranh',
            'error': ('' if isinstance(e, RuntimeError) else 'Máy dựng Nhân Vật Tranh gặp lỗi: ') + str(e)[:400]}

if __name__ == '__main__':
    A = sys.argv[1:]
    if A[0] == '--phan':
        phan(A[1], int(A[2])); sys.exit()
    try:
        if A[0] == '--giong':
            giong(json.load(open(A[1], encoding='utf-8')), A[2]); sys.exit()
        if A[0] == '--ghep':
            ghi(A[2], ghep(A[1], A[2])); sys.exit()
        job = json.load(open(A[0], encoding='utf-8')) if A[0].endswith('.json') else \
            {'script': open(A[0], encoding='utf-8').read(), 'che': A[2] if len(A) > 2 else ''}
        out = A[1]; tam = f'{out}/_tam'
        for k in range(giong(job, tam)):
            phan(tam, k)
        ghi(out, ghep(tam, out))
    except Exception as e:
        ghi(A[2] if A[0].startswith('--') else A[1], loi_(e)); sys.exit(1)
