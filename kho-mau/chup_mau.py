"""Render ảnh đại diện kho mẫu từ chính renderer của repo -> kho-mau/*.jpg + index.json.
python3 kho-mau/chup_mau.py   (cần playwright + Pillow)"""
import base64, io, json, os, time
from PIL import Image
from playwright.sync_api import sync_playwright
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(GOC, 'kho-mau'); os.makedirs(OUT, exist_ok=True)
import glob
_mesa = glob.glob('/usr/share/vulkan/icd.d/lvp_icd*.json')
ARGS = ['--ignore-gpu-blocklist', '--allow-file-access-from-files', '--force-color-profile=srgb'] + (
    ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--disable-accelerated-2d-canvas'] if _mesa
    else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
ENV = dict(os.environ, VK_ICD_FILENAMES=_mesa[0], VK_DRIVER_FILES=_mesa[0]) if _mesa else None

def luu(u, ten):
    m = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
    m.save(os.path.join(OUT, ten), quality=88); return m

items = []
with sync_playwright() as p:
    try: b = p.chromium.launch(args=ARGS, env=ENV)
    except Exception: b = p.chromium.launch(args=ARGS, env=ENV, channel='chrome')
    # --- máy Anime: mọi vai trong VAI (anime/vai.js + nguoi3d.js) ---
    pg = b.new_page(); pg.on('pageerror', lambda e: print('LOI anime', e))
    pg.goto('file://' + GOC + '/anime/phim.html'); pg.evaluate('san()')
    vai = pg.evaluate("Object.entries(VAI).filter(([id,v])=>v.ten).map(([id,v])=>({id,ten:v.ten,goi:(v.goi||[]).slice(0,4),giong:v.giong||''}))")
    _sh = os.environ.get('SHARD', '')
    if _sh:
        i, n = map(int, _sh.split('/')); vai = vai[i::n]
    print('Anime:', len(vai), 'vai', flush=True)
    for v in vai:
        t = time.time()
        try:
            if not os.path.exists(os.path.join(OUT, 'anime-' + v['id'] + '.jpg')):
                u = pg.evaluate('''id=>{ // anhVai thu nho: shader ve thang 432x768 cho nhanh
                  moCanh('cong_vien'); if(!window._Nn)window._Nn=new Nguoi3D(432,768);
                  const k=VAI[id],c=cvs(432,768),g=c.getContext('2d');
                  const G=g.createLinearGradient(0,0,0,768);G.addColorStop(0,'#bfe0f4');G.addColorStop(1,'#f6e8cc');
                  g.fillStyle=G;g.fillRect(0,0,432,768);
                  const n=NGUOI_THU(id,0,2.2,-.15);
                  n.d=dien(b=>({...dung(b,1),x:0,y:0,z:2.2,yaw:Math.PI-.18,dau:[.02,0,.03],
                    ikT:[-.24,.02,.12,-.9,-.4,-.1],ikP:[.24,.02,.12,.9,-.4,-.1],sc:k.sc||1}),1);
                  const cam={x:0,y:1.0,z:-1.2,f:780,hor:404},N=window._Nn,B=BUOI.nhaSang;
                  N.anh(N.tS,aoCua(id));
                  g.drawImage(N.ve(cam,n.d,matVai(id,'cuoi',{nx:.1}),
                    {vien:2.4,khongBaLo:1,vai:k,L:[-.38,.6,-.62],MS:B.MS,MB:B.MB,RIM:B.RIM,RD:[.75,.5,.45]}),0,0);
                  g.save();g.scale(.4,.4);veMu(null,g,{...cam,f:1950,hor:1010},{vai:id,d:n.d},B,{vien:6});g.restore();
                  return c.toDataURL('image/jpeg',.9)}''', v['id'])
                luu(u, 'anime-' + v['id'] + '.jpg')
            items.append({'id': 'anime-' + v['id'], 'ten': v['ten'], 'may': 'Anime', 'vai_id': v['id'],
                          'mo_ta': 'Vai mẫu máy Anime' + (', gọi trong kịch bản: ' + ', '.join(v['goi']) if v['goi'] else '') + (f". Giọng {v['giong']}" if v['giong'] else ''),
                          'file': 'anime-' + v['id'] + '.jpg'})
            print(' ', v['id'], round(time.time() - t, 1), flush=True)
        except Exception as e: print(' HONG', v['id'], str(e)[:200], flush=True)
    # --- máy Kịch tính (tong_tai): mọi vai trong KHO + AI gốc ---
    html = os.path.join(OUT, '_chup.html')
    open(html, 'w').write('<!doctype html><meta charset=utf-8><body>'
        '<script src="../tong_tai/nhan_vat.js"></script><script src="../tong_tai/kho.js"></script></body>')
    pg2 = b.new_page(); pg2.on('pageerror', lambda e: print('LOI tongtai', e))
    pg2.goto('file://' + html)
    ds = pg2.evaluate("""()=>{const ra=[];for(const[nhom,L]of KHO)for(const[ma,ten]of L)ra.push({id:ma,ten,nhom});
      for(const ma of['chutich','bach','troly','me','ongtu','colanh','chuno'])if(!ra.some(x=>x.id===ma))ra.push({id:ma,ten:{chutich:'Chủ tịch',bach:'Anh Bách',troly:'Trợ lý',me:'Mẹ',ongtu:'Ông Tư',colanh:'Cô Lanh',chuno:'Chú Nô'}[ma],nhom:'GỐC'});return ra}""")
    if _sh: ds = []
    print('Kich tinh:', len(ds), 'vai', flush=True)
    for v in ds:
        try:
            u = pg2.evaluate("""id=>{const c=document.createElement('canvas');c.width=432;c.height=768;const g=c.getContext('2d');
              const G=g.createLinearGradient(0,0,0,768);G.addColorStop(0,'#f3e7cf');G.addColorStop(1,'#e6d3ae');g.fillStyle=G;g.fillRect(0,0,432,768);
              nguoi(g,id,{x:216,y:712,s:.92,t:1,e:(AI[id]||{}).e||'vua'});return c.toDataURL('image/jpeg',.9)}""", v['id'])
            luu(u, 'kt-' + v['id'] + '.jpg')
            items.append({'id': 'kt-' + v['id'], 'ten': v['ten'], 'may': 'Kịch tính', 'vai_id': v['id'],
                          'mo_ta': f"Vai mẫu máy Kịch tính, nhóm {v['nhom'].title()}. Gọi tên vai này trong kịch bản Kịch tính là máy vẽ đúng mẫu.",
                          'file': 'kt-' + v['id'] + '.jpg'})
        except Exception as e: print(' HONG kt', v['id'], str(e)[:200], flush=True)
    os.remove(html); b.close()

if os.environ.get('SHARD'): print('SHARD XONG', len(items)); raise SystemExit
json.dump(items, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# contact sheet
cot = 8; w, h = 216, 384; hang = -(-len(items) // cot)
S = Image.new('RGB', (cot * w, hang * h), 'white')
for i, v in enumerate(items):
    S.paste(Image.open(os.path.join(OUT, v['file'])).resize((w, h)), (w * (i % cot), h * (i // cot)))
S.save(os.path.expanduser('~/workspace/your_files/kenhgt247-kho-mau.jpg'), quality=85)
print('XONG', len(items), 'nhan vat mau')
