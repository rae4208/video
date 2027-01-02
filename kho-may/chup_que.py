"""Render thẻ dàn người que: python kho-may/chup_que.py
Đọc DAN_QUE trong que3d/may.js, vẽ từng vai nền phẳng,
ghi kho-may/<ma>.jpg và cập nhật nhóm NGƯỜI QUE trong index.json
(giữ thẻ chó cũ, bỏ thẻ generic cũ)."""
import base64, json, os
from playwright.sync_api import sync_playwright

O = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(O)


def main():
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={'width': 432, 'height': 576})
        pg.goto('file://' + os.path.join(REPO, 'que3d', 'phim.html') + '?w=432&h=576')
        ds = pg.evaluate('danQue()')
        out = []
        for v in ds:
            assert v['pk'], 'vai chua map phu kien: ' + v['mo']
            url = pg.evaluate('([mo,nu,giay]) => veTheQue(mo,nu,giay)',
                              [v['mo'], v['nu'], v['giay']])
            with open(os.path.join(O, v['ma'] + '.jpg'), 'wb') as f:
                f.write(base64.b64decode(url.split(',', 1)[1]))
            out.append({'ma': v['ma'], 'ten': v['ten'], 'nhom': 'NGƯỜI QUE',
                        'e': '', 'may': 'Người que', 'file': v['ma'] + '.jpg',
                        'goi': 'VAI: <tên> = ' + v['mo']})
        b.close()

    p = os.path.join(O, 'index.json')
    cu = json.load(open(p, encoding='utf-8'))['nhan_vat']
    cho = []  # DAN_QUE đã có chó/mèo/thỏ/chim/ngựa, không giữ thẻ generic cũ
    for c in cho:
        c['nhom'] = 'NGƯỜI QUE'
        c['may'] = 'Người que'
    # bỏ nhóm generic cũ (trừ chó), chèn nhóm mới vào đúng vị trí cũ
    moi, chen = [], False
    for x in cu:
        if x.get('nhom') in ('NGƯỜI QUE KỂ CHUYỆN', 'NGƯỜI QUE'):
            if not chen:
                moi.extend(out + cho)
                chen = True
            continue
        moi.append(x)
    if not chen:
        moi.extend(out + cho)
    with open(p, 'w', encoding='utf-8') as f:
        json.dump({'nhan_vat': moi}, f, ensure_ascii=False, indent=1)
    print(len(out), 'the nguoi que +', len(cho), 'cho; tong kho', len(moi))


if __name__ == '__main__':
    main()
