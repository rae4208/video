# Máy dựng "Người que 3D" (que3d/)

Canvas 2D thuần giả 3D kiểu video người que viral: đầu tròn to, thân/tay/chân là
ống bo tròn đổ bóng gradient + viền tối, bóng đổ ellipse, sàn phối cảnh, đạo cụ
hộp theo từ khóa `CẢNH:` (văn phòng, mưa/đường phố, bệnh viện, quán ăn, phòng
ngủ; mặc định phòng khách). Tối đa 3 người trên khung, màu phân biệt theo vai,
người nói nhún + miệng mở theo nhịp tiếng, camera zoom nhẹ vào người nói,
phụ đề trắng viền đen kèm nhãn tên. Chuyển động liên tục (thở, đung đưa, chớp
mắt, hạt bụi, mưa) và là hàm thuần của `t` nên dựng khúc song song khớp nhau.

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
