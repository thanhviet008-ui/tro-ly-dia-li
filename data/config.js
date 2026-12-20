/* Cấu hình chung – giáo viên/quản trị có thể sửa tệp này mà không cần xây dựng lại phần mềm.
   KHÔNG đặt khoá API ở đây: khoá chỉ nằm trên máy chủ trung gian (thư mục server/). */
window.DLQT_CONFIG = {
  appName: 'TRỢ LÝ HỌC TẬP ĐỊA LÍ AI',
  slogan: 'Hỏi để hiểu – Khám phá để nhớ – Vận dụng để trưởng thành',
  brand: 'ĐỊA LÝ QUANH TA',
  author: 'Ý tưởng và chuyên môn: GV Phan Thanh Việt',
  unit: 'Trường THCS Số 1 Đồng Lê – Quảng Trị',
  /* Địa chỉ máy chủ AI trung gian (để trống = chỉ dùng chế độ ngoại tuyến, trừ khi chạy trong Claude).
     Ví dụ: 'https://tro-ly-dia-li.example.workers.dev/api/chat' hoặc 'http://192.168.1.10:8787/api/chat' */
  aiEndpoint: '',
  localExamples: 'Quảng Trị (tỉnh mới từ năm 2025, gồm địa bàn Quảng Bình và Quảng Trị cũ): sông Gianh, sông Nhật Lệ, sông Thạch Hãn, Vườn quốc gia Phong Nha – Kẻ Bàng, đảo Cồn Cỏ, cửa khẩu Lao Bảo, điện gió Hướng Hoá, gió Tây khô nóng, bão lũ thu – đông.'
};
