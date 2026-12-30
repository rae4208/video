# Máy ToonKit 3D

Nhân vật 3D có skeleton, pose, biểu cảm và miệng `talk()` từ
[What If Toon Kit](https://github.com/tranviendai/what-if-toon-kit) của IM.DAI,
giấy phép MIT (xem `LICENSE`, three.js xem `kit/web/THREE_LICENSE.txt`).
Chỉ lấy phần cần dùng: `kit/web/{toon,people,three}.js`, 15 nhân vật hợp drama,
5 bối cảnh (office/living/cafe/bedroom/kitchen), 8 đạo cụ. Tổng khoảng 7MB.

Kịch bản cùng định dạng Anime: `TÊN:` / `VAI:` / `CẢNH:` / thoại / `KẾT:`.
Vai tự khớp model theo mô tả (tổng tài→boss, mẹ chồng→mom, nữ chính→girl/maya,
trà xanh/hôn thê→rosa/tess, thư ký→lin, vệ sĩ→omar...). Cử chỉ trong ngoặc map
pose (chỉ tay, ôm, quỳ, sốc...), cảm xúc map face, miệng cử động theo lời thoại.
Dàn cảnh: người nói đứng trước lệch bên, người nghe sau phía đối diện, quay mặt
về nhau; hook tiêu đề trên, phụ đề karaoke dưới.

Dựng: chọn "ToonKit 3D" ở ô Máy vẽ trang Anime, hoặc
`python toonkit/lam_phim.py mau.txt out` (FAKE_TTS=1 để thử không giọng).
