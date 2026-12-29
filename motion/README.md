# Máy Chữ Động (kinetic typography)

Cùng định dạng kịch bản với máy anime/three (`TÊN:` / `VAI:` / `CẢNH:` / thoại /
`KẾT:`), nhưng hình là chữ động trên nền tối sang: câu đầu làm hook chữ cực lớn,
mỗi câu hiện từng từ bật theo nhịp đọc (từ đang đọc sáng vàng, từ khóa cảm xúc
như *phản bội, cưới, ly hôn, tiền, yêu, chết* nhấn đỏ rượu kèm gạch chân),
tên người nói nhỏ phía trên, hạt sáng + vệt sáng chéo, chuyển cảnh trượt mờ,
thanh tiến trình mảnh ở đáy. Không cần phụ đề vì chữ là chính.

- `may.js` — máy vẽ canvas 2D thuần, không thư viện ngoài. Khổ hình lấy từ
  query `?w=&h=` (mặc định 1080x1920). `window.san()` báo phông đã nạp,
  `window.datKB(du_lieu)` nhận kịch bản đã có giờ từng câu, `window.ve(t)`
  vẽ khung ở giây `t` và trả dataURL jpeg. `ve(t)` thuần theo `t` nên các
  khúc hình dựng song song vẫn khớp.
- `phim.html` — trang chứa canvas, nạp `may.js`, phông Montserrat
  (`engine/assets/fonts/`) + KC Than (`ke_chuyen/chu/`).
- `lam_phim.py` — cùng giao diện dòng lệnh với `three/lam_phim.py`
  (`--giong` / `--phan` / `--ghep`), dùng chung giọng VieNeu + trộn tiếng của
  `ke_chuyen/dung_phim.py`. Đầu ra cùng dạng release `am-<job_id>`
  (`loai: anime`, `may: motion`) nên trang web liệt kê chung.
- `mau.txt` — kịch bản mẫu tổng tài/phản bội 5 câu để thử máy.
- Workflow: `.github/workflows/motion.yml` — *Dung phim chu dong*,
  3 job `giong` / `hinh` / `ghep` như `three.yml`.

Thử nhanh không cần giọng thật:

```sh
FAKE_TTS=1 RONG=720 CAO=1280 FPS=24 python motion/lam_phim.py motion/mau.txt out
```

Giới hạn bản đầu: giờ từng từ ước lượng theo độ dài từ trong câu (chưa có
timestamp từng từ từ giọng đọc), bảng nền đổi theo `CẢNH:` bằng hash chứ chưa vẽ bối cảnh thật, câu lặng `[Tên: cử chỉ]` chỉ hiện chữ cử chỉ.
