"""Render thẻ dàn vai máy Kịch tính: python kho-may/chup_the.py
Đọc tong_tai/nhan_vat.js + tong_tai/kho.js, vẽ từng vai (bỏ nhóm XA NHÀ)
lên nền sạch, ghi kho-may/<ma>.jpg + kho-may/index.json."""
import json, os
from playwright.sync_api import sync_playwright

O = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(O)

HTML = """<!doctype html><meta charset=utf-8><canvas id=c width=432 height=576></canvas>
<script src="../tong_tai/nhan_vat.js"></script><script src="../tong_tai/kho.js"></script>
<script>
window.dsVai = () => KHO.filter(([nhom]) => nhom !== 'XA NHÀ')
  .flatMap(([nhom, L]) => L.map(([ma, ten, c, e]) => ({ ma, ten, nhom, e })));
window.veThe = (ma, e) => {
  const c = document.getElementById('c'), g = c.getContext('2d');
  const q = g.createLinearGradient(0, 0, 0, 576);
  q.addColorStop(0, '#f7f1e3'); q.addColorStop(.72, '#efe3cb'); q.addColorStop(1, '#e3d2ae');
  g.fillStyle = q; g.fillRect(0, 0, 432, 576);
  g.beginPath(); g.arc(216, 268, 168, 0, 7); g.fillStyle = 'rgba(255,252,244,.85)'; g.fill();
  g.beginPath(); g.arc(216, 268, 168, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(160,125,70,.35)'; g.stroke();
  g.fillStyle = 'rgba(150,115,65,.28)'; g.fillRect(0, 512, 432, 64);
  nguoi(g, ma, { x: 216, y: 516, s: .92, e: e || 'n', t: 1.7 });
  return c.toDataURL('image/jpeg', .9);
};
</script>"""

def main():
    with open(os.path.join(O, '_the.html'), 'w', encoding='utf-8') as f:
        f.write(HTML)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={'width': 432, 'height': 576})
        pg.goto('file://' + os.path.join(O, '_the.html'))
        ds = pg.evaluate('dsVai()')
        out = []
        for v in ds:
            url = pg.evaluate('([ma,e]) => veThe(ma,e)', [v['ma'], v['e']])
            import base64
            with open(os.path.join(O, v['ma'] + '.jpg'), 'wb') as f:
                f.write(base64.b64decode(url.split(',', 1)[1]))
            out.append({**v, 'may': 'Kịch tính', 'file': v['ma'] + '.jpg',
                        'goi': 'VAI: <tên> = ' + v['ten'].lower()})
        b.close()
    os.remove(os.path.join(O, '_the.html'))
    # giữ nguyên thẻ ngoài dàn vai Kịch tính (Anime, cảnh kể chuyện/kịch tính,
    # vẽ tay, người que...): thẻ cảnh canh_* cũng mang may='Kịch tính'
    cu = []
    p = os.path.join(O, 'index.json')
    if os.path.exists(p):
        da_ve = {v['ma'] for v in out}
        cu = [x for x in json.load(open(p, encoding='utf-8')).get('nhan_vat', [])
              if x.get('may') != 'Kịch tính'
              or (x.get('ma', '').startswith('canh_') and x.get('ma') not in da_ve)]
    with open(p, 'w', encoding='utf-8') as f:
        json.dump({'nhan_vat': out + cu}, f, ensure_ascii=False, indent=1)
    print(len(out), 'the')

if __name__ == '__main__':
    main()
