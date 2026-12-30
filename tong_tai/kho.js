// KHO NHÂN VẬT: thêm kiểu tóc, trang phục, nét mặt và danh sách vai. Nạp sau nhan_vat.js
const KHO = [
  ['HIỆN ĐẠI · NAM', [
    ['tong_tai', 'Tổng tài', { ao: '#1f2739', quan: '#171d2b', toc: 'nguoc', mau: '#17120f', do: 'vest', cavat: '#7a1622', khanTui: '#e8c877', dongho: 1, vaiRong: 1.08 }, 'lanh'],
    ['thieu_gia', 'Thiếu gia ăn chơi', { ao: '#f3efe6', quan: '#e4ddcf', toc: 'roi', mau: '#c98a3a', do: 'vestmo', so: '#c3283a', giay: '#6b3d22' }, 'vua'],
    ['chang_re', 'Chàng rể bị khinh', { ao: '#8fa3b8', quan: '#4a5160', toc: 'nam', mau: '#2a2320', do: 'tapde', td: '#d9b36a' }, 'thuong'],
    ['tro_ly', 'Trợ lý', { ao: '#5d6878', quan: '#3e4654', toc: 'nam', do: 'vest', cavat: '#2f62b0', kinh: 1, dongho: 1 }, 'n'],
    ['thu_ky', 'Thư ký', { nu: 1, son: '#c24a5e', ao: '#f7f3ec', vay: '#23232e', vayOm: 1, toc: 'bui', mau: '#3a2418', do: 'somivay', kinh: 1, the: 1, khuyen: '#f1eee8', got: 1, giay: '#23232e' }, 'n'],
    ['ve_si', 'Vệ sĩ', { ao: '#141419', quan: '#101014', toc: 'cua', do: 'vest', cavat: '#141419', kinhden: 1, tai: 1, dongho: 1, vaiRong: 1.22, to: 1.14 }, 'lanh'],
    ['quan_gia', 'Quản gia', { ao: '#2b2b33', quan: '#1c1c22', toc: 'nguoc', mau: '#a9a59d', do: 'vestno', gang: '#fff', ria: '#a9a59d' }, 'n'],
    ['lao_gia', 'Lão gia chủ tịch', { da: '#f6dfc6', ao: '#6b1d25', quan: '#2b2430', toc: 'hoi', do: 'tau', rau: 1, gay: 1 }, 'gian'],
    ['bac_si', 'Bác sĩ', { ao: '#fbfbf8', quan: '#4a5a6c', toc: 'nam', do: 'blouse', kinh: 1 }, 'n'],
    ['dai_ca', 'Đại ca xã hội', { ...AI.chuno, bung: 1.32 }, 'gian'],
  ]],
  ['DU HỌC', [
    ['dhs_nam', 'Du học sinh nam', { ao: '#e07b39', quan: '#3f5680', toc: 'roi', mau: '#231d1b', do: 'hoodie', balo: '#2f6f73', giay: '#f4f4f0' }, 'n'],
    ['dhs_nu', 'Du học sinh nữ', { nu: 1, ao: '#f2c14e', quan: '#4f6fa3', toc: 'duoi', do: 'hoodie', balo: '#c65b6b', giay: '#f4f4f0' }, 'n'],
    ['dhs_nam_nha', 'Du học sinh nam ở phòng', { ao: '#e07b39', quan: '#3f5680', toc: 'roi', mau: '#231d1b', do: 'hoodie', giay: '#f4f4f0' }, 'n'],
    ['dhs_nu_nha', 'Du học sinh nữ ở phòng', { nu: 1, ao: '#f2c14e', quan: '#4f6fa3', toc: 'duoi', do: 'hoodie', giay: '#f4f4f0' }, 'n'],
    ['ban_cung_phong', 'Bạn cùng phòng', { ao: '#5b8f6a', quan: '#4a4a55', toc: 'cua', do: 'hoodie', giay: '#f4f4f0' }, 'cuoi'],
    ['tu_van_vien', 'Anh tư vấn', { ao: '#24458c', quan: '#1f2b44', toc: 'nguoc', do: 'vest', cavat: '#c8202c' }, 'cuoi'],
    ['chu_quan', 'Chủ quán Đài Loan', { ao: '#f3efe6', quan: '#3a3a42', toc: 'nguoc', mau: '#4b4643', do: 'tapde', td: '#c0392b', bung: 1.18, da: '#f8e3cb' }, 'gian'],
    ['bo_que', 'Bố quê', { da: '#efcfa8', ao: '#8b9a7a', quan: '#4a4338', toc: 'nam', mau: '#8d8780', do: 'nut', giay: '#7a4a2a' }, 'thuong'],
  ]],
  ['HIỆN ĐẠI · NỮ', [
    ['nu_ngheo', 'Nữ chính nghèo', { nu: 1, ao: '#a9c3d8', quan: '#4f6fa3', toc: 'duoi', do: 'nut', giay: '#f4f4f0' }, 'thuong'],
    ['nu_lot_xac', 'Nữ chính lột xác', { nu: 1, son: '#c8202c', ao: '#a81224', vay: '#a81224', toc: 'xoan', mau: '#241612', do: 'dam', tay0: 1, ngoc: 1, khuyen: '#ffd24a', vongtay: '#e9c25a', got: 1, giay: '#8f0f1f' }, 'vua'],
    ['hon_the', 'Hôn thê', { nu: 1, son: '#b3162a', ao: '#dec09a', vay: '#dec09a', toc: 'xoan', mau: '#241612', do: 'dam', tay0: 1, ngoc: 1, khuyen: '#f4f7ff', vongtay: '#dfe6ee', got: 1, giay: '#c9a24a' }, 'vua'],
    ['tra_xanh', 'Nữ phụ trà xanh', { nu: 1, son: '#e0607a', ao: '#f6c9d4', vay: '#f3b7c8', toc: 'dai', mau: '#4a2c1c', do: 'dam', no: '#fff', tramNgoc: 1, khuyen: '#fff', got: 1, giay: '#f7e8ec' }, 'khoc'],
    ['nu_tong_tai', 'Nữ tổng tài', { nu: 1, son: '#b3162a', ao: '#f4f1ea', quan: '#ece7da', toc: 'bob', mau: '#1d1512', do: 'vestmo', so: '#22222a', giay: '#17171c', khuyen: '#dfe6ee', dongho: 1, got: 1 }, 'lanh'],
    ['me_chong', 'Mẹ chồng phu nhân', { nu: 1, son: '#a3122a', da: '#fbe9d6', ao: '#33224d', vay: '#33224d', toc: 'bui', mau: '#241a20', do: 'long', ngoc: 1, tramVang: 1, khuyen: '#f1eee8', got: 1, giay: '#1c1c22' }, 'gian'],
    ['co_dau', 'Cô dâu', { nu: 1, son: '#d3405a', ao: '#ffffff', vay: '#ffffff', toc: 'dai', do: 'dam', tay0: 1, voan: 1, xoe: 1, ngoc: 1 }, 'cuoi'],
    ['bao_mau', 'Bảo mẫu', { nu: 1, ao: '#5f7fa8', vay: '#5f7fa8', toc: 'bui', do: 'tapde', td: '#fff', giay: '#222' }, 'n'],
    ['y_ta', 'Y tá', { nu: 1, ao: '#cfe8f2', quan: '#cfe8f2', toc: 'bob', mau: '#3b2a24', do: 'nut', muyta: 1, giay: '#fff' }, 'ngo'],
    ['me_que', 'Mẹ quê', { ...AI.me }, 'cuoi'],
  ]],
  ['TỔNG TÀI · DRAMA', [
    ['tong_tai_lanh', 'Tổng tài lạnh lùng', { ao: '#10141f', quan: '#0c0f16', toc: 'nguoc', mau: '#100d0b', do: 'vest', cavat: '#23283a', khanTui: '#dfe6ee', dongho: 1, vaiRong: 1.1 }, 'lanh'],
    ['tong_tai_ba_dao', 'Tổng tài bá đạo', { ao: '#4a1020', quan: '#1c1016', toc: 'vuot', mau: '#17120f', do: 'vest', cavat: '#17171c', khanTui: '#e8c877', dongho: 1, vaiRong: 1.14, camDo: 'ly_ruou' }, 'gian'],
    ['tong_tai_tre', 'Tổng tài trẻ', { ao: '#27436e', quan: '#1c2b44', toc: 'roi', mau: '#3a2418', do: 'vestmo', so: '#ffffff', dongho: 1, giay: '#6b3d22' }, 'cuoi'],
    ['chu_tich_gia', 'Chủ tịch già', { da: '#f6dfc6', ao: '#2e3a34', quan: '#1f2925', toc: 'nguoc', mau: '#b8b2a8', do: 'vest', cavat: '#6b1d25', ria: '#d8d3cb', gay: 1, dongho: 1 }, 'gian'],
    ['thieu_gia_hien', 'Thiếu gia hiền lành', { ao: '#e8dfc9', quan: '#cbbfa3', toc: 'nam', mau: '#4a2c1c', do: 'vestmo', so: '#ffffff', camDo: 'hop_qua', giay: '#8a5a3a' }, 'cuoi'],
    ['chang_re_o_re', 'Chàng rể ở rể', { ao: '#b8c4cc', quan: '#5c646e', toc: 'nam', mau: '#2a2320', do: 'tapde', td: '#7a9e8c', camDo: 'khay_cafe', giay: '#4a3a30' }, 'thuong'],
    ['ve_si_truong', 'Vệ sĩ trưởng', { ao: '#23232e', quan: '#17171c', toc: 'cua', do: 'vest', cavat: '#7a1622', kinhden: 1, tai: 1, dongho: 1, vaiRong: 1.28, to: 1.18, camDo: 'dien_thoai' }, 'lanh'],
    ['thu_ky_truong', 'Thư ký trưởng', { nu: 1, son: '#b3162a', ao: '#f7f3ec', vay: '#7a1622', vayOm: 1, toc: 'bob', mau: '#241612', do: 'somivay', kinh: 1, the: 1, khuyen: '#e9c25a', camDo: 'ho_so', got: 1, giay: '#17171c' }, 'lanh'],
    ['nu_tong_tai_quyen', 'Nữ tổng tài quyền lực', { nu: 1, son: '#8a1030', ao: '#17171c', quan: '#101014', toc: 'bob', mau: '#100d0b', do: 'vestmo', so: '#a81224', khuyen: '#e9c25a', dongho: 1, camDo: 'cap', got: 1, giay: '#0c0c10' }, 'lanh'],
    ['thien_kim', 'Thiên kim tiểu thư', { nu: 1, son: '#e0607a', ao: '#f6c9d4', vay: '#f9dce4', toc: 'xoan', mau: '#4a2c1c', do: 'dam', tay0: 1, xoe: 1, ngoc: 1, khuyen: '#fff', camDo: 'tui_xach', got: 1, giay: '#e8a9bc' }, 'vua'],
    ['hon_the_kieu', 'Hôn thê kiêu kỳ', { nu: 1, son: '#b3162a', ao: '#c9a24a', vay: '#dec09a', toc: 'bui', mau: '#241612', do: 'dam', tay0: 1, ngoc: 1, tramVang: 1, khuyen: '#e9c25a', camDo: 'ly_ruou', got: 1, giay: '#8a6a1f' }, 'vua'],
    ['tra_xanh_gia_ngay', 'Trà xanh giả ngây', { nu: 1, son: '#f08aa0', ao: '#ffffff', vay: '#f9e8ec', toc: 'haibim', mau: '#5c3a26', do: 'dam', xoe: 1, no: '#f6c9d4', tramNgoc: 1, camDo: 'hoa', giay: '#f7e8ec' }, 'khoc'],
    ['bach_nguyet_quang', 'Bạch nguyệt quang', { nu: 1, son: '#d98a9a', da: '#fff3e8', ao: '#f4f7ff', vay: '#eef3fb', toc: 'dai', mau: '#2a1c14', do: 'dam', tay0: 1, ngoc: 1, khuyen: '#dfe6ee', camDo: 'hoa', got: 1, giay: '#dfe6ee' }, 'cuoi'],
    ['nu_chinh_ngheo_kho', 'Nữ chính nghèo khổ', { nu: 1, da: '#f3d8ba', ao: '#c9b8a3', quan: '#5c646e', toc: 'duoi', mau: '#2a1c14', do: 'nut', camDo: 'gio', giay: '#6b5a4a' }, 'thuong'],
    ['nu_lot_xac_sang', 'Nữ chính lột xác sang chảnh', { nu: 1, son: '#a3122a', ao: '#17171c', vay: '#17171c', toc: 'xoan', mau: '#100d0b', do: 'dam', tay0: 1, ngoc: 1, khuyen: '#e9c25a', vongtay: '#e9c25a', camDo: 'tui_xach', got: 1, giay: '#0c0c10' }, 'vua'],
    ['me_chong_kho', 'Mẹ chồng khó tính', { nu: 1, son: '#8a1030', da: '#fbe9d6', ao: '#5c1420', vay: '#5c1420', toc: 'bui', mau: '#4a3a42', do: 'long', ngoc: 1, tramVang: 1, khuyen: '#e9c25a', camDo: 'quat', got: 1, giay: '#2a0d14' }, 'gian'],
    ['me_chong_hien', 'Mẹ chồng hiền hậu', { nu: 1, son: '#c96a7a', da: '#fbe9d6', ao: '#bfe0d2', vay: '#bfe0d2', toc: 'bui', mau: '#6b5a52', do: 'hoa', ngoc: 1, camDo: 'khay_banh', giay: '#6b5a4a' }, 'cuoi'],
    ['ba_noi_quyen', 'Bà nội quyền lực', { nu: 1, son: '#a3122a', da: '#fbe9d6', ao: '#14524e', vay: '#14524e', toc: 'bui', mau: '#d8d3cb', do: 'long', ngoc: 1, tramVang: 1, khuyen: '#e9c25a', camDo: 'quat', got: 1, giay: '#0f2e2c' }, 'lanh'],
    ['ong_noi', 'Ông nội', { da: '#f6dfc6', ao: '#6b4a2f', quan: '#3f352c', toc: 'hoi', do: 'tau', rau: 1, gay: 1 }, 'cuoi'],
    ['em_chong', 'Em chồng', { be: .9, nu: 1, son: '#e0607a', ao: '#bfe8d8', vay: '#dff5ea', toc: 'haibim', mau: '#2a1c14', do: 'dam', xoe: 1, no: '#fff', camDo: 'dien_thoai', giay: '#f4f4f0' }, 'vua'],
    ['chi_chong', 'Chị chồng', { nu: 1, son: '#b3162a', ao: '#26365a', vay: '#26365a', toc: 'bob', mau: '#1d1512', do: 'dam', ngoc: 1, khuyen: '#dfe6ee', camDo: 'tui_xach', got: 1, giay: '#17171c' }, 'gian'],
    ['ban_than_nu_chinh', 'Bạn thân nữ chính', { nu: 1, son: '#e0607a', ao: '#f2c14e', quan: '#4f6fa3', toc: 'duoi', mau: '#4a2c1c', do: 'hoodie', camDo: 'khay_cafe', giay: '#f4f4f0' }, 'cuoi'],
    ['ban_than_tong_tai', 'Bạn thân tổng tài', { ao: '#cbbfa3', quan: '#8a7a63', toc: 'roi', mau: '#2a1c14', do: 'vestmo', so: '#ffffff', dongho: 1, camDo: 'ly_ruou', giay: '#6b3d22' }, 'cuoi'],
    ['doi_thu_thuong_truong', 'Đối thủ thương trường', { ao: '#4a3a52', quan: '#2e2438', toc: 'nguoc', mau: '#241612', do: 'vest', cavat: '#7a3a8c', khanTui: '#f0c0e0', dongho: 1, vaiRong: 1.1, camDo: 'cap' }, 'lanh'],
    ['luat_su_gia_toc', 'Luật sư gia tộc', { da: '#f6dfc6', ao: '#2b2b33', quan: '#1c1c22', toc: 'nguoc', mau: '#8d8780', do: 'vest', cavat: '#5d6878', kinh: 1, ria: '#b8b2a8', camDo: 'cap' }, 'lanh'],
    ['chu_re', 'Chú rể', { ao: '#f7f3ec', quan: '#23232e', toc: 'nguoc', mau: '#17120f', do: 'vest', cavat: '#a81224', khanTui: '#f6c9d4', hoaCai: 1, dongho: 1, camDo: 'hoa', giay: '#17171c' }, 'cuoi'],
    ['phu_dau', 'Phù dâu', { nu: 1, son: '#d98a9a', ao: '#c9b8e8', vay: '#ddd2f2', toc: 'dai', mau: '#3a2418', do: 'dam', tay0: 1, xoe: 1, ngoc: 1, camDo: 'hoa', got: 1, giay: '#b8a8d8' }, 'cuoi'],
    ['nguoi_yeu_cu', 'Người yêu cũ', { nu: 1, son: '#a3122a', ao: '#14524e', vay: '#14524e', toc: 'xoan', mau: '#241612', do: 'dam', tay0: 1, ngoc: 1, khuyen: '#e9c25a', camDo: 'ly_ruou', got: 1, giay: '#0f2e2c' }, 'vua'],
  ]],
  ['HIỆN ĐẠI · ĐỜI THƯỜNG', [
    ['chi_ke_toan', 'Chị kế toán', { nu: 1, son: '#c24a5e', ao: '#e8eef7', vay: '#2e3a52', vayOm: 1, toc: 'bui', mau: '#2a1c14', do: 'somivay', kinh: 1, the: 1, camDo: 'may_tinh', got: 1, giay: '#23232e' }, 'n'],
    ['anh_ke_toan', 'Anh kế toán', { ao: '#33415e', quan: '#23283a', toc: 'nguoc', mau: '#211a18', do: 'vestmo', so: '#e8eef7', kinh: 1, the: 1, camDo: 'may_tinh', giay: '#17171c' }, 'n'],
    ['nhan_su', 'Chị nhân sự HR', { nu: 1, son: '#d3405a', ao: '#f7f3ec', quan: '#3a3f52', toc: 'bob', mau: '#3a2418', do: 'vestmo', so: '#7a4a8c', the: 1, camDo: 'ho_so', got: 1, giay: '#23232e' }, 'cuoi'],
    ['anh_nhan_su', 'Anh nhân sự HR', { ao: '#3a3f52', quan: '#2a2e3e', toc: 'nam', mau: '#211a18', do: 'vestmo', so: '#f7f3ec', the: 1, camDo: 'ho_so', giay: '#17171c' }, 'cuoi'],
    ['co_ban_banh', 'Cô bán bánh', { nu: 1, son: '#e0607a', ao: '#f6c9d4', quan: '#6b4a3a', toc: 'duoi', mau: '#4a2c1c', do: 'tapde', td: '#fff3e0', camDo: 'khay_banh', giay: '#8a5a3a' }, 'cuoi'],
    ['chu_ban_banh', 'Chú bán bánh', { ao: '#7ab8a0', quan: '#4a3a30', toc: 'nam', mau: '#2a1c14', do: 'tapde', td: '#fff3e0', ria: '#3a2a20', camDo: 'khay_banh', giay: '#5a3a26' }, 'cuoi'],
    ['shipper', 'Anh shipper', { ao: '#1d9e75', quan: '#2e3a3a', toc: 'nam', do: 'nut', mu: 'bao_hiem', muMau: '#1d9e75', phanQuang: '#e8f06a', camDo: 'hop_hang', giay: '#222' }, 'n'],
    ['chi_shipper', 'Chị shipper', { nu: 1, son: '#c24a5e', ao: '#1d9e75', quan: '#2e3a3a', toc: 'duoi', mau: '#2a1c14', do: 'nut', mu: 'bao_hiem', muMau: '#1d9e75', phanQuang: '#e8f06a', camDo: 'hop_hang', giay: '#222' }, 'n'],
    ['duoc_si', 'Chị dược sĩ', { nu: 1, son: '#c24a5e', ao: '#eef7f2', quan: '#3f6b5c', toc: 'bob', mau: '#2a1c14', do: 'blouse', the: 1, camDo: 'hop_thuoc', giay: '#fff' }, 'n'],
    ['anh_duoc_si', 'Anh dược sĩ', { ao: '#eef7f2', quan: '#33584c', toc: 'nam', mau: '#211a18', do: 'blouse', the: 1, camDo: 'hop_thuoc', giay: '#fff' }, 'n'],
    ['co_giao', 'Cô giáo', { nu: 1, son: '#c24a5e', ao: '#ffffff', vay: '#2e4a7a', vayOm: 1, toc: 'bui', mau: '#2a1c14', do: 'somivay', kinh: 1, camDo: 'sach', got: 1, giay: '#23232e' }, 'cuoi'],
    ['thay_giao', 'Thầy giáo', { ao: '#dbe7f5', quan: '#2e3a52', toc: 'nam', mau: '#211a18', do: 'nut', kinh: 1, camDo: 'sach', giay: '#23232e' }, 'cuoi'],
    ['hoc_sinh', 'Nữ học sinh', { be: .82, nu: 1, ao: '#ffffff', vay: '#2e4a7a', toc: 'haibim', mau: '#2a1c14', do: 'nut', khanCo: '#d3222f', balo: '#e0607a', camDo: 'sach', giay: '#f4f4f0' }, 'cuoi'],
    ['hoc_sinh_nam', 'Nam học sinh', { be: .82, ao: '#ffffff', quan: '#2e4a7a', toc: 'nam', mau: '#211a18', do: 'nut', khanCo: '#d3222f', balo: '#2f6f9e', camDo: 'sach', giay: '#f4f4f0' }, 'cuoi'],
    ['tai_xe_taxi', 'Anh tài xế taxi', { ao: '#f2c14e', quan: '#3a3a42', toc: 'nam', do: 'nut', mu: 'luoi', muMau: '#2e4a7a', the: 1, camDo: 'vo_lang', giay: '#222' }, 'n'],
    ['chi_tai_xe_taxi', 'Chị tài xế taxi', { nu: 1, son: '#c24a5e', ao: '#f2c14e', quan: '#3a3a42', toc: 'duoi', mau: '#2a1c14', do: 'nut', mu: 'luoi', muMau: '#2e4a7a', the: 1, camDo: 'vo_lang', giay: '#222' }, 'n'],
    ['tho_sua_xe', 'Anh thợ sửa xe', { da: '#f3d8ba', ao: '#33506e', quan: '#26303e', toc: 'cua', do: 'nut', vetDau: 1, camDo: 'co_le', giay: '#17130f', vaiRong: 1.1 }, 'gian'],
    ['chi_tho_sua_xe', 'Chị thợ sửa xe', { nu: 1, son: '#c24a5e', da: '#f3d8ba', ao: '#4a6b8c', quan: '#2e3f52', toc: 'bui', mau: '#2a1c14', do: 'nut', vetDau: 1, camDo: 'co_le', giay: '#17130f', vaiRong: 1.04 }, 'gian'],
    ['dau_bep', 'Anh đầu bếp', { ao: '#ffffff', quan: '#3a3a42', toc: 'nam', do: 'nut', mu: 'dau_bep', khanCo: '#d3222f', ria: '#2a2320', camDo: 'va', giay: '#222', bung: 1.12 }, 'cuoi'],
    ['chi_dau_bep', 'Chị đầu bếp', { nu: 1, son: '#c24a5e', ao: '#ffffff', quan: '#3a3a42', toc: 'bui', mau: '#2a1c14', do: 'nut', mu: 'dau_bep', khanCo: '#d3222f', camDo: 'va', giay: '#222', bung: 1.06 }, 'cuoi'],
    ['phuc_vu_cafe', 'Chị phục vụ quán cà phê', { nu: 1, son: '#e0607a', ao: '#f3efe6', quan: '#3a3a42', toc: 'duoi', mau: '#4a2c1c', do: 'tapde', td: '#6b4a2f', camDo: 'khay_cafe', giay: '#f4f4f0' }, 'cuoi'],
    ['anh_phuc_vu_cafe', 'Anh phục vụ quán cà phê', { ao: '#dbe7f5', quan: '#3a3a42', toc: 'roi', mau: '#2a1c14', do: 'tapde', td: '#6b4a2f', camDo: 'khay_cafe', giay: '#f4f4f0' }, 'cuoi'],
    ['ba_tap_hoa', 'Bà bán tạp hóa', { nu: 1, da: '#fbe9d6', ao: '#c65b6b', quan: '#4a3a42', toc: 'bui', mau: '#8d8780', do: 'hoa', camDo: 'gio', giay: '#6b3d22' }, 'gian'],
    ['ong_tap_hoa', 'Ông bán tạp hóa', { da: '#f6dfc6', ao: '#5f7a5c', quan: '#4a4338', toc: 'hoi', do: 'nut', ria: '#d8d3cb', camDo: 'gio', giay: '#6b3d22' }, 'gian'],
    ['co_lao_cong', 'Cô lao công', { nu: 1, da: '#f3d8ba', ao: '#e07b39', quan: '#4a4a55', toc: 'bui', mau: '#2a1c14', do: 'nut', mu: 'khan', muMau: '#7ab8d8', phanQuang: '#e8f06a', camDo: 'choi', giay: '#333' }, 'thuong'],
    ['chu_lao_cong', 'Chú lao công', { da: '#f3d8ba', ao: '#e07b39', quan: '#4a4a55', toc: 'cua', do: 'nut', mu: 'luoi', muMau: '#2e6b8c', phanQuang: '#e8f06a', camDo: 'choi', giay: '#333' }, 'thuong'],
    ['cong_nhan', 'Anh công nhân', { da: '#f3d8ba', ao: '#e07b39', quan: '#3a4a5c', toc: 'cua', do: 'nut', mu: 'bao_ho', muMau: '#f2c14e', phanQuang: '#e8f06a', camDo: 'bua', giay: '#17130f', vaiRong: 1.12 }, 'n'],
    ['chi_cong_nhan', 'Chị công nhân', { nu: 1, son: '#c24a5e', da: '#f3d8ba', ao: '#e07b39', quan: '#3a4a5c', toc: 'duoi', mau: '#2a1c14', do: 'nut', mu: 'bao_ho', muMau: '#f2c14e', phanQuang: '#e8f06a', camDo: 'bua', giay: '#17130f', vaiRong: 1.04 }, 'n'],
    ['nong_dan', 'Cô nông dân', { nu: 1, son: '#c24a5e', da: '#efcfa8', ao: '#8b9a7a', quan: '#4a4338', toc: 'non', do: 'nut', camDo: 'gio_lua', giay: '#7a4a2a' }, 'cuoi'],
    ['chu_nong_dan', 'Chú nông dân', { da: '#efcfa8', ao: '#6b7a52', quan: '#4a4338', toc: 'non_nam', do: 'nut', camDo: 'gio_lua', giay: '#7a4a2a' }, 'cuoi'],
    ['ngu_dan', 'Chú ngư dân', { da: '#e8bd92', ao: '#3f7a9e', quan: '#2e4a5c', toc: 'nam', do: 'nut', mu: 'luoi', muMau: '#e07b39', keAo: '#f4f1ea', camDo: 'ca', giay: '#222', ria: '#2a2320' }, 'cuoi'],
    ['co_ngu_dan', 'Cô ngư dân', { nu: 1, son: '#c24a5e', da: '#f3d8ba', ao: '#e07b8c', quan: '#2e4a5c', toc: 'duoi', mau: '#2a1c14', do: 'nut', mu: 'luoi', muMau: '#2e6b8c', keAo: '#ffffff', camDo: 'ca', giay: '#222' }, 'cuoi'],
    ['tho_may', 'Cô thợ may', { nu: 1, son: '#c24a5e', ao: '#bfe0d2', vay: '#3f7a6b', toc: 'bob', mau: '#2a1c14', do: 'dam', thuocDay: 1, camDo: 'keo', giay: '#3a3a42' }, 'n'],
    ['anh_tho_may', 'Anh thợ may', { ao: '#33584c', quan: '#2e3a3a', toc: 'nam', mau: '#211a18', do: 'tapde', td: '#f2e6cf', thuocDay: 1, camDo: 'keo', giay: '#3a3a42' }, 'n'],
    ['tho_cat_toc', 'Anh thợ cắt tóc', { ao: '#2a2a32', quan: '#3a3a42', toc: 'roi', mau: '#7a3a8c', do: 'tapde', td: '#17171c', camDo: 'keo', giay: '#f4f4f0' }, 'vua'],
    ['chi_tho_cat_toc', 'Chị thợ cắt tóc', { nu: 1, son: '#d3405a', ao: '#2a2a32', quan: '#4a3a52', toc: 'dai', mau: '#b03a6e', do: 'tapde', td: '#17171c', camDo: 'keo', giay: '#f4f4f0' }, 'vua'],
    ['nhan_vien_ngan_hang', 'Chị nhân viên ngân hàng', { nu: 1, son: '#b3162a', ao: '#f4f1ea', quan: '#23283a', toc: 'bob', mau: '#1d1512', do: 'vestmo', so: '#2e4a7a', khanCo: '#2e4a7a', the: 1, camDo: 'the_tien', got: 1, giay: '#17171c' }, 'cuoi'],
    ['anh_nhan_vien_ngan_hang', 'Anh nhân viên ngân hàng', { ao: '#23283a', quan: '#1c2130', toc: 'nguoc', mau: '#17120f', do: 'vest', cavat: '#2e4a7a', the: 1, camDo: 'the_tien', giay: '#17171c' }, 'cuoi'],
    ['luat_su', 'Anh luật sư', { ao: '#3a3f52', quan: '#2a2e3e', toc: 'nguoc', mau: '#17120f', do: 'vest', cavat: '#5d6878', kinh: 1, camDo: 'cap', giay: '#17171c' }, 'lanh'],
    ['chi_luat_su', 'Chị luật sư', { nu: 1, son: '#b3162a', ao: '#5d3a6e', quan: '#2a2e3e', toc: 'bob', mau: '#241612', do: 'vestmo', so: '#f7f3ec', kinh: 1, camDo: 'cap', got: 1, giay: '#17171c' }, 'lanh'],
    ['canh_sat', 'Anh cảnh sát', { ao: '#2e5a8c', quan: '#1f3a5c', toc: 'cua', do: 'nut', mu: 'canh_sat', muMau: '#1f3a5c', huyHieu: 1, camDo: 'duong', giay: '#111', vaiRong: 1.1 }, 'gian'],
    ['chi_canh_sat', 'Chị cảnh sát', { nu: 1, son: '#b3162a', ao: '#2e5a8c', quan: '#1f3a5c', toc: 'duoi', mau: '#2a1c14', do: 'nut', mu: 'canh_sat', muMau: '#1f3a5c', huyHieu: 1, camDo: 'duong', giay: '#111', vaiRong: 1.04 }, 'gian'],
    ['cuu_hoa', 'Anh lính cứu hỏa', { ao: '#c0392b', quan: '#3a3a42', toc: 'cua', do: 'nut', mu: 'cuu_hoa', muMau: '#d3222f', phanQuang: '#f2c14e', camDo: 'binh_cuu_hoa', giay: '#17130f', vaiRong: 1.16, to: 1.06 }, 'gian'],
    ['chi_cuu_hoa', 'Chị lính cứu hỏa', { nu: 1, son: '#c24a5e', ao: '#c0392b', quan: '#3a3a42', toc: 'duoi', mau: '#2a1c14', do: 'nut', mu: 'cuu_hoa', muMau: '#d3222f', phanQuang: '#f2c14e', camDo: 'binh_cuu_hoa', giay: '#17130f', vaiRong: 1.08, to: 1.03 }, 'gian'],
    ['streamer', 'Chị streamer', { nu: 1, son: '#e0607a', ao: '#f2a9c4', quan: '#4a3a52', toc: 'dai', mau: '#7a3a8c', do: 'hoodie', mu: 'tai_nghe', muMau: '#2a2a32', camDo: 'micro', giay: '#f4f4f0' }, 'cuoi'],
    ['anh_streamer', 'Anh streamer', { ao: '#3a6bd8', quan: '#2a2e3e', toc: 'roi', mau: '#2a1c14', do: 'hoodie', mu: 'tai_nghe', muMau: '#2a2a32', camDo: 'micro', giay: '#f4f4f0' }, 'cuoi'],
    ['me_bim', 'Mẹ bỉm', { nu: 1, ao: '#f6d9c9', quan: '#6b5a6e', toc: 'bui', mau: '#3a2418', do: 'nut', camDo: 'em_be', giay: '#8a6a7a' }, 'yeu'],
    ['bo_bim', 'Bố bỉm', { ao: '#bfe0d2', quan: '#3a4a52', toc: 'nam', mau: '#2a1c14', do: 'nut', camDo: 'em_be', giay: '#3a3a42' }, 'yeu'],
  ]],
  ['TRẺ EM · CAO THỦ', [
    ['be_trai', 'Bé trai thiên tài', { be: .72, ao: '#2f4a7a', quan: '#8a6a45', toc: 'nam', do: 'vest', cavat: '#c8202c' }, 'vua'],
    ['be_gai', 'Bé gái', { be: .7, nu: 1, ao: '#f6c84a', vay: '#f6c84a', toc: 'haibim', do: 'dam', xoe: 1, giay: '#e0607a' }, 'yeu'],
    ['than_y', 'Thần y xuống núi', { ao: '#f3f0e4', vay: '#f3f0e4', vien: '#3f7a5c', toc: 'bui_nam', do: 'bao', gio: 1, giay: '#3b332f' }, 'vua'],
    ['su_phu', 'Sư phụ', { da: '#f6dfc6', ao: '#8fa7b8', vay: '#8fa7b8', vien: '#f4f1ea', toc: 'bui_nam', mau: '#e9e5dd', do: 'bao', rau: 1, giay: '#3b332f' }, 'cuoi'],
    ['chien_than', 'Chiến thần', { ao: '#3d4a37', quan: '#2f3a2b', toc: 'cua', do: 'linh', choang: '#1d231b', seo: 1, giay: '#17130f', to: 1.1 }, 'lanh'],
    ['sat_thu', 'Sát thủ', { ao: '#1c1c22', quan: '#17171c', toc: 'trum', do: 'dai', khau: 1, giay: '#111' }, 'gian'],
    ['bao_ve', 'Bảo vệ', { ao: '#7fa8cf', quan: '#26365a', toc: 'mu', do: 'nut', bung: 1.15 }, 'ngo'],
    ['co_hang_xom', 'Cô hàng xóm', { ...AI.colanh }, 'ngo'],
    ['ong_hang_xom', 'Ông hàng xóm', { ...AI.ongtu }, 'ngo'],
  ]],
  ['CỔ TRANG · XUYÊN KHÔNG', [
    ['hoang_de', 'Hoàng đế', { ao: '#e8b42e', vay: '#e8b42e', vien: '#a8201e', toc: 'vua', do: 'bao', theu: '#a8201e', ria: '#1d1816', rau2: 1, camDo: 'chieu_chi' }, 'lanh'],
    ['hoang_hau', 'Hoàng hậu', { nu: 1, son: '#b3162a', ao: '#b01f2e', vay: '#b01f2e', vien: '#e8b42e', toc: 'phuong', do: 'bao', theu: '#e8b42e', khuyen: '#e9c25a', camDo: 'quat' }, 'vua'],
    ['quy_phi', 'Quý phi', { nu: 1, son: '#8a1030', ao: '#7a3a8c', vay: '#7a3a8c', vien: '#f0c0e0', toc: 'phuong', do: 'bao', bac: 1, khuyen: '#dfe3ee', camDo: 'quat_tron' }, 'gian'],
    ['thai_tu', 'Thái tử', { ao: '#f1ead6', vay: '#f1ead6', vien: '#c79a2e', toc: 'bui_nam', do: 'bao', theu: '#c79a2e', camDo: 'ngoc_boi' }, 'vua'],
    ['vuong_gia', 'Vương gia', { ao: '#262b4a', vay: '#262b4a', vien: '#9fb2d8', toc: 'dai_nam', do: 'bao', camDo: 'quat_den' }, 'lanh'],
    ['tieu_thu', 'Tiểu thư', { nu: 1, son: '#e0607a', ao: '#bfe0d2', vay: '#eaf5ee', vien: '#6fb39a', toc: 'co_nu', do: 'bao', khuyen: '#f7c1d3', camDo: 'hoa' }, 'soc'],
    ['cung_nu', 'Cung nữ', { nu: 1, ao: '#f0a9a0', vay: '#f7d9cf', vien: '#c65a5a', toc: 'haibui', do: 'bao', camDo: 'khay_tra' }, 'thuong'],
    ['thai_giam', 'Thái giám', { ao: '#3c5f6e', vay: '#3c5f6e', vien: '#1c2a32', toc: 'mu_quan', do: 'bao', camDo: 'phat_tran' }, 'cuoi'],
    ['tuong_quan', 'Tướng quân', { ao: '#8d99a8', vay: '#8f2a2a', vien: '#c9d2dc', toc: 'mu_tru', do: 'giap', choang: '#a8201e', to: 1.1, camDo: 'kiem' }, 'gian'],
    ['hiep_khach_nam', 'Hiệp khách nam', { ao: '#4a5a52', vay: '#3a463f', vien: '#a8201e', toc: 'bui_nam', mau: '#1d1816', khanDau: '#a8201e', do: 'bao', camDo: 'kiem' }, 'lanh'],
    ['hiep_khach_nu', 'Hiệp khách nữ', { nu: 1, son: '#c24a5e', ao: '#eef3f8', vay: '#dbe7f5', vien: '#2e6b8c', toc: 'co_nu', mau: '#241612', do: 'bao', camDo: 'kiem' }, 'lanh'],
    ['dao_si', 'Đạo sĩ', { da: '#f6dfc6', ao: '#f3f0e4', vay: '#e8e2d2', vien: '#3a3a42', toc: 'bui_nam', mau: '#8d8780', do: 'bao', batQuai: 1, ria: '#d8d3cb', camDo: 'phat_tran' }, 'cuoi'],
    ['hoa_thuong', 'Hòa thượng', { ao: '#d88a2e', vay: '#c4761f', vien: '#7a4a1f', toc: 'troc', chamHuong: 1, do: 'bao', caSa: '#a8201e', chuoiHat: 1, camDo: 'mo_go' }, 'cuoi'],
    ['ni_co', 'Ni cô', { nu: 1, ao: '#8d9299', vay: '#7a7f87', vien: '#4a4a52', toc: 'mu_ni', do: 'bao', chuoiHat: 1, camDo: 'mo_go' }, 'n'],
    ['nong_dan_xua_nam', 'Nông dân xưa nam', { da: '#efcfa8', ao: '#7a5c3a', quan: '#3a332c', vien: '#5a4632', toc: 'non_nam', do: 'bao', camDo: 'cuoc', giay: '#5a4632' }, 'cuoi'],
    ['nong_dan_xua_nu', 'Nông dân xưa nữ', { nu: 1, da: '#f3d8ba', ao: '#6b7a52', quan: '#4a3a2c', vien: '#44503a', toc: 'non', do: 'bao', camDo: 'liem', giay: '#5a4632' }, 'cuoi'],
    ['ba_moi', 'Bà mối', { nu: 1, son: '#a3122a', da: '#fbe9d6', ao: '#a83a4a', vay: '#8c2a3a', vien: '#e8b42e', toc: 'bui', mau: '#8d8780', do: 'bao', notRuoi: 1, khuyen: '#e9c25a', camDo: 'hong_bao' }, 'cuoi'],
    ['quan_huyen', 'Quan huyện', { ao: '#a8201e', vay: '#8f1a18', vien: '#17171c', toc: 'mu_quan_huyen', do: 'bao', theu: '#e8b42e', ria: '#1d1816', camDo: 'kinh_duong_moc' }, 'gian'],
    ['nha_dich', 'Nha dịch', { ao: '#2e4a6e', vay: '#243a58', vien: '#e8b42e', toc: 'mu_nha_dich', do: 'bao', theBai: 1, camDo: 'gay_con' }, 'gian'],
    ['tu_tai', 'Tú tài', { ao: '#eef3ee', vay: '#e2ece2', vien: '#5f8c6b', toc: 'bui_nam', mau: '#241612', do: 'bao', camDo: 'sach_co' }, 'n'],
    ['ca_ky', 'Ca kỹ', { nu: 1, son: '#c2183f', ao: '#c2185b', vay: '#e0607a', vien: '#f6c9d4', toc: 'co_nu', mau: '#241612', do: 'bao', khuyen: '#e9c25a', camDo: 'ty_ba' }, 'cuoi'],
  ]],
  ['THÚ CƯNG', [
    ['cho', 'Chó', { thu: 'cho', long: '#d89a5a', bung: '#f8e2b0', tai: '#b06d24', vong: '#c8202c' }, 'cuoi'],
    ['meo', 'Mèo', { thu: 'meo', long: '#f0a35e', bung: '#fff3e0', tai: '#d97f3a', vong: '#2e6b8c', nu: 1 }, 'n'],
    ['tho', 'Thỏ', { thu: 'tho', long: '#f4f1ea', bung: '#ffffff', tai: '#f6c9d4', nu: 1 }, 'yeu'],
    ['chim', 'Chim', { thu: 'chim', long: '#3a9ec4', bung: '#f2c14e', tai: '#2e7a9e', nu: 1 }, 'cuoi'],
    ['ngua', 'Ngựa', { thu: 'ngua', long: '#a86a3f', bung: '#c98a5a', tai: '#6b4226', vong: '#a8201e' }, 'n'],
  ]],
];
KHO.forEach(([, L]) => L.forEach(([ma, ten, c, e]) => { AI[ma] = { da: '#fdeeda', giay: '#17171c', ...c, ten, e }; if (AI[ma].tay === undefined) AI[ma].tay = c.tay0 ? 0 : c.do === 'tapde' ? c.ao : c.ao; }));

const _ts = tocSau, _tt = tocTruoc, _mat = mat, _ng = nguoi;
const M = (c, d) => c.mau || d;
tocSau = function (g, k, c = {}) {
  _ts(g, k); const m = M(c, '#211a18'), mg = grad(g, -140, -60, 140, 220, m, .13, .34);
  const soi = (x0, y1) => [-1, 1].forEach(sd => { co(g, sd * x0, -20, sd * (x0 + 14), y1 * .45, sd * (x0 - 6), y1, 4.5, 'rgba(0,0,0,.3)'); co(g, sd * (x0 - 26), -14, sd * (x0 - 12), y1 * .4, sd * (x0 - 30), y1 * .86, 4, 'rgba(255,255,255,.13)'); });
  if (c.voan) { duong(g, 'M-116 -90C-182 40 -192 250 -164 330L164 330C192 250 182 40 116 -90Z', 'rgba(255,255,255,.72)', 6); co(g, -120, 60, -140, 180, -128, 300, 4, 'rgba(190,210,230,.6)'); co(g, 120, 60, 140, 180, 128, 300, 4, 'rgba(190,210,230,.6)'); }
  if (k === 'dai' || k === 'co_nu' || k === 'dai_nam') { duong(g, 'M-118 -42C-148 60 -142 150 -124 204C-108 188 -96 202 -80 214C-60 198 -40 212 -20 216C0 202 22 214 42 214C62 200 82 212 98 202C112 188 122 196 126 204C142 148 148 60 118 -42Z', mg, 7); soi(112, 196); }
  if (k === 'xoan') { duong(g, 'M-116 -42C-166 -2 -142 38 -160 78C-176 116 -140 136 -152 174C-144 208 -106 202 -88 186L88 186C106 202 144 208 152 174C140 136 176 116 160 78C142 38 166 -2 116 -42Z', mg, 7); soi(126, 178); co(g, -140, 60, -118, 96, -138, 140, 5, 'rgba(255,255,255,.16)'); co(g, 140, 60, 118, 96, 138, 140, 5, 'rgba(255,255,255,.16)'); }
  if (k === 'duoi') { duong(g, 'M-86 -102C-184 -134 -210 -24 -182 72C-168 30 -146 -2 -108 -32Z', mg, 7); co(g, -150, -84, -182, -20, -176, 48, 5, 'rgba(255,255,255,.16)'); }
  if (k === 'bob') { duong(g, 'M-118 -42C-144 38 -138 88 -116 110L116 110C138 88 144 38 118 -42Z', mg, 7); soi(108, 100); }
  if (k === 'haibim') [-1, 1].forEach(s => { duong(g, `M${s * 112} -20C${s * 176} 10 ${s * 170} 80 ${s * 150} 130C${s * 128} 110 ${s * 116} 60 ${s * 104} 20Z`, m, 7); elip(g, s * 134, 0, 13, 13, '#e0607a', 5); });
  if (k === 'haibui') [-1, 1].forEach(s => elip(g, s * 84, -132, 38, 38, m, 7));
  if (k === 'phuong') { duong(g, 'M-126 -40C-150 40 -140 90 -112 110L112 110C140 90 150 40 126 -40Z', m, 7); elip(g, 0, -150, 74, 56, m, 7); }
  if (k === 'trum') duong(g, 'M-150 110C-184 -110 -80 -176 0 -186C80 -176 184 -110 150 110Z', '#2a2a32', 8);
  if (k === 'non_nam') duong(g, 'M-116 -30C-122 18 -112 48 -92 62L92 62C112 48 122 18 116 -30C88 -58 -88 -58 -116 -30Z', '#332a26', 7);
};
const maiNu = (g, m, c = {}) => { // mái lệch sang, lọn ôm má hai bên
  duong(g, 'M-122 16C-140 -102 -76 -150 2 -146C80 -148 140 -102 122 16C114 -24 88 -58 32 -100C2 -62 -74 -50 -100 -32C-112 -16 -116 0 -122 16Z', grad(g, -120, -148, 120, 10, m, .14, .3), 6);
  bongToc(g, m);
  [-1, 1].forEach(sd => { duong(g, `M${sd * 116} -28C${sd * 128} 26 ${sd * 122} 74 ${sd * 104} 104C${sd * 96} 62 ${sd * 98} 8 ${sd * 104} -34Z`, grad(g, sd * 96, -34, sd * 128, 104, m, .1, .32), 5.5); co(g, sd * 112, -10, sd * 118, 40, sd * 108, 84, 4, 'rgba(255,255,255,.16)'); });
  co(g, -64, -84, -28, -112, 22, -110, 5, 'rgba(255,255,255,.2)'); co(g, 30, -102, 64, -92, 90, -64, 5, 'rgba(255,255,255,.14)');
  if (c.tramNgoc) { elip(g, 88, -78, 9, 9, '#fff', 3.5); elip(g, 104, -64, 6.5, 6.5, '#fff', 3); elip(g, 72, -66, 5.5, 5.5, '#f7c1d3', 3); }
};
tocTruoc = function (g, k, c = {}) {
  const m = M(c, '#211a18'); if (['vuot', 'bui', 'hoi', 'troc', 'non'].includes(k)) { _tt(g, k); }
  if (k === 'nam') { if (c.mau) { duong(g, 'M-122 4C-140 -108 -76 -150 6 -146C88 -146 136 -98 120 4C112 -16 106 -36 100 -54C40 -66 -48 -66 -94 -52C-104 -34 -112 -12 -122 4Z', grad(g, -120, -148, 120, 0, m, .14, .3), 6); bongToc(g, m); co(g, -58, -56, -38, -86, -14, -104, 5, 'rgba(255,255,255,.16)'); co(g, 30, -58, 48, -84, 66, -96, 5, 'rgba(255,255,255,.16)'); } else _tt(g, k); }
  if (k === 'nguoc') { duong(g, 'M-120 -6C-138 -118 -66 -162 12 -158C88 -158 138 -108 120 -6C112 -42 96 -80 66 -96C18 -82 -48 -82 -82 -90C-98 -70 -110 -38 -120 -6Z', grad(g, -120, -160, 120, -4, m, .16, .3), 6); bongToc(g, m); [-66, -28, 12, 50].forEach(x => co(g, x, -90, x - 6, -124, x + 16, -148, 4, 'rgba(255,255,255,.1)')); co(g, -96, -66, -104, -34, -108, -8, 4.5, 'rgba(0,0,0,.3)'); co(g, 98, -66, 106, -34, 110, -8, 4.5, 'rgba(0,0,0,.3)'); }
  if (k === 'roi') { duong(g, 'M-122 0C-150 -98 -90 -148 -56 -144C-46 -174 -8 -178 6 -156C36 -180 74 -166 72 -144C122 -138 142 -68 120 -4C106 -20 102 -42 92 -58C80 -44 64 -44 54 -70C40 -46 12 -42 -4 -72C-20 -42 -48 -38 -58 -64C-76 -38 -98 -40 -104 -18Z', grad(g, -122, -176, 122, 0, m, .15, .3), 6); bongToc(g, m); co(g, -56, -108, -26, -132, 6, -126, 5.5, 'rgba(255,255,255,.26)'); }
  if (k === 'cua') { duong(g, 'M-116 -28C-118 -106 -62 -136 2 -136C66 -136 118 -106 114 -28C104 -68 76 -94 2 -96C-74 -94 -104 -68 -116 -28Z', grad(g, -116, -136, 116, -26, '#2b2624', .16, .3), 6); bongToc(g, '#2b2624'); co(g, -80, -84, -40, -112, 20, -112, 6, 'rgba(255,255,255,.18)'); }
  if (['dai', 'xoan', 'duoi', 'haibim', 'haibui', 'co_nu', 'phuong'].includes(k)) maiNu(g, m, c);
  if (k === 'bob') { duong(g, 'M-124 62C-146 -98 -78 -148 2 -144C82 -148 146 -98 124 62C110 38 106 -2 98 -48C40 -62 -44 -62 -94 -48C-104 -2 -108 38 -124 62Z', grad(g, -124, -146, 124, 62, m, .14, .32), 6); bongToc(g, m); [-52, -10, 40].forEach(x => co(g, x, -52, x + 4, -80, x + 14, -100, 4.5, 'rgba(255,255,255,.18)')); [-1, 1].forEach(sd => co(g, sd * 112, -20, sd * 118, 22, sd * 110, 54, 4.5, 'rgba(255,255,255,.14)')); }
  if (k === 'bui_nam' || k === 'dai_nam') { elip(g, 0, -164, 34, 34, m, 7); duong(g, 'M-128 0C-146 -110 -70 -150 0 -146C76 -150 146 -110 128 0C116 -40 96 -84 40 -96L0 -84L-40 -96C-96 -84 -116 -40 -128 0Z', m, 6); duong(g, 'M-26 -150h52v-20h-52z', c.vien || '#c79a2e', 5); if (k === 'dai_nam') [-1, 1].forEach(s => duong(g, `M${s * 118} -40C${s * 138} 30 ${s * 132} 90 ${s * 124} 140C${s * 108} 100 ${s * 110} 30 ${s * 104} -40Z`, m, 6)); }
  if (k === 'co_nu') { elip(g, -40, -158, 32, 26, m, 7, -.3); elip(g, 40, -158, 32, 26, m, 7, .3); [[-62, -118], [62, -118]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) elip(g, x + Math.cos(i * 1.257) * 11, y + Math.sin(i * 1.257) * 11, 8, 8, '#f7a8b8', 3); elip(g, x, y, 6, 6, '#ffd93b'); }); }
  if (k === 'haibui') [-1, 1].forEach(s => elip(g, s * 84, -108, 10, 10, '#c65a5a', 4));
  if (k === 'phuong') { const v = c.bac ? '#dfe3ee' : '#ffcf33', r = c.bac ? '#b06ad0' : '#d3222f'; duong(g, 'M-96 -116L-112 -176L-62 -150L-34 -206L0 -160L34 -206L62 -150L112 -176L96 -116Q0 -142 -96 -116Z', v, 6); [-62, 0, 62].forEach(x => elip(g, x, -142, 9, 9, r, 4)); [-1, 1].forEach(s => { g.lineWidth = 4; g.strokeStyle = v; g.beginPath(); g.moveTo(s * 104, -120); g.lineTo(s * 142, -40); g.stroke(); elip(g, s * 142, -34, 8, 11, r, 4); }); }
  if (k === 'vua') { duong(g, 'M-128 -4C-140 -80 -110 -120 -90 -126L90 -126C110 -120 140 -80 128 -4C114 -50 100 -86 80 -92L-80 -92C-100 -86 -114 -50 -128 -4Z', m, 6); duong(g, 'M-84 -108L-70 -176L70 -176L84 -108Z', '#ffcf33', 7); elip(g, 0, -140, 14, 14, '#d3222f', 5); duong(g, 'M-150 -196L150 -196L138 -172L-138 -172Z', '#17130f', 6); for (let i = 0; i < 7; i++) { const x = -126 + i * 42; g.lineWidth = 3; g.strokeStyle = '#ffcf33'; g.beginPath(); g.moveTo(x, -172); g.lineTo(x, -128); g.stroke(); for (let j = 0; j < 3; j++) elip(g, x, -162 + j * 16, 5, 5, j % 2 ? '#fff' : '#d3222f', 2); } }
  if (k === 'mu_quan') { duong(g, 'M-128 -44C-120 -80 -90 -96 0 -98C90 -96 120 -80 128 -44L118 -104L-118 -104Z', m, 6); duong(g, 'M-122 -84Q0 -118 122 -84L104 -186Q0 -204 -104 -186Z', '#1c2a32', 7); elip(g, 0, -136, 15, 15, '#4fc0a0', 5); }
  if (k === 'mu_quan_huyen') { // mũ cánh chuồn quan huyện: chỏm đen + hai cánh ngang
    [-1, 1].forEach(s => { duong(g, `M${s * 78} -118C${s * 150} -138 ${s * 196} -128 ${s * 202} -96C${s * 160} -84 ${s * 112} -92 ${s * 80} -100Z`, '#23232e', 7); elip(g, s * 186, -108, 9, 9, '#e8b42e', 3.5); });
    duong(g, 'M-96 -70C-102 -138 -52 -172 4 -170C60 -172 106 -136 100 -70Q2 -92 -96 -70Z', '#2b2b33', 7);
    duong(g, 'M-96 -78Q2 -100 100 -78L100 -58Q2 -80 -96 -58Z', '#17171c', 6); elip(g, 2, -128, 16, 16, '#e8b42e', 5); elip(g, 2, -128, 7, 7, '#a8201e', 3); }
  if (k === 'mu_nha_dich') { // mũ lính nha dịch: chỏm xanh đen + thẻ bài trước trán
    duong(g, 'M-104 -56C-110 -128 -56 -162 4 -160C64 -162 112 -126 106 -56Q4 -80 -104 -56Z', '#243a58', 7);
    duong(g, 'M-104 -64Q4 -88 106 -64L106 -42Q4 -66 -104 -42Z', '#17171c', 6);
    duong(g, 'M-30 -138h68v44h-68z', '#e8b42e', 6); duong(g, 'M-16 -126h40M-16 -112h40', 0, 6, '#7a1622'); }
  if (k === 'mu_ni') { // mũ ni xám ôm đầu, chỏm tròn
    duong(g, 'M-118 -18C-130 -104 -66 -152 4 -150C74 -152 132 -102 120 -16C96 -52 54 -84 2 -86C-52 -84 -96 -50 -118 -18Z', grad(g, -116, -150, 116, -16, '#8d9299', .14, .28), 7);
    co(g, -104, -44, -40, -86, 30, -92, 5, 'rgba(255,255,255,.35)'); co(g, -90, -24, -30, -62, 44, -68, 4.5, 'rgba(0,0,0,.25)');
    elip(g, 4, -146, 20, 14, '#7a7f87', 5); }
  if (c.khanDau) { // khăn buộc đầu hiệp khách + hai dải bay sau
    duong(g, 'M-124 -52Q2 -92 128 -52L124 -22Q2 -60 -120 -22Z', c.khanDau, 6);
    duong(g, 'M-118 -40C-168 -18 -182 34 -168 84C-146 52 -128 18 -112 -8Z', c.khanDau, 6);
    duong(g, 'M-104 -34C-140 -6 -146 40 -136 76C-122 44 -112 12 -100 -10Z', pha(c.khanDau, '#000000', .25), 5);
    elip(g, 96, -44, 13, 11, pha(c.khanDau, '#000000', .2), 4); }
  if (c.chamHuong) [-30, 2, 34].forEach(x => elip(g, x, -112, 6, 6, '#8a5a3a', 3)); // chấm giới hương hòa thượng
  if (k === 'mu_tru') { duong(g, 'M-138 20C-156 -120 -70 -160 0 -160C70 -160 156 -120 138 20L108 6C112 -50 96 -76 60 -80L0 -62L-60 -80C-96 -76 -112 -50 -108 6Z', '#aab4c0', 8); duong(g, 'M-12 -158L0 -200L12 -158Z', '#e8b42e', 6); duong(g, 'M0 -196C40 -250 90 -230 96 -190C70 -206 40 -196 0 -186Z', '#d3222f', 6); elip(g, 0, -106, 14, 18, '#e8b42e', 5); }
  if (k === 'trum') duong(g, 'M-134 60C-160 -96 -80 -158 0 -162C80 -158 160 -96 134 60C120 -40 90 -78 0 -84C-90 -78 -120 -40 -134 60Z', '#2a2a32', 8);
  if (k === 'non_nam') { duong(g, 'M-112 -28C-90 -62 -40 -72 0 -72C40 -72 90 -62 112 -28L104 -78L-104 -78Z', '#332a26', 6);
    duong(g, 'M-196 -52L-6 -204Q0 -210 6 -204L196 -52Q100 -86 0 -86Q-100 -86 -196 -52Z', '#ecd9a0', 7);
    [.3, .55, .8].forEach(q => duong(g, `M${-190 * q} ${-206 + 148 * q}Q0 ${-206 + 122 * q} ${190 * q} ${-206 + 148 * q}`, 0, 3, '#b3975a')); }
  if (k === 'mu') { duong(g, 'M-124 -20C-124 -60 -112 -78 -100 -84L100 -84C112 -78 124 -60 124 -20L108 -70L-108 -70Z', '#2a2320', 5); duong(g, 'M-122 -74Q-128 -160 0 -166Q128 -160 122 -74Z', '#26365a', 7); duong(g, 'M-116 -78Q20 -104 150 -62Q90 -50 -116 -62Z', '#17203a', 6); elip(g, 8, -124, 17, 17, '#ffcf33', 5); }
  if (c.muyta) { duong(g, 'M-66 -116L-54 -170Q0 -184 54 -170L66 -116Q0 -134 -66 -116Z', '#fff', 6); g.fillStyle = '#d3222f'; g.fillRect(-6, -164, 12, 34); g.fillRect(-17, -153, 34, 12); }
  if (c.voan) { duong(g, 'M-72 -120Q0 -158 72 -120L58 -150L34 -138L0 -168L-34 -138L-58 -150Z', '#eef3f8', 5); [-34, 0, 34].forEach(x => elip(g, x, -138, 5, 5, '#8fd0f5', 2)); }
  if (c.tramVang) { co(g, -2, -164, 16, -172, 34, -169, 4.5, '#e9c25a'); elip(g, 38, -168, 7, 7, '#4fc0a0', 3); elip(g, 28, -158, 4.5, 6.5, '#e9c25a', 2.8); }
  if (k === 'bui' && c.the) { duong(g, 'M34 -168L58 -156L50 -140L28 -150Z', '#c9a24a', 4); } // kẹp tóc thư ký
  if (c.mu) { const mm = c.muMau || '#2e4a7a';
    if (c.mu === 'bao_hiem' || c.mu === 'bao_ho') { duong(g, 'M-126 -34C-128 -122 -62 -162 6 -160C74 -162 134 -118 128 -34Q6 -58 -126 -34Z', grad(g, -120, -160, 120, -34, mm, .2, .28), 7);
      duong(g, 'M-138 -40Q6 -66 142 -40L142 -22Q6 -46 -138 -22Z', pha(mm, '#000000', .25), 6);
      if (c.mu === 'bao_ho') duong(g, 'M-16 -158Q6 -176 28 -158L24 -120L-12 -120Z', pha(mm, '#ffffff', .18), 5);
      else { duong(g, 'M-70 -128Q6 -148 82 -128', 0, 9, 'rgba(255,255,255,.55)'); duong(g, 'M-104 -30L-88 44M116 -30L100 44', 0, 6, '#2a2a32'); elip(g, 6, -96, 15, 15, '#fff', 4); }
      co(g, -72, -118, -34, -144, 22, -142, 7, 'rgba(255,255,255,.5)'); }
    if (c.mu === 'dau_bep') { elip(g, -58, -140, 44, 40, '#ffffff', 7); elip(g, 6, -164, 52, 46, '#ffffff', 7); elip(g, 68, -138, 42, 38, '#ffffff', 7);
      duong(g, 'M-108 -104Q6 -128 118 -104L112 -66Q6 -88 -102 -66Z', '#f4f1ea', 6); duong(g, 'M-104 -88Q6 -110 114 -88', 0, 4, '#d8d2c6'); }
    if (c.mu === 'luoi' || c.mu === 'canh_sat') { duong(g, 'M-122 -36C-118 -116 -56 -150 8 -148C72 -150 126 -112 120 -36Q4 -60 -122 -36Z', grad(g, -116, -148, 116, -36, mm, .18, .28), 7);
      duong(g, 'M-30 -52Q84 -74 168 -38Q96 -18 -22 -30Z', pha(mm, '#000000', .3), 6); elip(g, 6, -148, 9, 7, pha(mm, '#000000', .2), 4);
      if (c.mu === 'canh_sat') { g.save(); g.translate(6, -104); duong(g, 'M0 -20L6 -7L20 -7L9 2L13 16L0 8L-13 16L-9 2L-20 -7L-6 -7Z', '#ffcf33', 4); g.restore(); duong(g, 'M-118 -52Q4 -76 118 -52L118 -36Q4 -58 -118 -36Z', '#ffcf33', 4); }
      co(g, -66, -112, -28, -136, 26, -134, 7, 'rgba(255,255,255,.4)'); }
    if (c.mu === 'cuu_hoa') { duong(g, 'M-118 -44C-112 -124 -50 -158 8 -156C66 -158 122 -120 116 -44Q4 -66 -118 -44Z', grad(g, -112, -156, 112, -44, mm, .2, .28), 7);
      duong(g, 'M-168 -34Q4 -72 176 -34Q150 -6 96 -14L-96 -14Q-150 -6 -168 -34Z', pha(mm, '#000000', .22), 6);
      duong(g, 'M-24 -128L6 -142L36 -128L32 -84Q6 -70 -20 -84Z', '#ffcf33', 5); elip(g, 6, -106, 9, 11, '#d3222f', 3.5); }
    if (c.mu === 'khan') { duong(g, 'M-126 -18C-138 -108 -70 -152 4 -150C78 -152 138 -104 124 -14C104 -52 66 -84 2 -88C-62 -84 -104 -52 -126 -18Z', grad(g, -120, -150, 120, -14, mm, .18, .26), 6);
      [-60, -20, 24, 64].forEach(x => co(g, x, -84, x + 6, -112, x + 16, -132, 4, 'rgba(255,255,255,.5)'));
      duong(g, 'M104 -34L146 -6L118 34L92 2Z', mm, 6); elip(g, 108, -26, 13, 11, pha(mm, '#000000', .18), 4); }
    if (c.mu === 'tai_nghe') { duong(g, 'M-118 6C-132 -104 -60 -158 6 -156C72 -158 136 -100 122 8', 0, 17); duong(g, 'M-118 6C-132 -104 -60 -158 6 -156C72 -158 136 -100 122 8', 0, 10, mm);
      [-118, 122].forEach(x => { duong(g, `M${x - 24} -34h48v76h-48z`, grad(g, x - 24, -34, x + 24, 42, mm, .2, .3), 6); elip(g, x, 4, 11, 18, '#e0607a', 4); });
      duong(g, 'M122 40C118 76 88 96 52 100', 0, 7, mm); elip(g, 44, 100, 13, 10, '#17171c', 4); }
  }
};
mat = function (g, e, m, c, t) {
  if (e === 'lanh' && !c.kinhden) { // lạnh lùng: mí sụp, mày thẳng sắc
    g.save(); g.translate(6, 6);
    for (const p of [{ x: -44, y: -16 }, { x: 44, y: -16 }]) { g.save(); g.beginPath(); g.rect(p.x - 40, p.y - 7, 80, 42); g.clip(); matDep(g, p.x, p.y + 1, 26, 20, 3, 3, c.nu, c.mat); g.restore(); co(g, p.x - 30, p.y - 4, p.x, p.y - 13, p.x + 30, p.y - 4, 10); }
    co(g, -78, -54, -48, -58, -16, -44, 13); co(g, 78, -54, 48, -58, 16, -44, 13);
    co(g, 2, 0, 13, 22, 1, 28, 5.5, 'rgba(90,55,40,.8)'); if (m < .12) co(g, -17, 63, 1, 59, 24, 63, 8);
    g.restore(); if (m >= .12) _mieng(g, m);
  } else if (e === 'khoc' || e === 'yeu') {
    g.save(); g.translate(6, 6); const y = e === 'yeu';
    for (const x of [-44, 44]) { matDep(g, x, -18, 27, 30, 2, 3, 1, c.mat);
      if (!y) { const tg = g.createLinearGradient(0, 8, 0, 102); tg.addColorStop(0, 'rgba(150,205,245,.92)'); tg.addColorStop(1, 'rgba(110,180,235,.75)');
        duong(g, `M${x - 13} 10C${x - 17} 46 ${x - 13} 82 ${x - 11} 100Q${x} 108 ${x + 9} 100C${x + 11} 78 ${x + 13} 42 ${x + 11} 10Q${x} 18 ${x - 13} 10Z`, tg, 3.5);
        co(g, x - 6, 22, x - 8, 56, x - 6, 92, 4.5, 'rgba(255,255,255,.75)'); elip(g, x + 16, 16, 4, 7, 'rgba(150,205,245,.9)'); } }
    if (y) { co(g, -74, -60, -46, -74, -18, -62, 8); co(g, 18, -62, 46, -74, 72, -60, 8); }
    else { co(g, -76, -44, -47, -70, -18, -72, 10); co(g, 18, -72, 47, -70, 74, -44, 10); }
    co(g, 2, 2, 13, 22, 1, 28, 5.5, 'rgba(90,55,40,.8)');
    if (m < .12) y ? co(g, -15, 54, 1, 72, 22, 54, 7.5) : co(g, -18, 68, 1, 50, 26, 68, 8.5);
    g.globalAlpha = .42; elip(g, -68, 28, 19, 11, '#f08a7c'); elip(g, 68, 28, 19, 11, '#f08a7c'); g.globalAlpha = 1;
    g.restore(); if (m >= .12) _mieng(g, m);
  } else _mat(g, e, m, c, t);
  if (c.son && m < .12 && ['lanh', 'n', 'vua', 'thuong', 'gian'].includes(e)) { const v = e === 'vua' ? 5 : 0;
    duong(g, `M${-12} ${66 - v}C${-6} ${57 - v} ${0} ${60 - v} ${6} ${64 - v}C${12} ${60 - v} ${18} ${57 - v} ${24} ${65 - v * 2}C${18} ${76 - v} ${-6} ${76 - v} ${-12} ${66 - v}Z`, grad(g, -12, 56, 24, 76, c.son, .18, .22), 3);
    co(g, -4, 70 - v, 6, 73 - v, 16, 69 - v, 3.5, 'rgba(255,255,255,.4)'); }
  if (c.khau) { duong(g, 'M-102 22Q6 4 114 20L94 84Q6 126 -74 92Z', grad(g, -102, 4, 114, 126, '#2a2a32', .12, .3), 7); co(g, -58, 44, 6, 32, 84, 42, 5, '#4a4a55'); }
  if (c.notRuoi) { elip(g, -52, 42, 7, 7, '#2a1c14', 3); co(g, -52, 48, -54, 56, -58, 62, 3.5, '#2a1c14'); } // nốt ruồi bà mối
  if (c.ria) duong(g, 'M-36 48C-16 34 -4 38 6 44C16 38 30 34 48 48C32 54 18 52 6 50C-8 54 -22 54 -36 48Z', c.ria, 4);
  if (c.seo) { co(g, 68, -60, 60, -28, 78, 28, 8, '#c2604f'); co(g, 58, -10, 68, -14, 80, -16, 4.5, '#c2604f'); }
};
function _mieng(g, m) { g.save(); g.translate(6, 6); const b = 5 + 26 * m, a = 23 + 6 * (1 - m); g.beginPath(); g.ellipse(0, 62, a, b, 0, 0, TAU); g.fillStyle = '#5d1420'; g.fill(); g.save(); g.clip(); elip(g, 1, 62 + b * .95, a * .72, b * .58, '#e0616b'); g.fillStyle = '#fff'; g.fillRect(-a, 62 - b, a * 2, Math.min(8, b * .42)); g.restore(); g.beginPath(); g.ellipse(0, 62, a, b, 0, 0, TAU); g.lineWidth = 5.5; g.strokeStyle = DEN; g.stroke(); g.restore(); }
function aoThem(g, c, bung) { // chạy khi đã cắt theo thân
  const V = c.vien || '#fff', cx = 6;
  if (c.do === 'vestmo') { duong(g, 'M-28 -224L6 -108L42 -224Z', grad(g, -28, -224, 42, -108, c.so, .12, .25), 5); duong(g, 'M-12 -224L6 -178L26 -224Z', c.da, 4);
    duong(g, 'M-28 -224L6 -108L-8 -100L-36 -196Z', pha(c.ao, '#cbbfa8', .3), 4); duong(g, 'M42 -224L6 -108L20 -100L50 -196Z', pha(c.ao, '#cbbfa8', .3), 4);
    duong(g, 'M6 -110L6 -72', 0, 4.5); elip(g, 17, -96, 4, 4, '#c9a24a', 2.5); duong(g, 'M-52 -92L52 -92', 0, 5, 'rgba(0,0,0,.18)'); }
  if (c.do === 'vestno') { duong(g, 'M-24 -224L6 -120L36 -224Z', '#fff', 5); duong(g, 'M6 -196L-16 -208L-16 -184ZM6 -196L28 -208L28 -184Z', '#17171c', 4); duong(g, 'M6 -120L6 -70', 0, 5); [-108, -92].forEach(y => elip(g, 16, y, 4, 4, '#e9c25a')); }
  if (c.do === 'tapde') { duong(g, 'M-16 -222L6 -198L28 -222', 0, 5); duong(g, 'M-34 -178L46 -178L56 -60L-46 -60Z', c.td, 6); duong(g, 'M-34 -178L-26 -222M46 -178L36 -222', 0, 7); duong(g, 'M-14 -132h40v30h-40z', 0, 4); }
  if (c.do === 'hoodie') { duong(g, 'M-50 -222Q6 -176 58 -222L50 -204Q6 -158 -42 -204Z', c.ao, 5); duong(g, 'M-6 -186L-8 -150', 0, 5, '#fff'); duong(g, 'M20 -186L22 -150', 0, 5, '#fff'); duong(g, 'M-30 -118L40 -118L52 -84L-42 -84Z', 0, 5); if (c.balo) { duong(g, 'M-46 -224L-52 -110', 0, 17); duong(g, 'M-46 -224L-52 -110', 0, 9, c.balo); duong(g, 'M54 -224L58 -110', 0, 17); duong(g, 'M54 -224L58 -110', 0, 9, c.balo); } }
  if (c.do === 'tau') { duong(g, 'M6 -222L6 -70', 0, 5); [-190, -160, -130, -100].forEach(y => duong(g, `M-10 ${y}h32`, 0, 6, '#e8b42e')); g.globalAlpha = .35; [[-34, -150], [44, -120], [-30, -100]].forEach(([x, y]) => { elip(g, x, y, 15, 15, '#e8b42e'); elip(g, x, y, 8, 8, c.ao); }); g.globalAlpha = 1; }
  if (c.do === 'blouse') { duong(g, 'M-20 -222L6 -150L32 -222Z', '#8fc4d8', 5); duong(g, 'M6 -150L6 -70', 0, 5); duong(g, 'M24 -130h28v26h-28z', 0, 4); duong(g, 'M-22 -214C-30 -150 -6 -140 -4 -124', 0, 6, '#33414f'); elip(g, -4, -118, 9, 9, '#aeb8c2', 4); }
  if (c.do === 'dam') {
    if (c.tay0) { duong(g, 'M-72 -232L-72 -176Q-32 -198 6 -170Q44 -198 78 -176L78 -232Z', grad(g, -72, -232, 78, -170, c.da, .16, .2), 6);
      co(g, -70, -178, -32, -198, 6, -172, 5, pha(c.ao, '#ffffff', .35)); co(g, 78, -178, 44, -198, 6, -172, 5, pha(c.ao, '#ffffff', .35));
      [-40, -16, 28, 52].forEach(x => elip(g, x, -186 + Math.abs(x - 6) * .18, 3.2, 3.2, 'rgba(255,240,200,.9)')); }
    else { duong(g, 'M-26 -226Q6 -176 38 -226Z', grad(g, -26, -226, 38, -176, c.da, .16, .2), 5); co(g, -24, -222, 6, -182, 36, -222, 4.5, pha(c.ao, '#ffffff', .3)); }
    co(g, -34, -168, -30, -132, -26, -108, 4, 'rgba(0,0,0,.2)'); co(g, 46, -168, 42, -132, 38, -108, 4, 'rgba(0,0,0,.2)'); co(g, -6, -164, -4, -130, -2, -108, 3.5, 'rgba(255,255,255,.28)');
    duong(g, 'M-64 -112Q6 -98 74 -112L74 -96Q6 -84 -64 -96Z', pha(c.ao, '#000000', .18)); co(g, -60, -104, 6, -92, 70, -104, 4, 'rgba(255,255,255,.3)');
    if (c.no) { duong(g, 'M6 -164L-12 -175L-12 -153ZM6 -164L24 -175L24 -153Z', grad(g, -12, -175, 24, -153, c.no, .1, .18), 4); elip(g, 6, -164, 5, 5, '#fff', 3); } }
  if (c.do === 'long') { duong(g, 'M-26 -226L6 -158L38 -226Z', grad(g, -26, -226, 38, -158, c.da, .14, .2), 5);
    duong(g, 'M-26 -226L6 -158L38 -226', 0, 15, '#8a6a1f'); duong(g, 'M-26 -226L6 -158L38 -226', 0, 9, '#e9c25a');
    duong(g, 'M6 -156L6 -98', 0, 4); [-140, -122].forEach(y => elip(g, 15, y, 3.6, 3.6, '#e9c25a', 2.5));
    elip(g, -36, -168, 8, 10, '#4fc0a0', 4); elip(g, -38.5, -171.5, 2.8, 3.6, 'rgba(255,255,255,.75)');
    g.globalAlpha = .15; [[-38, -128], [44, -116], [-30, -96]].forEach(([x, y]) => { elip(g, x, y, 13, 13, '#e9c25a'); elip(g, x, y, 7, 7, c.ao); }); g.globalAlpha = 1;
    duong(g, 'M-66 -98Q6 -86 74 -98', 0, 10, '#8a6a1f'); duong(g, 'M-66 -98Q6 -86 74 -98', 0, 5, '#e9c25a'); }
  if (c.do === 'linh') { duong(g, 'M-20 -222L6 -186L32 -222', 0, 6); duong(g, 'M6 -186L6 -70', 0, 5); [[-32, -164], [42, -164]].forEach(([x, y]) => duong(g, `M${x - 15} ${y}h30v26h-30z`, 0, 5)); ['#d3222f', '#ffcf33', '#5fa8d8'].forEach((m, i) => { g.fillStyle = m; g.fillRect(29 + i * 9, -182, 8, 10); }); duong(g, 'M-80 -100h170v18h-170z', '#17130f'); duong(g, 'M-6 -102h26v22h-26z', '#e8b42e', 4); }
  if (c.do === 'dai') { duong(g, 'M6 -222L6 -70', 0, 5, '#4a4a55'); duong(g, 'M-60 -212L58 -100', 0, 13, '#4a3a30'); duong(g, 'M-80 -100h170v16h-170z', '#4a3a30', 4); }
  if (c.do === 'somivay') { duong(g, 'M-20 -226L6 -182L32 -226Z', c.da, 5);
    duong(g, 'M-24 -228L6 -196L-6 -182L-34 -214Z', pha(c.ao, '#cbbfa8', .35), 4); duong(g, 'M36 -228L6 -196L18 -182L46 -214Z', pha(c.ao, '#cbbfa8', .35), 4);
    duong(g, 'M6 -180L6 -96', 0, 4); [-166, -146, -126].forEach(y => elip(g, 6, y, 3.4, 3.4, '#8a7a63', 2));
    co(g, -36, -160, -32, -128, -28, -102, 3.5, 'rgba(0,0,0,.14)'); co(g, 48, -160, 44, -128, 40, -102, 3.5, 'rgba(0,0,0,.14)');
    duong(g, 'M-58 -100L66 -100L66 -86L-58 -86Z', '#23232e'); duong(g, 'M-2 -100h18v14h-18z', 0, 3.5, '#c9a24a');
    if (c.the) { duong(g, 'M-16 -218L6 -160L28 -218', 0, 6, '#7a1622'); duong(g, 'M-6 -162h26v36h-26z', '#fdfbf6', 4); elip(g, 7, -150, 6, 6, '#8fa3b8', 2.5); duong(g, 'M-1 -138h16M-1 -132h11', 0, 3, '#5d6878'); } }
  if (c.do === 'bao') { duong(g, 'M-30 -230L10 -120L44 -230Z', '#fffdf6', 5); duong(g, 'M-36 -226L18 -104', 0, 20); duong(g, 'M-36 -226L18 -104', 0, 12, V); duong(g, 'M48 -226L4 -122', 0, 20); duong(g, 'M48 -226L4 -122', 0, 12, V); duong(g, 'M-90 -112h190v30h-190z', V, 5); elip(g, 6, -97, 10, 10, '#4fc0a0', 4); if (c.theu) [-46, 56].forEach(x => { elip(g, x, -150, 15, 15, c.theu, 3); elip(g, x, -150, 8, 8, c.ao, 2); }); }
  if (c.do === 'giap') { for (let y = -196; y < -80; y += 22) for (let x = -72 + ((y / 22) % 2 ? 11 : 0); x < 84; x += 22) duong(g, `M${x} ${y}h20v12q-10 12 -20 0z`, '#a5b0bd', 3); elip(g, 6, -158, 24, 24, '#e8b42e', 6); elip(g, 6, -158, 11, 11, '#a8201e', 4); duong(g, 'M-90 -104h190v22h-190z', '#6b2a1f', 5); }
  if (c.the && c.do !== 'somivay') { duong(g, 'M-14 -216L6 -158L26 -216', 0, 6, '#2e4a7a'); duong(g, 'M-7 -160h26v36h-26z', '#fdfbf6', 4); elip(g, 6, -148, 6, 6, '#8fa3b8', 2.5); duong(g, 'M-2 -136h16M-2 -130h11', 0, 3, '#5d6878'); }
  if (c.phanQuang) { [-168, -118].forEach(y => { duong(g, `M-80 ${y}h172v17h-172z`, c.phanQuang); duong(g, `M-80 ${y + 6}h172v5h-172z`, '#c8ccd4'); }); duong(g, 'M-34 -224h15v150h-15zM31 -224h15v150h-15z', c.phanQuang); }
  if (c.khanCo) { duong(g, 'M-24 -228L6 -186L36 -228L24 -238L6 -216L-12 -238Z', grad(g, -24, -238, 36, -186, c.khanCo, .15, .25), 4); duong(g, 'M-2 -192L14 -192L18 -148L6 -136L-6 -148Z', c.khanCo, 4); elip(g, 6, -194, 7, 6, pha(c.khanCo, '#000000', .2), 3); }
  if (c.huyHieu) { g.save(); g.translate(-34, -176); duong(g, 'M0 -16L4 -5L16 -5L6 3L10 15L0 7L-10 15L-6 3L-16 -5L-4 -5Z', '#ffcf33', 3.5); g.restore(); duong(g, 'M24 -196h30v10h-30z', '#ffcf33', 3); }
  if (c.thuocDay) { duong(g, 'M-30 -226L6 -132L42 -226', 0, 13, '#f2c14e'); duong(g, 'M-30 -226L6 -132L42 -226', 0, 13, 'rgba(0,0,0,0)'); for (let i = 0; i < 7; i++) { const tx = -24 + i * 10, ty = -208 + i * 12; duong(g, `M${tx} ${ty}l8 3`, 0, 2.5, '#7a5a10'); } }
  if (c.keAo) [-196, -164, -132, -100].forEach(y => duong(g, `M-80 ${y}h172v9h-172z`, c.keAo));
  if (c.vetDau) { g.globalAlpha = .45; elip(g, -30, -150, 17, 10, '#2a2a2a', 0, .4); elip(g, 36, -112, 12, 8, '#2a2a2a', 0, -.3); g.globalAlpha = 1; }
  if (c.hoaCai) { elip(g, -38, -176, 9, 9, '#e0607a', 3.5); elip(g, -38, -176, 4, 4, '#fff'); duong(g, 'M-38 -168L-34 -152', 0, 4, '#5fa75a'); }
  if (c.ngoc) { for (let i = 0; i < 9; i++) { const nx = -30 + i * 9, ny = -206 + Math.sin(i / 8 * Math.PI) * 25; elip(g, nx, ny, 6, 6, grad(g, nx - 6, ny - 6, nx + 6, ny + 6, '#fdf6ec', .1, .22), 2.8); elip(g, nx - 2, ny - 2, 1.8, 1.8, '#fff'); }
    elip(g, 6, -176, 7, 9, '#bfe0f5', 3.5); elip(g, 3.5, -180, 2.2, 3, '#fff'); }
  if (c.caSa) { duong(g, 'M-58 -220L44 -92L66 -112L-30 -232Z', c.caSa, 6); duong(g, 'M-44 -214L48 -104', 0, 5, '#e8b42e'); } // dải cà sa chéo hòa thượng
  if (c.chuoiHat) { for (let i = 0; i < 11; i++) { const a = Math.PI * (0.12 + 0.76 * i / 10), nx = 6 + Math.cos(a) * 38, ny = -196 + Math.sin(a) * 52; elip(g, nx, ny, 7, 7, '#6b4226', 3); elip(g, nx - 2, ny - 2, 2, 2, 'rgba(255,255,255,.6)'); } }
  if (c.batQuai) { elip(g, 6, -150, 27, 27, '#f3f0e4', 5); duong(g, 'M6 -177A27 27 0 0 1 6 -123A13.5 13.5 0 0 1 6 -150A13.5 13.5 0 0 0 6 -177Z', '#2b2b33', 3); elip(g, 6, -163, 4.5, 4.5, '#f3f0e4'); elip(g, 6, -137, 4.5, 4.5, '#2b2b33'); }
  if (c.theBai) { duong(g, 'M-46 -196h44v52h-44z', '#f3f0e4', 5); duong(g, 'M-34 -188h16M-34 -176h16M-34 -164h16M-34 -152h10', 0, 5, '#a8201e'); } // thẻ bài ngực nha dịch
}
// đồ cầm tay theo vai đời thường: vẽ tại bàn tay (0,0), đồ nằm phía trên tay
function veDoCam(g, loai) {
  const hop = (x, y, w, h, f, r = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); g.lineWidth = 5.5; g.strokeStyle = DEN; g.stroke(); };
  if (loai === 'may_tinh') { g.save(); g.rotate(-.12); hop(-34, -86, 68, 92, '#3a3f52'); hop(-26, -78, 52, 24, '#bfe8d8', 4); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) hop(-25 + j * 14, -46 + i * 16, 10, 11, j === 3 ? '#e0607a' : '#e8eef7', 3); g.restore(); }
  if (loai === 'ho_so') { g.save(); g.rotate(.14); hop(-42, -84, 84, 104, '#f2c14e'); hop(-42, -84, 84, 20, '#e07b39'); duong(g, 'M-28 -44h56M-28 -28h42M-28 -12h50', 0, 4.5, '#7a5a10'); elip(g, 24, -54, 9, 9, '#fff', 3.5); g.restore(); }
  if (loai === 'khay_banh' || loai === 'khay_cafe') { duong(g, 'M-72 -34L72 -34L58 -14L-58 -14Z', '#c8ccd4', 6); duong(g, 'M-58 -14L58 -14L46 0L-46 0Z', '#9aa2ae', 5);
    if (loai === 'khay_banh') { [-42, 0, 42].forEach((x, i) => { duong(g, `M${x - 20} -36L${x + 20} -36L${x + 14} -62L${x - 14} -62Z`, ['#f6c9d4', '#fff3e0', '#bfe0d2'][i], 5); elip(g, x, -66, 17, 10, ['#e0607a', '#e8a33a', '#5fa75a'][i], 4); elip(g, x, -76, 5, 5, '#d3222f', 3); }); }
    else { duong(g, 'M-24 -36L26 -36L20 -78L-18 -78Z', '#ffffff', 6); duong(g, 'M-20 -62h42', 0, 7, '#6b4a2f'); duong(g, 'M26 -66C48 -66 48 -44 24 -44', 0, 6); co(g, -6, -86, -14, -102, -4, -116, 4.5, 'rgba(120,120,130,.7)'); co(g, 12, -86, 4, -102, 14, -116, 4.5, 'rgba(120,120,130,.7)'); } }
  if (loai === 'hop_hang') { g.save(); g.rotate(-.06); hop(-52, -78, 104, 84, '#d8a86a'); duong(g, 'M-52 -50h104M0 -78v84', 0, 5, '#a87a3f'); hop(-30, -40, 42, 26, '#fdfbf6', 3); duong(g, 'M-24 -30h30M-24 -21h20', 0, 3.5, '#5d6878'); g.restore(); }
  if (loai === 'hop_thuoc') { hop(-40, -72, 80, 76, '#ffffff'); g.fillStyle = '#1d9e75'; g.fillRect(-8, -60, 16, 44); g.fillRect(-22, -46, 44, 16); duong(g, 'M-40 -72h80', 0, 6, '#1d9e75'); }
  if (loai === 'sach') { g.save(); g.rotate(.1); hop(-38, -88, 76, 100, '#2e6b8c'); hop(-30, -80, 60, 84, '#fdfbf6', 3); duong(g, 'M-20 -62h40M-20 -46h40M-20 -30h28', 0, 4, '#5d6878'); elip(g, 0, -70, 8, 8, '#f2c14e', 3); g.restore(); }
  if (loai === 'vo_lang') { g.beginPath(); g.arc(0, -52, 52, 0, TAU); g.lineWidth = 15; g.strokeStyle = DEN; g.stroke(); g.beginPath(); g.arc(0, -52, 52, 0, TAU); g.lineWidth = 8; g.strokeStyle = '#3a3a42'; g.stroke(); duong(g, 'M-48 -52h96M0 -52v50', 0, 9, '#3a3a42'); elip(g, 0, -52, 13, 13, '#c8ccd4', 4); }
  if (loai === 'co_le') { g.save(); g.rotate(.7); duong(g, 'M-11 16L-9 -58L-26 -78C-14 -98 16 -98 26 -76L10 -58L12 16Z', '#aeb8c2', 6); elip(g, 0, -80, 11, 11, '#eef3f8', 4); g.restore(); }
  if (loai === 'bua') { g.save(); g.rotate(.55); duong(g, 'M-8 18L-6 -52L8 -52L10 18Z', '#a87a3f', 5); hop(-42, -84, 84, 36, '#5d6878'); g.restore(); }
  if (loai === 'va') { g.save(); g.rotate(.35); duong(g, 'M-5 14L-3 -62L7 -62L9 14Z', '#8a6a45', 5); elip(g, 2, -84, 34, 26, '#c8ccd4', 6); elip(g, 2, -84, 22, 15, '#eef3f8', 4); co(g, -12, -92, 2, -86, 16, -92, 4, 'rgba(255,255,255,.8)'); g.restore(); }
  if (loai === 'gio' || loai === 'gio_lua') { duong(g, 'M-52 -56C-40 -96 40 -96 52 -56', 0, 7, '#a87a3f'); duong(g, 'M-58 -56L58 -56L44 6L-44 6Z', '#d8a86a', 6);
    [-36, -12, 12, 36].forEach(x => duong(g, `M${x} -54L${x * .8} 4`, 0, 4, '#a87a3f')); duong(g, 'M-54 -30h108', 0, 4, '#a87a3f');
    if (loai === 'gio_lua') [-34, -12, 12, 34].forEach(x => { duong(g, `M${x} -56L${x * 1.25} -108`, 0, 5, '#c9a24a'); elip(g, x * 1.25, -112, 8, 16, '#f2c14e', 4, x * .008); });
    else { elip(g, -28, -66, 17, 15, '#e0607a', 5); elip(g, 4, -72, 18, 16, '#f2c14e', 5); elip(g, 34, -64, 16, 14, '#5fa75a', 5); } }
  if (loai === 'choi') { g.save(); g.rotate(.32); duong(g, 'M-6 30L-4 -118L8 -118L10 30Z', '#a87a3f', 5); duong(g, 'M-26 30L26 30L40 96L-40 96Z', '#e8c877', 6); [-24, -8, 8, 24].forEach(x => duong(g, `M${x} 34L${x * 1.4} 92`, 0, 4, '#b98a3a')); g.restore(); }
  if (loai === 'ca') { g.save(); g.rotate(-.5); duong(g, 'M-58 -30C-24 -62 34 -62 58 -30C34 2 -24 2 -58 -30Z', '#7ab8d8', 6); duong(g, 'M58 -30L92 -56L88 -30L92 -4Z', '#5d9ec4', 6); elip(g, -36, -36, 6, 6, DEN); co(g, -18, -52, -8, -30, -18, -8, 4.5, '#3f7a9e'); g.restore(); }
  if (loai === 'keo') { g.save(); g.rotate(.5); duong(g, 'M0 0L-38 -78L-18 -86L6 -22Z', '#c8ccd4', 5); duong(g, 'M4 0L34 -84L52 -74L14 -18Z', '#aeb8c2', 5); elip(g, -14, 16, 15, 19, 0, 7, -.4); elip(g, 22, 14, 15, 19, 0, 7, .4); elip(g, 4, -16, 5, 5, '#e0607a', 3); g.restore(); }
  if (loai === 'the_tien') { g.save(); g.rotate(-.16); hop(-52, -70, 104, 64, '#2e6b8c'); duong(g, 'M-52 -52h104', 0, 10, '#f2c14e'); hop(-40, -40, 30, 20, '#f2c14e', 3); duong(g, 'M-40 -14h52', 0, 4, '#fff'); g.restore(); }
  if (loai === 'cap') { duong(g, 'M-28 -64C-28 -92 28 -92 28 -64', 0, 9, '#4a3226'); hop(-58, -64, 116, 78, '#6b4a2f'); duong(g, 'M-58 -34h116', 0, 5, '#4a3226'); hop(-14, -44, 28, 20, '#f2c14e', 3); }
  if (loai === 'duong') { g.save(); g.rotate(.45); duong(g, 'M-9 22L-7 -88L9 -88L11 22Z', '#2a2a32', 5); duong(g, 'M-9 -88h18', 0, 8, '#f2c14e'); g.restore(); }
  if (loai === 'binh_cuu_hoa') { hop(-30, -66, 60, 82, '#d3222f', 14); duong(g, 'M-8 -66L-8 -84L22 -84', 0, 8, '#2a2a32'); duong(g, 'M22 -84L44 -70', 0, 9, '#2a2a32'); hop(-20, -44, 40, 34, '#fdfbf6', 3); g.fillStyle = '#d3222f'; g.fillRect(-4, -38, 8, 22); g.fillRect(-11, -31, 22, 8); }
  if (loai === 'micro') { g.save(); g.rotate(.3); duong(g, 'M-8 22L-6 -34L10 -34L12 22Z', '#2a2a32', 5); elip(g, 2, -62, 27, 34, '#3a3f52', 6); [-80, -66, -52].forEach(y => co(g, -18, y, 2, y + 7, 22, y, 3.5, '#8fa3b8')); duong(g, 'M-16 -36h40v14h-40z', '#e0607a', 4); g.restore(); }
  if (loai === 'ly_ruou') { duong(g, 'M-30 -96C-30 -58 -12 -44 2 -44C16 -44 34 -58 34 -96Z', 'rgba(190,220,240,.45)', 6); duong(g, 'M-27 -78C-10 -70 14 -70 31 -78C28 -58 16 -48 2 -48C-12 -48 -24 -58 -27 -78Z', '#7a1622', 3); co(g, -18, -90, -16, -66, -8, -52, 4, 'rgba(255,255,255,.8)'); duong(g, 'M2 -44L2 -8', 0, 6); duong(g, 'M-24 -6Q2 -14 28 -6', 0, 6); }
  if (loai === 'hop_qua') { hop(-46, -62, 92, 68, '#c65b6b'); hop(-52, -78, 104, 22, '#a81224'); duong(g, 'M0 -78v84M-52 -67h104', 0, 8, '#f2c14e'); duong(g, 'M0 -78C-34 -108 -52 -84 -30 -76C-14 -70 -2 -76 0 -78C2 -76 14 -70 30 -76C52 -84 34 -108 0 -78Z', '#f2c14e', 5); }
  if (loai === 'dien_thoai') { g.save(); g.rotate(-.14); hop(-27, -92, 54, 100, '#17171c', 10); hop(-20, -82, 40, 72, '#bfe8f5', 5); duong(g, 'M-12 -64h24M-12 -48h18M-12 -32h24', 0, 4, '#5d9ec4'); elip(g, 0, -2, 4, 4, '#8fa3b8'); g.restore(); }
  if (loai === 'tui_xach') { duong(g, 'M-34 -66C-34 -104 34 -104 34 -66', 0, 9, '#8a6a1f'); hop(-56, -68, 112, 78, '#2b2118', 12); duong(g, 'M-56 -40h112', 0, 5, '#e9c25a'); hop(-15, -50, 30, 20, '#e9c25a', 4); co(g, -40, -58, -20, -52, 20, -52, 4, 'rgba(255,255,255,.35)'); }
  if (loai === 'hoa') { duong(g, 'M0 8L-30 -52M0 8L0 -62M0 8L30 -52M0 8L-16 -58M0 8L16 -58', 0, 6, '#5fa75a'); duong(g, 'M-26 -34L26 -34L12 10L-12 10Z', '#f9e8ec', 5); duong(g, 'M-14 -16h28', 0, 7, '#e0607a');
    [[-36,-66,'#e0607a'],[0,-82,'#d3222f'],[36,-66,'#f6c9d4'],[-18,-58,'#fff'],[18,-58,'#f2a9c4']].forEach(([x,y,f])=>{ for(let i=0;i<5;i++) elip(g,x+Math.cos(i*1.257)*11,y+Math.sin(i*1.257)*11,9,9,f,3.5); elip(g,x,y,6,6,'#ffd93b',3); }); }
  if (loai === 'quat') { g.save(); g.rotate(.35); duong(g, 'M0 12L-72 -72A96 96 0 0 1 72 -72Z', '#f2e6cf', 6); [-52,-26,0,26,52].forEach(x=>duong(g,`M0 8L${x} ${-Math.sqrt(9216-x*x)+8}`,0,4,'#c9a24a')); duong(g, 'M-62 -52A82 82 0 0 1 62 -52', 0, 7, '#a81224'); elip(g, 0, -62, 15, 15, '#e0607a', 4); elip(g, 0, 10, 9, 9, '#8a6a1f', 4); g.restore(); }
  if (loai === 'chieu_chi') { g.save(); g.rotate(-.1); hop(-58, -78, 116, 88, '#f7e8b8'); hop(-58, -78, 116, 18, '#a8201e'); duong(g, 'M-40 -40h80M-40 -22h64M-40 -4h72', 0, 5, '#5a4632'); elip(g, 34, 2, 13, 13, '#c8202c', 4); elip(g, -58, -34, 9, 44, '#e8b42e', 5); elip(g, 58, -34, 9, 44, '#e8b42e', 5); g.restore(); }
  if (loai === 'quat_tron') { g.save(); g.rotate(.18); duong(g, 'M0 14L0 -34', 0, 8, '#8a5a3a'); elip(g, 0, -84, 56, 56, '#f9e8ec', 6); elip(g, 0, -84, 44, 44, '#fdf6ec', 3.5);
    [[-20, -96], [14, -104], [22, -66], [-14, -64]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) elip(g, x + Math.cos(i * 1.257) * 8, y + Math.sin(i * 1.257) * 8, 6.5, 6.5, '#e0607a', 2.5); elip(g, x, y, 4, 4, '#ffd93b', 2); }); g.restore(); }
  if (loai === 'quat_den') { g.save(); g.rotate(.35); duong(g, 'M0 12L-72 -72A96 96 0 0 1 72 -72Z', '#23232e', 6); [-52, -26, 0, 26, 52].forEach(x => duong(g, `M0 8L${x} ${-Math.sqrt(9216 - x * x) + 8}`, 0, 4, '#9fb2d8')); duong(g, 'M-62 -52A82 82 0 0 1 62 -52', 0, 7, '#e8b42e'); elip(g, 0, 10, 9, 9, '#e8b42e', 4); g.restore(); }
  if (loai === 'ngoc_boi') { duong(g, 'M0 -6C-26 -44 -20 -84 0 -104C20 -84 26 -44 0 -6', 0, 5, '#a8201e'); elip(g, 0, -30, 17, 22, '#4fc0a0', 5); elip(g, -5, -38, 5, 8, 'rgba(255,255,255,.7)'); duong(g, 'M0 -8L-9 34M0 -8L0 40M0 -8L9 34', 0, 5, '#e8b42e'); }
  if (loai === 'khay_tra') { duong(g, 'M-74 -30L74 -30L60 -10L-60 -10Z', '#7a4a22', 6); duong(g, 'M-60 -10L60 -10L48 4L-48 4Z', '#5a3616', 5);
    elip(g, -26, -48, 26, 20, '#f4f7ff', 5); duong(g, 'M-48 -56C-64 -52 -64 -38 -48 -36', 0, 5, '#2e6b8c'); duong(g, 'M-2 -58L16 -70L20 -60L2 -50Z', '#f4f7ff', 4); elip(g, -26, -70, 9, 6, '#2e6b8c', 3.5);
    duong(g, 'M30 -30L58 -30L52 -50L36 -50Z', '#ffffff', 5); co(g, 44, -56, 38, -70, 46, -82, 4, 'rgba(120,120,130,.7)'); }
  if (loai === 'phat_tran') { g.save(); g.rotate(.28); duong(g, 'M0 26L0 -58', 0, 9, '#6b4226'); elip(g, 0, -62, 10, 10, '#e8b42e', 4);
    for (let i = -4; i <= 4; i++) { co(g, i * 3, -64, i * 12, -106, i * 10, -146 + Math.abs(i) * 7, 8, '#8d8578'); co(g, i * 3, -64, i * 12, -106, i * 10, -146 + Math.abs(i) * 7, 4.5, '#f4f1ea'); } g.restore(); }
  if (loai === 'kiem') { g.save(); g.rotate(.62); duong(g, 'M-7 30L-5 -16L9 -16L11 30Z', '#3a2a20', 5); duong(g, 'M-30 -16h64v13h-64z', '#e8b42e', 5);
    duong(g, 'M-9 -3L2 -128L13 -3Z', '#dfe6ee', 5); duong(g, 'M2 -118L2 -14', 0, 3.5, '#8fa3b8'); co(g, -14, -70, -4, -86, 4, -104, 4, 'rgba(255,255,255,.85)'); g.restore(); }
  if (loai === 'mo_go') { elip(g, 0, -34, 52, 42, '#a83a2e', 7); co(g, -42, -50, 0, -30, 44, -50, 9, '#5d1a12'); co(g, -42, -50, 0, -30, 44, -50, 4, '#2a0d08'); co(g, -44, -26, 0, -12, 44, -26, 5, 'rgba(255,255,255,.3)');
    duong(g, 'M-18 -2h36v14h-36z', '#7a2a20', 4); g.save(); g.rotate(.7); duong(g, 'M-5 6L-3 -62L7 -62L9 6Z', '#8a5a3a', 5); elip(g, 2, -70, 13, 13, '#c98a5a', 5); g.restore(); }
  if (loai === 'cuoc') { g.save(); g.rotate(.42); duong(g, 'M-6 44L-4 -96L8 -96L10 44Z', '#8a5a3a', 6);
    duong(g, 'M-6 -96C-52 -104 -78 -84 -84 -48C-58 -62 -30 -62 -6 -70Z', '#8d99a8', 6); co(g, -70, -78, -44, -88, -16, -84, 4, 'rgba(255,255,255,.7)'); g.restore(); }
  if (loai === 'liem') { g.save(); g.rotate(.3); duong(g, 'M-6 34L-4 -30L8 -30L10 34Z', '#8a5a3a', 6);
    duong(g, 'M2 -30C44 -84 96 -78 108 -34C78 -58 36 -52 8 -16Z', '#dfe6ee', 6); co(g, 30, -52, 66, -66, 96, -46, 4, '#8fa3b8'); g.restore(); }
  if (loai === 'hong_bao') { g.save(); g.rotate(-.14); hop(-44, -84, 88, 104, '#c8202c'); hop(-44, -84, 88, 22, '#a81224');
    elip(g, 0, -30, 24, 24, '#e8b42e', 5); duong(g, 'M-13 -42h26M0 -42v24M-13 -30h26', 0, 5, '#a81224'); g.restore(); }
  if (loai === 'kinh_duong_moc') { g.save(); g.rotate(.24); hop(-58, -34, 116, 34, '#6b4226'); hop(-58, -34, 116, 12, '#8a5a3a');
    duong(g, 'M-40 -12h80', 0, 5, '#e8b42e'); g.restore(); }
  if (loai === 'gay_con') { g.save(); g.rotate(.38); duong(g, 'M-11 52L-8 -108L10 -108L13 52Z', '#a8201e', 6);
    duong(g, 'M-9 -108h20v30h-20zM-10 -48h22v26h-22zM-11 12h24v26h-24z', '#17171c', 4); g.restore(); }
  if (loai === 'sach_co') { g.save(); g.rotate(.08); hop(-42, -92, 84, 108, '#2e4a6e'); hop(-34, -84, 68, 92, '#fdf6ec', 3);
    duong(g, 'M-18 -84v92M2 -84v92M22 -84v92', 0, 3.5, '#b8a888'); duong(g, 'M-28 -64h18M-8 -44h18M12 -64h18M-28 -24h18', 0, 4.5, '#3a3a42'); g.restore(); }
  if (loai === 'ty_ba') { g.save(); g.rotate(.32); elip(g, 0, -6, 52, 62, '#c98a5a', 7); elip(g, 0, -6, 40, 50, '#e0aa72', 3.5);
    duong(g, 'M-13 -52L-9 -138L15 -138L17 -52Z', '#6b4226', 6); [-128, -108, -88].forEach(y => { elip(g, -20, y, 8, 8, '#3a2a20', 3.5); elip(g, 26, y, 8, 8, '#3a2a20', 3.5); });
    [-12, 0, 12].forEach(dx => duong(g, `M${dx} -132L${dx * .7} 34`, 0, 2.8, '#f4f1ea')); elip(g, 0, -18, 13, 13, '#3a2a20', 4); g.restore(); }
  if (loai === 'em_be') { duong(g, 'M-58 -18C-58 -62 -20 -84 8 -80C44 -76 62 -44 54 -8C46 22 -44 24 -58 -18Z', '#bfe0f5', 6);
    co(g, -50, -34, 0, -14, 50, -34, 5, '#7ab8d8'); co(g, -46, -6, 0, 12, 46, -6, 5, '#7ab8d8');
    elip(g, -16, -72, 34, 32, '#fdeeda', 6); co(g, -30, -76, -22, -68, -12, -76, 4.5); co(g, 2, -76, 10, -68, 18, -76, 4.5);
    elip(g, -6, -56, 7, 5, '#e0607a', 3); elip(g, -38, -60, 8, 5, 'rgba(240,138,124,.7)'); elip(g, 24, -60, 8, 5, 'rgba(240,138,124,.7)');
    duong(g, 'M-30 -98C-18 -112 4 -112 12 -100C0 -104 -18 -102 -30 -98Z', '#3a2418', 4); }
}

// thú cưng Kịch tính: vẽ nghiêng mặt sang phải, gốc ở bàn chân như người;
// m = độ mở miệng khi nói, di = đang đi, lat = quay trái, t = giờ (vẫy đuôi/chớp mắt)
function veThu(g, c, p) {
  const s = p.s || 1, t = p.t || 0, m = p.m || 0, di = p.di || 0, w = di ? Math.sin(t * di) : 0;
  const nhay = (t % 3.1) < .11, L = c.long, B = c.bung, T = c.tai;
  g.save(); g.translate(p.x, p.y);
  if (!p.bay) { g.globalAlpha = .16; elip(g, 0, 5, 118 * s, 16 * s, '#1a0f14'); g.globalAlpha = 1; }
  g.scale(s * (p.lat ? -1 : 1), s); if (p.xoay) { g.translate(0, -150); g.rotate(p.xoay); g.translate(0, 150); }
  g.translate(0, (di ? -Math.abs(Math.cos(t * di)) * 7 : Math.sin(t * 3.2) * 2));
  const chan = (x, dai, mau, rong) => { const dx = w * 26 * (x > 0 ? 1 : -1) * (Math.abs(x) > 60 ? 1 : -1);
    duong(g, `M${x - rong} ${-dai}L${x - rong + dx} -8Q${x + dx} 2 ${x + rong + 8 + dx} -2L${x + rong} ${-dai}Z`, mau, 6); };
  const matThu = (x, y, r) => { if (nhay) co(g, x - r, y, x, y + 5, x + r, y, 6);
    else { elip(g, x, y, r, r * 1.15, '#241612', 3.5); elip(g, x + r * .35, y - r * .4, r * .32, r * .32, '#fff'); } };
  if (c.thu === 'cho') {
    co(g, -92, -128, -138, -168 + Math.sin(t * 9) * 14, -128, -196 + Math.sin(t * 9) * 18, 22, T); // đuôi vẫy
    chan(-66, 74, T, 15); chan(58, 74, T, 15);
    elip(g, 0, -108, 104, 58, grad(g, -100, -166, 100, -50, L, .14, .28), 8);
    elip(g, 8, -84, 66, 34, B); chan(-40, 80, L, 16); chan(84, 80, L, 16);
    g.save(); g.translate(96, -156 + Math.sin(t * 3.2) * 3);
    duong(g, 'M-34 -30C-58 -6 -56 44 -34 66C-14 48 -10 2 -16 -34Z', T, 7); // tai cụp
    elip(g, 0, 0, 54, 50, grad(g, -50, -50, 54, 50, L, .16, .24), 8);
    elip(g, 38, 18, 30, 22, B, 6); elip(g, 62, 8, 11, 9, '#2a1c14', 4);
    if (m > .12) { elip(g, 40, 34 + m * 8, 17, 8 + m * 12, '#5d1420', 4); elip(g, 44, 44 + m * 10, 11, 12 + m * 8, '#e0607a', 3.5); }
    else co(g, 24, 34, 42, 42, 58, 32, 5);
    matThu(14, -14, 9); co(g, -6, -34, 12, -42, 30, -36, 6); g.restore();
    duong(g, 'M52 -128Q84 -104 92 -78L70 -66Q58 -94 38 -112Z', c.vong, 6); elip(g, 78, -66, 10, 10, '#e8b42e', 4);
  } else if (c.thu === 'meo') {
    co(g, -74, -96, -132, -120, -122, -196 + Math.sin(t * 5) * 12, 17, T); // đuôi dài cong lên
    co(g, -122, -196 + Math.sin(t * 5) * 12, -116, -214 + Math.sin(t * 5) * 12, -102, -220 + Math.sin(t * 5) * 12, 15, L);
    chan(-52, 58, T, 12); chan(46, 58, T, 12);
    elip(g, 0, -84, 84, 47, grad(g, -80, -130, 84, -38, L, .14, .26), 8);
    [-44, -14, 18].forEach(x => co(g, x, -126, x + 6, -104, x, -84, 8, T)); // vằn lưng
    elip(g, 6, -62, 52, 27, B); chan(-28, 62, L, 13); chan(68, 62, L, 13);
    g.save(); g.translate(76, -122 + Math.sin(t * 3.2) * 3);
    duong(g, 'M-36 -26L-44 -72L-6 -46Z', L, 7); duong(g, 'M28 -44L48 -78L50 -30Z', L, 7);
    duong(g, 'M-34 -38L-38 -60L-18 -44Z', '#f6a9b4', 3.5); duong(g, 'M36 -48L44 -64L44 -40Z', '#f6a9b4', 3.5);
    elip(g, 0, 0, 46, 42, grad(g, -44, -42, 46, 42, L, .16, .22), 8);
    elip(g, 24, 16, 22, 16, B); duong(g, 'M34 4L48 4L41 14Z', '#e0607a', 4);
    if (m > .12) elip(g, 40, 24 + m * 6, 11, 6 + m * 10, '#5d1420', 4); else co(g, 30, 20, 40, 26, 50, 20, 4.5);
    matThu(12, -10, 8.5);
    [-1, 0, 1].forEach(i => co(g, 40, 12 + i * 7, 66, 8 + i * 11, 88, 6 + i * 14, 3, 'rgba(60,40,30,.65)')); // ria
    g.restore();
    duong(g, 'M44 -104Q72 -86 78 -62L58 -52Q50 -76 32 -90Z', c.vong, 6); elip(g, 66, -50, 9, 9, '#e8b42e', 4);
  } else if (c.thu === 'tho') {
    elip(g, -84, -66, 26, 26, '#ffffff', 6); // đuôi bông
    elip(g, -44, -16, 52, 17, L, 7); elip(g, 52, -14, 30, 14, L, 7); // chân sau to + chân trước
    elip(g, 0, -74, 82, 56, grad(g, -78, -130, 82, -20, L, .1, .2), 8);
    elip(g, 14, -54, 50, 32, B);
    g.save(); g.translate(70, -112 + Math.sin(t * 3.2) * 3);
    [-16, 18].forEach((dx, i) => { g.save(); g.translate(dx, -34); g.rotate((i ? .22 : -.14) + Math.sin(t * 4 + i) * .04);
      elip(g, 0, -58, 17, 62, L, 7); elip(g, 0, -56, 8, 46, T); g.restore(); }); // tai dài
    elip(g, 0, 0, 44, 40, grad(g, -42, -40, 44, 40, L, .12, .18), 8);
    elip(g, 28, 14, 20, 15, B); duong(g, 'M38 2L50 2L44 11Z', '#e0607a', 4);
    duong(g, 'M36 18h15v14h-15z', '#ffffff', 4); duong(g, 'M43.5 18v14', 0, 3, '#c9b8a8'); // răng cửa
    if (m > .12) elip(g, 42, 30 + m * 5, 10, 5 + m * 8, '#5d1420', 3.5);
    matThu(12, -10, 8.5); g.globalAlpha = .45; elip(g, 30, 24, 13, 8, '#f6a9b4'); g.globalAlpha = 1; g.restore();
  } else if (c.thu === 'chim') {
    [-1, 0, 1].forEach(i => duong(g, `M-58 -92L${-138 + i * 8} ${-52 + i * 26}L-52 -64Z`, T, 6)); // đuôi lông
    [-16, 20].forEach(x => { duong(g, `M${x} -44L${x + w * 12} -4`, 0, 7, '#e08a1e');
      duong(g, `M${x + w * 12 - 16} -2h34M${x + w * 12} -2l10 -12`, 0, 6, '#e08a1e'); }); // chân mảnh
    duong(g, 'M-66 -70C-78 -140 -30 -188 26 -186C76 -184 98 -132 82 -78C68 -34 8 -22 -28 -38C-52 -48 -62 -56 -66 -70Z', grad(g, -70, -188, 90, -30, L, .16, .28), 8);
    elip(g, 30, -76, 42, 52, B); // ức vàng
    duong(g, 'M-44 -150C-6 -168 34 -140 30 -92C10 -66 -34 -72 -48 -104C-54 -124 -52 -140 -44 -150Z', T, 7); // cánh
    co(g, -36, -132, -8, -118, 16, -96, 5, 'rgba(255,255,255,.5)');
    g.save(); g.translate(56, -178 + Math.sin(t * 4) * 3);
    [-18, 0, 18].forEach(dx => co(g, dx * .4, -34, dx, -62, dx * 1.5, -78, 9, T)); // mào lông
    elip(g, 0, 0, 40, 38, grad(g, -38, -38, 40, 38, L, .18, .22), 8);
    duong(g, `M34 -8L84 ${-2 + m * 6}L34 12Z`, '#e08a1e', 6); // mỏ trên
    duong(g, `M34 12L72 ${18 + m * 22}L30 24Z`, '#c4761f', 5); // mỏ dưới há theo tiếng
    matThu(10, -12, 8.5); g.globalAlpha = .5; elip(g, 22, 16, 12, 8, '#f6a9b4'); g.globalAlpha = 1; g.restore();
  } else if (c.thu === 'ngua') {
    g.translate(-30, 0);
    co(g, -128, -196, -176, -140, -158, -52 + Math.sin(t * 5) * 8, 30, T); // đuôi dài
    chan(-96, 128, T, 13); chan(88, 128, T, 13);
    elip(g, 0, -172, 138, 68, grad(g, -134, -240, 138, -106, L, .14, .28), 8);
    elip(g, 6, -140, 92, 40, B); chan(-64, 136, L, 14); chan(118, 136, L, 14);
    duong(g, 'M-52 -238L52 -238L62 -176L-62 -176Z', c.vong, 7); // yên/thảm lưng
    duong(g, 'M-52 -238L52 -238L56 -214L-56 -214Z', '#e8b42e', 5);
    duong(g, 'M96 -214C118 -262 148 -292 184 -300L196 -252C168 -238 146 -208 138 -168C122 -182 106 -198 96 -214Z', grad(g, 96, -300, 196, -168, L, .14, .26), 8); // cổ
    co(g, 104, -228, 132, -272, 172, -298, 26, T); // bờm
    g.save(); g.translate(188, -282 + Math.sin(t * 3.2) * 3); g.rotate(.5);
    duong(g, 'M-30 -34L-40 -78L-8 -52Z', L, 7); duong(g, 'M16 -48L30 -84L40 -40Z', L, 7); // tai
    duong(g, 'M-38 -44C-46 6 -30 62 2 92C26 104 52 92 54 62C54 22 42 -30 18 -52C-2 -64 -30 -60 -38 -44Z', grad(g, -44, -60, 54, 96, L, .16, .24), 8);
    elip(g, 28, 74, 27, 24, B, 6); elip(g, 16, 80, 6, 8, '#2a1c14'); elip(g, 40, 78, 6, 8, '#2a1c14');
    if (m > .12) elip(g, 28, 96 + m * 6, 15, 6 + m * 10, '#5d1420', 4); else co(g, 12, 94, 28, 100, 44, 92, 5);
    matThu(-2, -16, 9.5); co(g, -20, -38, -2, -46, 16, -40, 6); g.restore();
    duong(g, 'M150 -252Q188 -238 202 -206', 0, 7, '#6b4226'); // dây cương
  }
  g.restore();
}

// bản mở rộng của nguoi(): cùng cách gọi, thêm váy, áo choàng, đạo cụ, cỡ người, thú cưng
nguoi = function (g, ten, p) {
  const c = AI[ten];
  if (c.thu) return veThu(g, c, p);
  if (c.camDo && !p.cam) p = { ...p, cam: g2 => veDoCam(g2, c.camDo) };
  _ng(g, ten, { ...p, s: (p.s || 1) * (c.be || c.to || 1) });
};
const _ns = nguoiSau;
nguoiSau = function (g, ten, p) { // thú cưng ở tiền cảnh quay qua vai: vẽ nguyên con thấp hơn
  const c = AI[ten];
  if (c.thu) return veThu(g, c, { ...p, s: (p.s || 1) * .62 });
  _ns(g, ten, p);
};
