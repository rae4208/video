# Máy vẽ Three.js (lựa chọn thứ hai cạnh anime/)

Cùng định dạng kịch bản với trang Phim Anime, nhưng hình dựng bằng Three.js 3D thật
(nhân vật chibi khối, bóng đổ, máy quay trôi) thay cho shader SDF của `anime/`.

- `may3d.js` — máy vẽ: cảnh bến sông hoàng hôn, nhân vật dựng từ khối cơ bản
  (tự nhận diện Bụt/mẹ/phú ông/nữ qua dòng `VAI:`), tư thế theo cử chỉ trong ngoặc
  (ôm đầu, quỳ khóc, cầm rìu, làm phép, lắc đầu, cười…), rìu rơi xuống sông có tia
  nước, Bụt hiện với quầng sáng, phụ đề vẽ thẳng vào khung hình.
  `window.datKB(data)` nhận kịch bản đã có giờ từng câu, `window.ve(t)` vẽ khung ở giây t.
- `phim.html` — trang chứa canvas, nạp `may3d.js`.
- `three.module.min.js` — Three.js 0.160.0 (MIT), để kèm trong kho cho GitHub Actions
  chạy không cần mạng.
- `lam_phim.py` — cùng giao diện dòng lệnh với `anime/lam_phim.py`
  (`--giong` / `--phan` / `--ghep`), dùng chung giọng đọc VieNeu + trộn tiếng của
  `ke_chuyen/dung_phim.py`. Đầu ra cùng dạng release `am-<job_id>` nên trang web
  liệt kê chung với phim máy cổ điển.

Chọn máy ở trang Phim Anime: mục **Máy vẽ** → *Cổ điển* chạy `anime.yml`,
*Three.js 3D* chạy `three.yml`.

Giới hạn bản đầu: một bối cảnh bến sông dùng cho mọi cảnh, tối đa vài nhân vật trên
sân khấu, cử chỉ theo từ khóa. Cảnh/đạo cụ khác sẽ bổ sung dần vào `may3d.js`.
