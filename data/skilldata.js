/* Số liệu dùng cho phần Thực hành kĩ năng.
   - Trạm Hà Đông: lượng mưa theo Bảng 4.2, SGK Lịch sử và Địa lí 8 (KNTT).
   - Các trạm còn lại: số liệu trung bình nhiều năm ở mức làm tròn, dùng để LUYỆN KĨ NĂNG đọc – phân tích biểu đồ;
     khi làm bài kiểm tra, học sinh luôn dựa vào số liệu của đề bài. Giáo viên có thể thay bằng số liệu chính thức. */
window.DLQT_SKILLDATA = {
  stations: [
    {id:'hanoi', name:'Hà Nội (Láng / Hà Đông)', lat:21.0, zone:'Miền khí hậu phía Bắc', src:'Lượng mưa: Bảng 4.2 SGK LS&ĐL 8 (trạm Hà Đông); nhiệt độ: trung bình nhiều năm, làm tròn (tham khảo)',
     t:[16.6,17.6,20.3,24.1,27.6,29.5,29.6,29.0,27.9,25.5,22.3,18.5], r:[28.2,26.5,45.0,83.1,189.4,232.5,254.6,293.5,228.8,184.8,87.4,36.9]},
    {id:'donghoi', name:'Đồng Hới (Quảng Trị)', lat:17.5, zone:'Miền khí hậu phía Bắc (Bắc Trung Bộ)', src:'Trung bình nhiều năm, làm tròn (tham khảo luyện kĩ năng)',
     t:[19.0,19.7,21.8,25.0,28.3,29.9,30.0,29.3,27.3,25.2,22.8,20.2], r:[64,45,40,51,91,86,91,147,449,647,358,161]},
    {id:'hue', name:'Huế', lat:16.4, zone:'Bắc Trung Bộ – gần ranh giới Bạch Mã', src:'Trung bình nhiều năm, làm tròn (tham khảo luyện kĩ năng)',
     t:[20.0,20.9,23.1,26.0,28.3,29.3,29.4,28.9,27.1,25.1,23.1,20.8], r:[161,62,47,51,82,90,95,104,473,796,580,297]},
    {id:'hcm', name:'TP. Hồ Chí Minh (Tân Sơn Hoà)', lat:10.8, zone:'Miền khí hậu phía Nam', src:'Trung bình nhiều năm, làm tròn (tham khảo luyện kĩ năng)',
     t:[25.8,26.7,27.9,28.9,28.3,27.5,27.1,27.1,26.8,26.7,26.4,25.7], r:[14,4,12,42,220,331,313,268,334,268,115,56]},
    {id:'sapa', name:'Sa Pa (Lào Cai)', lat:22.3, zone:'Vùng núi cao Tây Bắc', src:'Trung bình nhiều năm, làm tròn (tham khảo luyện kĩ năng)',
     t:[8.8,10.6,14.1,17.0,19.2,20.1,20.2,20.0,18.6,15.9,12.6,9.6], r:[70,90,130,240,350,460,520,500,320,210,130,70]},
    {id:'london', name:'Luân Đôn (Anh)', lat:51.5, zone:'Ôn đới hải dương', src:'Trung bình nhiều năm, làm tròn (tham khảo luyện kĩ năng)',
     t:[5.2,5.3,7.6,9.9,13.3,16.4,18.7,18.4,15.7,12.0,8.0,5.5], r:[55,41,42,44,49,45,45,50,49,69,59,55]},
    {id:'moscow', name:'Mát-xcơ-va (LB Nga)', lat:55.8, zone:'Ôn đới lục địa', src:'Trung bình nhiều năm, làm tròn (tham khảo luyện kĩ năng)',
     t:[-6.2,-5.9,-0.7,6.9,13.4,17.0,19.2,17.0,11.3,5.6,-1.2,-4.9], r:[53,44,39,37,61,77,84,78,66,70,52,51]},
    {id:'singapore', name:'Xin-ga-po', lat:1.3, zone:'Xích đạo', src:'Trung bình nhiều năm, làm tròn (tham khảo luyện kĩ năng)',
     t:[26.5,27.1,27.5,28.0,28.3,28.3,27.9,27.9,27.6,27.6,26.9,26.4], r:[222,105,184,179,172,162,159,176,170,194,256,287]},
    {id:'riyadh', name:'E Ri-át (A-rập Xê-út)', lat:24.7, zone:'Nhiệt đới khô (hoang mạc)', src:'Trung bình nhiều năm, làm tròn (tham khảo luyện kĩ năng)',
     t:[14.6,17.3,21.4,26.9,32.6,35.4,36.6,36.5,33.6,28.2,21.0,16.1], r:[15,9,23,27,6,0,0,0,0,1,11,13]}
  ],
  /* Bảng số liệu luyện nhận xét – lấy từ SGK LS&ĐL 9 (KNTT, bản cập nhật) */
  tables: [
    {id:'vung2024', title:'Một số chỉ tiêu của các vùng kinh tế – xã hội nước ta năm 2024', src:'SGK Lịch sử và Địa lí 9 (KNTT), các bài 12 – 19',
     cols:['Vùng','Diện tích (nghìn km²)','Số dân (triệu người)','Tỉ trọng GRDP trong GDP cả nước (%)'],
     rows:[['Trung du và miền núi phía Bắc',92.5,12.6,8.3],['Đồng bằng sông Hồng',23.94,24.75,30.1],['Bắc Trung Bộ',51.2,11.3,7.3],['Duyên hải Nam Trung Bộ và Tây Nguyên',99.2,15.9,12.2],['Đông Nam Bộ',28.0,21.0,31.5],['Đồng bằng sông Cửu Long',36.4,15.8,10.6]]},
    {id:'cocaudansovung', title:'Cơ cấu dân số theo nhóm tuổi của một số vùng năm 2024 (%)', src:'SGK Lịch sử và Địa lí 9 (KNTT), bài 13, 17, 19',
     cols:['Vùng','Dưới 15 tuổi','15 – 64 tuổi','Từ 65 tuổi trở lên'],
     rows:[['Đồng bằng sông Hồng',24.0,64.6,11.4],['Đông Nam Bộ',19.9,73.0,7.1],['Đồng bằng sông Cửu Long',19.8,70.2,10.0]]},
    {id:'thanhthi', title:'Tỉ lệ dân thành thị của nước ta (%)', src:'SGK Lịch sử và Địa lí 9 (KNTT), bài 2',
     cols:['Năm','Tỉ lệ dân thành thị (%)'], rows:[['1990',19.5],['2024',38.5]]}
  ]
};
