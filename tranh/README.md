# Máy Nhân Vật Tranh

Sprite từ `kho-xin/` (6 nhân vật gốc của xưởng, mỗi nhân vật 6 biểu cảm:
thường/cười/nghĩ/giận/khóc/sốc, khung trong suốt 512×1024).

Kịch bản cùng định dạng Anime. Vai được gán nhân vật theo mô tả trong dòng
`VAI:` (tổng tài, thư ký, hôn thê, mẹ chồng, trà xanh, vệ sĩ). Biểu cảm lấy
từ cử chỉ trong ngoặc thoại: `(giận)`, `(khóc)`, `(sốc)`, `(cười)`, `(nghĩ)`.

Chạy như máy Chữ động: `python tranh/lam_phim.py job.json out`,
`--giong/--phan/--ghep` cho GitHub Actions (`.github/workflows/tranh.yml`).
Ảnh nền kho ảnh nền dùng được.
