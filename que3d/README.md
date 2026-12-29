# Máy dựng "Người que" (que3d/)

Canvas 2D port trung thực bộ vẽ Stick-Films (`studio/actors.py`): giữ nguyên
tỉ lệ đầu/thân/tay/chân, nét, mắt, miệng, khuỷu IK hai đoạn 49+47, giày pill,
lean/dip/gaze/blink. Dàn vai của xưởng bằng hệ phụ kiện (tổng tài cà vạt + kính,
hôn thê/vợ vòng cổ + hoa tai, trà xanh nơ hồng, thư ký nơ xanh, mẹ chồng búi tóc
+ chuỗi ngọc, vệ sĩ kính đen, cổ trang mũ + trâm, bác sĩ ống nghe, sát thủ khăn
che mặt). Nền phẳng mảng màu + vòng tròn + đạo cụ theo từ khóa `CẢNH:`.
Tối đa 3 người trên khung, người nói đứng giữa phía trước, miệng mở theo nhịp
tiếng, phụ đề kèm nhãn tên. Chuyển động là hàm thuần của `t`.

Nguồn bộ vẽ: Stick-Films, Copyright (c) 2026 IM.DAI. Giấy phép MIT: được dùng,
sao chép, sửa, phát hành kèm thông báo bản quyền này; phần mềm cung cấp
"nguyên trạng", không bảo đảm.

Cử chỉ đọc từ ngoặc sau tên người nói, ví dụ `Lan (chỉ tay): ...`:
chỉ tay, ôm mặt, khóc, quay đi, quỳ, giơ tay, khoanh tay, lắc đầu, gật đầu,
tát/đánh/đẩy, cười, ôm, đưa/trao, run/sợ. Không ghi cử chỉ thì người nói tự
vung tay theo nhịp.

Chạy như các máy khác (giọng VieNeu qua `ke_chuyen/dung_phim.py`):

    python que3d/lam_phim.py job.json out
    python que3d/lam_phim.py --giong job.json tam
    python que3d/lam_phim.py --phan tam k
    python que3d/lam_phim.py --ghep tam out

`FAKE_TTS=1` thử nhanh không cần giọng (tự sinh tiếng giả trong máy này).
`RONG`/`CAO` khổ hình (mặc định 1080x1920), `FPS` mặc định 24.
Kịch bản mẫu: `que3d/mau.txt`. Workflow: `.github/workflows/que3d.yml`
(name "Dung phim nguoi que 3D", run-name `am ${{ inputs.job_id }}`,
release `am-<job_id>`, info.json có `"may": "que3d"`).

Giới hạn: vai thứ 4 trở đi chỉ vào khung khi tới lượt nói (thay ô thứ 3);
cảnh chỉ chọn theo từ khóa của câu hiện tại; giới tính/váy/cà vạt đoán từ mô
tả vai.
