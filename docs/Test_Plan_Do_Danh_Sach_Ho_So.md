# KẾ HOẠCH KIỂM THỬ PHẦN MỀM (TEST PLAN)
## Hệ thống Dò Danh Sách Hồ Sơ – Xem Live & Gán Người Quản Lý

**Phiên bản:** 1.0  
**Ngày lập:** 03/12/2026  
**Tài liệu tham chiếu:** [SRS_Do_Danh_Sach_Ho_So.md](file:///C:/Users/admn/.gemini/antigravity/brain/3ce1b372-8a1f-46b3-bd23-db01189913f4/SRS_Do_Danh_Sach_Ho_So.md)  
**Đối tượng áp dụng:** QA/Tester, Lập trình viên, Chủ sản phẩm (UAT).

---

## 1. Mục tiêu kiểm thử (Test Objectives)
Đảm bảo phần mềm **Dò danh sách hồ sơ** hoạt động chính xác, ổn định và mượt mà trên trình duyệt theo đúng đặc tả SRS v1.0, trọng tâm vào:
1. Nạp đúng dữ liệu thí sinh từ file Excel (đặc biệt định dạng thực tế có Cột A là STT, Cột B là Họ tên, tiêu đề gộp 2 dòng).
2. Độ chính xác của thuật toán chuẩn hóa tiếng Việt `N(s)` và so khớp gần đúng Levenshtein (`sim >= 0.78`).
3. Quy trình **Xem Live** song song cùng hiệu ứng `Đang tô` / `Đang điền` và 4 cơ chế gán **Người quản lý** (2 bước, Ghim nhanh, Chip 1 chạm, Nhập gộp 1 câu).
4. Tính toàn vẹn của file Excel xuất ra (`danh-sach-da-do.xlsx`, `ten-thieu.xlsx`) và khả năng lưu trạng thái qua `localStorage`.

---

## 2. Phạm vi kiểm thử (Test Scope)

### 2.1. Trong phạm vi (In-Scope)
- **Import & Cấu hình (`FR-01`):** Đọc `.xlsx`, `.xls`, `.csv`; tự chọn Cột B; tự nhận diện 2 dòng tiêu đề; chọn thủ công cột/số dòng tiêu đề.
- **Dò tên & Chuẩn hóa (`FR-02`):** Khớp chính xác, khớp trùng dòng, khớp gần đúng, đánh dấu thiếu.
- **Nhập liệu & Giọng nói (`FR-03`, `FR-04`):** Gõ phím/`Enter`, Web Speech API (`vi-VN`), TTS (`SpeechSynthesis` & Google TTS fallback), đồng bộ tự bật mic Bước 2.
- **Gán Người quản lý (`FR-05`):** Luồng 2 bước, Ghim quản lý, Chip 1 chạm, Đọc/gõ gộp, Thống kê theo quản lý.
- **Xem Live (`FR-06`):** Bố cục 2 cột đáp ứng, cuộn mượt, hiệu ứng tô vàng/xanh ngọc, tìm kiếm, lọc trạng thái, sửa trực tiếp trên ô bảng.
- **Thống kê, Thiếu, Lịch sử & Xuất file (`FR-07`, `FR-08`, `FR-09`, `FR-10`):** 4 chỉ số thống kê, xuất Excel có định dạng màu, `localStorage`, di trú dữ liệu cũ, Light/Dark mode.

### 2.2. Ngoài phạm vi (Out-of-Scope)
- Các tính năng Gemini AI (đã gỡ bỏ khỏi phiên bản hiện tại).
- Đồng bộ dữ liệu thời gian thực giữa nhiều máy tính / nhiều người dùng cùng lúc.
- Bảo toàn 100% công thức Excel, macro VBA, biểu đồ hoặc đường viền phức tạp của file mẫu gốc.

---

## 3. Chiến lược kiểm thử (Test Strategy)

```mermaid
flowchart LR
    A["1. Smoke Test<br/>(Import + Dò 1 tên + Xuất file)"] --> B["2. Functional Test<br/>(FR-01 đến FR-10)"]
    B --> C["3. Voice & Live UX Test<br/>(STT, TTS, Auto-mic, Animation)"]
    C --> D["4. Boundary & Negative Test<br/>(File lỗi, từ chối mic, tên trùng)"]
    D --> E["5. Compatibility & Responsive<br/>(Chrome/Edge/Firefox, Desktop/Mobile)"]
    E --> F["6. E2E UAT<br/>(Giả lập 1 buổi dò hồ sơ thật)"]
```

| Loại kiểm thử | Phương pháp thực hiện |
|---|---|
| **Smoke Testing** | Chạy nhanh 5 bước cốt lõi sau mỗi lần sửa code `index.html`. |
| **Functional Testing** | Kiểm tra từng ca kiểm thử TC-01 đến TC-28 đối chiếu trực tiếp với tiêu chí SRS. |
| **Voice / Audio Testing** | Test thực tế với micro thật (môi trường yên tĩnh & có tiếng ồn nhẹ) + loa ngoài để kiểm tra chống thu nhầm tiếng TTS. |
| **Negative & Boundary** | Thử file rỗng, file chỉ có 1 cột, file lỗi cấu trúc, từ chối quyền Micro, `localStorage` bị tắt/đầy. |
| **UI / Responsive / Theme** | Kiểm tra ở độ phân giải `1440×900`, `1280×720`, `960px` (điểm gãy), `390×844` (mobile) ở cả Light và Dark mode. |

---

## 4. Môi trường & Dữ liệu kiểm thử (Environment & Test Data)

### 4.1. Ma trận môi trường kiểm thử
| Hạng mục | Cấu hình chuẩn (Primary) | Cấu hình phụ / Dự phòng (Secondary) |
|---|---|---|
| **Hệ điều hành** | Windows 10 / 11 | Android / iOS (kiểm tra responsive & touch) |
| **Trình duyệt** | Google Chrome (mới nhất), Microsoft Edge (Chromium) | Mozilla Firefox / Safari (xác minh ẩn/fallback Mic nếu không hỗ trợ `SpeechRecognition`) |
| **Cách chạy** | Mở trực tiếp `file:///.../index.html` | Phục vụ qua HTTP server (`http://localhost`) |
| **Mạng** | Có Internet (tải CDN `xlsx-js-style` & Google TTS) | Mất mạng sau khi tải trang (test hoạt động offline của logic dò & xuất file) |
| **Thiết bị âm thanh** | Micro tích hợp / Tai nghe có mic + Loa ngoài | Không có micro (test luồng nhập tay & bấm chip) |

### 4.2. Bộ dữ liệu kiểm thử cần chuẩn bị
| Mã dữ liệu | Mô tả file / dữ liệu mẫu | Mục đích sử dụng |
|---|---|---|
| **`D1` (File chuẩn thực tế)** | File `.xlsx` giống `testAI1.xlsx`: 2 dòng tiêu đề gộp (`A1:A2` = STT, `B1:B2` = Họ và tên, `C1:C2` = Ngày sinh, `D1:D2` = Số định danh, `E1:E2` = Nơi cư trú, `F1:F2` = Hạng GPLX), 20–50 dòng dữ liệu từ dòng 3. | Kiểm tra tự chọn Cột B, bỏ qua 2 dòng đầu, tô màu, xuất file. |
| **`D2` (File 1 cột)** | File `.csv` hoặc `.xlsx` chỉ có đúng Cột A chứa họ tên, 1 dòng tiêu đề. | Kiểm tra fallback chọn Cột A (`0`) và bỏ qua `1` dòng đầu. |
| **`D3` (File đã có cột QL)** | File `.xlsx` đã có sẵn cột `Người quản lý` ở Cột G với vài dòng điền sẵn tên quản lý. | Kiểm tra tự nhận diện cột QL và nạp sẵn dữ liệu `rowManagers`. |
| **`D4` (File có tên trùng)** | File có 2 dòng cùng tên `TRẦN QUANG MINH` (dòng 3 và dòng 10). | Kiểm tra ưu tiên tô dòng chưa đánh dấu trước. |
| **`D5` (File không hợp lệ)** | File `.txt` đổi đuôi thành `.xlsx`, hoặc file `.xlsx` hoàn toàn trắng. | Kiểm tra thông báo lỗi thân thiện, không sập trang. |
| **`D6` (File lớn)** | File `.xlsx` có 500–1.000 dòng, 8 cột. | Kiểm tra hiệu năng dựng bảng Live, cuộn mượt và giới hạn `localStorage`. |

---

## 5. Tiêu chí Bắt đầu, Tạm dừng & Nghiệm thu

- **Entry Criteria (Điều kiện bắt đầu test):**
  - File `index.html` hoàn chỉnh, mở được không có lỗi cú pháp JavaScript trong DevTools Console.
  - Có kết nối mạng để tải `xlsx-js-style@1.2.0` và có đủ bộ dữ liệu `D1`–`D6`.
- **Suspension Criteria (Điều kiện tạm dừng test):**
  - Lỗi nghiêm trọng (S1) làm không thể import file Excel hoặc sập hoàn toàn vòng lặp dò tên / xuất file.
- **Exit Criteria (Điều kiện nghiệm thu phát hành):**
  - **100%** test case mức `P0` đạt (`PASS`).
  - **>= 95%** test case mức `P1` đạt (`PASS`), các lỗi còn lại nếu có chỉ ở mức giao diện nhỏ (`S3`/`S4`) và được chủ sản phẩm đồng ý.
  - Không còn lỗi Console (`Uncaught Error`) trong suốt kịch bản E2E UAT.

---

## 6. Danh sách Ca kiểm thử chi tiết (Test Cases)

### 6.1. Phân hệ Import & Cấu hình bảng (FR-01)
| Mã TC | Tên kịch bản | Dữ liệu | Các bước thực hiện | Kết quả kỳ vọng | Ưu tiên |
|---|---|---|---|---|---|
| **TC-01** | Tự chọn Cột B & 2 dòng tiêu đề | `D1` | Chọn file `D1` ở mục `1. Import danh sách`. | Dropdown cột tự chọn `Cột B – Họ và tên`; dropdown tiêu đề tự chọn `Bỏ qua 2 dòng đầu`; dòng xem trước hiện đúng tên ở dòng 3 (`TRẦN QUANG MINH...`); thẻ `Hồ sơ` đếm đúng số thí sinh. | **P0** |
| **TC-02** | Fallback file 1 cột & 1 dòng tiêu đề | `D2` | Import file `D2` chỉ có Cột A và 1 dòng tiêu đề. | Hệ thống tự chọn `Cột A` (`0`) và `Bỏ qua 1 dòng đầu`; không báo lỗi. | **P1** |
| **TC-03** | File không có dòng tiêu đề | File `.xlsx` tên ở dòng 1 | Import file -> đổi dropdown sang `Không có tiêu đề`. | Dòng 1 được tính là 1 hồ sơ hợp lệ, hiển thị trên bảng Live không bị bôi nền tiêu đề. | **P2** |
| **TC-04** | File đã có sẵn cột `Người quản lý` | `D3` | Import file `D3`. | Không tạo thêm cột trùng; nhận diện đúng cột sẵn có làm cột `Người quản lý`, nạp các tên quản lý có sẵn lên chip chọn nhanh và bảng Live. | **P1** |
| **TC-05** | Import file hỏng / sai định dạng | `D5` | Chọn file `D5` (`.txt` đổi đuôi `.xlsx`). | Hiển thị thông báo `"Không đọc được file này. Hãy thử lưu lại dạng .xlsx."`; không crash trang. | **P1** |

### 6.2. Phân hệ Chuẩn hóa & So khớp tên (FR-02)
| Mã TC | Tên kịch bản | Dữ liệu | Các bước thực hiện | Kết quả kỳ vọng | Ưu tiên |
|---|---|---|---|---|---|
| **TC-06** | Khớp chính xác không phân biệt hoa thường & dấu | `D1` | Gõ `tran quang minh` (không dấu, chữ thường, dư khoảng trắng) -> bấm `Dò`. | Chuẩn hóa `N(s)` khớp `TRẦN QUANG MINH`; tô vàng dòng 3 trên bảng Live; tăng `Đã tô` lên 1. | **P0** |
| **TC-07** | Xử lý chữ `Đ / đ` tiếng Việt | `D1` | Gõ `dao hai quan` hoặc `đào hải quân` -> bấm `Dò`. | Khớp chính xác `ĐÀO HẢI QUÂN` (nhờ chuyển `đ/Đ -> d`). | **P0** |
| **TC-08** | Khớp gần đúng (`sim >= 0.78`) | `D1` | Gõ `Trần Quan Mình` hoặc `Nguyễn Thị Kiều Yếnn` -> bấm `Dò`. | Hiện hộp màu vàng `Gần giống, bạn xác nhận giúp` với tối đa 4 nút ứng viên kèm `(Dòng X · Y%)` và nút thêm vào thiếu. Bấm chọn ứng viên sẽ tô đúng dòng đó. | **P0** |
| **TC-09** | Tên không có trong danh sách | `D1` | Gõ `Lê Văn Không Tồn Tại` -> bấm `Dò`. | Báo `✗ KHÔNG CÓ`; thêm vào `3. Tên còn thiếu`; ghi nhãn `Thiếu` vào `Lịch sử dò`; tăng chỉ số `Thiếu` lên 1; không trùng lặp nếu dò lại tên đó lần nữa. | **P0** |
| **TC-10** | Trùng tên trên nhiều dòng | `D4` | Gõ `TRẦN QUANG MINH` lần 1, gán quản lý xong; gõ `TRẦN QUANG MINH` lần 2. | Lần 1 tô dòng 3; lần 2 ưu tiên tô dòng 10 (dòng chưa tô tiếp theo) thay vì tô đè dòng 3. | **P1** |

### 6.3. Phân hệ Gán Người quản lý & Tối ưu tốc độ (FR-05)
| Mã TC | Tên kịch bản | Dữ liệu | Các bước thực hiện | Kết quả kỳ vọng | Ưu tiên |
|---|---|---|---|---|---|
| **TC-11** | Quy trình 2 bước chuẩn (Gõ tay) | `D1`, tắt `autoPin` | 1. Dò `TRẦN QUANG MINH`.<br>2. Quan sát UI.<br>3. Gõ `Anh Tuấn` -> bấm `Dò`. | Sau bước 1: tô vàng B3, nhãn đổi sang `Bước 2: Tên quản lý`, hộp `#step2Box` hiện đúng tên & dòng 3.<br>Sau bước 2: cột `Người quản lý` dòng 3 điền `Anh Tuấn`, chạy hiệu ứng `✍️ Đang điền`, chip `Anh Tuấn` xuất hiện ở chọn nhanh, quay về `Bước 1`. | **P0** |
| **TC-12** | Hủy / Bỏ qua ở Bước 2 | `D1`, đang ở Bước 2 | Bấm nút `Bỏ qua` (hoặc gõ/nói `bỏ qua` / `hủy`). | Thoát Bước 2 về Bước 1; thí sinh vẫn giữ tô vàng nhưng cột `Người quản lý` để trống. | **P1** |
| **TC-13** | Chế độ nhanh — Ghim người quản lý | `D1` | Nhập `Cô Lan` -> bấm `Ghim` (tick `Chế độ nhanh`) -> dò liên tiếp 3 thí sinh. | Cả 3 thí sinh vừa được tô vàng vừa tự điền `Cô Lan` ngay trong 1 bước, không dừng hỏi Bước 2; thống kê hiện `Cô Lan: 3`. | **P0** |
| **TC-14** | Chọn nhanh 1 chạm bằng Chip ở Bước 2 | `D1`, có sẵn chip `Anh Hùng` | Dò 1 thí sinh ở Bước 1 -> khi đang chờ Bước 2, bấm vào chip `Anh Hùng`. | Gán ngay `Anh Hùng` cho thí sinh đang chờ và quay về Bước 1. | **P0** |
| **TC-15** | Ghim nhanh bằng Chip ở Bước 1 & Xóa chip | `D1`, đang ở Bước 1 | Bấm vào chip `Anh Hùng` ở Bước 1 -> sau đó bấm dấu `×` trên chip. | Bấm chip ở Bước 1 tự điền vào ô ghim & bật `Chế độ nhanh`; bấm `×` xóa chip khỏi danh sách chọn nhanh mà không làm mất dữ liệu đã gán trên bảng. | **P2** |
| **TC-16** | Nhập/đọc gộp 1 câu cả thí sinh & quản lý | `D1`, tắt `autoPin` | Gõ `Nguyễn Hoài An - Thầy Minh` hoặc `Đào Hải Quân quản lý Cô Mai` -> bấm `Dò`. | Tách đúng tên thí sinh và tên quản lý; tô vàng thí sinh và điền ngay tên quản lý tương ứng trong 1 lượt. | **P1** |

### 6.4. Phân hệ Xem Live & Tương tác bảng (FR-06)
| Mã TC | Tên kịch bản | Dữ liệu | Các bước thực hiện | Kết quả kỳ vọng | Ưu tiên |
|---|---|---|---|---|---|
| **TC-17** | Cuộn mượt & hiệu ứng Live `Đang tô` / `Đang điền` | `D1` (hoặc `D6`) | Dò tên thí sinh nằm ở dòng thứ 45 (khuất màn hình). | Bảng Live tự cuộn mượt đưa dòng 45 vào giữa khung nhìn; ô tên nhấp nháy `🖌️ Đang tô` ~1.5s rồi giữ vàng `✓`; banner đổi màu tương ứng; thanh tiến độ cập nhật `%`. | **P0** |
| **TC-18** | Lọc `Tất cả / Đã tô / Chưa tô` & Tìm kiếm | `D1` đã tô 3 dòng | Chuyển lần lượt giữa 3 tab lọc và gõ từ khóa vào `#liveSearch`. | Tab `Đã tô` chỉ hiện dòng tiêu đề + 3 dòng đã tô; tab `Chưa tô` ẩn 3 dòng đã tô; ô tìm kiếm lọc đúng theo tên, CCCD, địa chỉ hoặc tên quản lý. | **P1** |
| **TC-19** | Bấm trực tiếp vào ô tên & ô quản lý trên bảng Live | `D1` | 1. Click vào ô tên dòng chưa tô.<br>2. Click lại lần nữa.<br>3. Click vào ô `Người quản lý` của một dòng để sửa hoặc xóa. | 1. Tô vàng dòng đó (và gán/hỏi quản lý).<br>2. Bỏ tô vàng dòng đó.<br>3. Hộp `prompt` cho phép sửa mới hoặc xóa trắng tên quản lý của đúng dòng đó. | **P1** |
| **TC-20** | Tự gỡ khỏi `DS thiếu` khi tên được xác nhận lại | `D1` | Dò sai thành thiếu (`Tran Quang Minhh` hoặc bấm `Không phải`), hoặc có tên trùng trong thiếu -> sau đó dò đúng `TRẦN QUANG MINH`. | Nếu tên nằm trong `missing` trùng chuẩn hóa với tên vừa tô, hệ thống tự loại bỏ khỏi `DS thiếu`. | **P2** |

### 6.5. Phân hệ Micro (STT), Giọng đọc (TTS) & Đồng bộ (FR-03, FR-04)
| Mã TC | Tên kịch bản | Môi trường | Các bước thực hiện | Kết quả kỳ vọng | Ưu tiên |
|---|---|---|---|---|---|
| **TC-21** | Luồng Mic 2 bước tự động bật lại (`autoMicStep2`) | Chrome/Edge có Mic & Loa | Bật `Đọc kết quả` + `Tự bật micro Bước 2` -> bấm `🎤` đọc `"Trần Quang Minh"` -> chờ máy hỏi xong -> đọc `"Anh Tuấn"`. | Máy đọc xong câu nhắc mới tự bật lại `🎤` (nút mic đỏ nhấp nháy); không bị thu nhầm tiếng loa máy; nhận diện `"Anh Tuấn"` điền đúng vào cột QL. | **P0** |
| **TC-22** | Từ chối quyền Micro / Chạy không có `SpeechRecognition` | Chrome chặn Mic / Firefox | 1. Chặn quyền Mic trên Chrome và bấm `🎤`.<br>2. Mở trang trên trình duyệt không hỗ trợ STT. | 1. Hiện thông báo hướng dẫn mở khóa Micro (hoặc thông báo iframe nếu bị nhúng).<br>2. Nút `🎤` tự ẩn gọn gàng, mọi tính năng gõ tay vẫn chạy bình thường. | **P1** |
| **TC-23** | Kiểm tra giọng đọc TTS & nút `Nghe thử` | Chrome có mạng | Đổi qua lại giữa `⭐ Giọng Google` và giọng hệ thống -> bấm `Nghe thử` -> F5 tải lại trang. | Nghe được giọng đọc tiếng Việt rõ ràng; lựa chọn giọng được nhớ sau khi F5. | **P2** |

### 6.6. Phân hệ Xuất Excel, Lưu trữ, Theme & Reset (FR-07 đến FR-10)
| Mã TC | Tên kịch bản | Dữ liệu | Các bước thực hiện | Kết quả kỳ vọng | Ưu tiên |
|---|---|---|---|---|---|
| **TC-24** | Xuất file `danh-sach-da-do.xlsx` | `D1` đã tô 5 dòng & gán 4 quản lý | Bấm `Xuất DS gốc (Bôi vàng + QL)` -> mở file tải về bằng Microsoft Excel. | File giữ đủ cột gốc; 5 ô tên đã tô có nền vàng `#FFFF00` chữ đen đậm; cột G có tiêu đề `Người quản lý` nền xanh nhạt `#D9F2EE` và 4 dòng tương ứng điền đúng tên quản lý. | **P0** |
| **TC-25** | Xuất file `ten-thieu.xlsx` | Có 3 tên thiếu | Bấm `📋 DS thiếu` -> mở file tải về. | File có 2 cột `STT`, `Họ tên` liệt kê đúng 3 tên thiếu; nếu chưa có tên thiếu thì báo `"Chưa có tên thiếu để xuất."`. | **P1** |
| **TC-26** | Lưu trữ & Khôi phục sau khi tải lại trang (F5) | `D1` đang dò dở | Tô 3 tên, gán 2 quản lý, thêm 1 chip, có 1 tên thiếu -> bấm F5 tải lại trình duyệt. | Toàn bộ bảng Excel, 3 dòng vàng, 2 quản lý, danh sách thiếu, lịch sử, chip nhanh và cài đặt ghim đều được giữ nguyên. | **P0** |
| **TC-27** | Chức năng `Làm lại` (`#reset`) | Đang có dữ liệu tô | Bấm `Làm lại` -> chọn `Cancel` ở hộp xác nhận -> bấm lại chọn `OK`. | Chọn `Cancel`: không thay đổi gì.<br>Chọn `OK`: xóa sạch tô màu, quản lý, thiếu, lịch sử nhưng **giữ nguyên danh sách gốc** để dò lại từ đầu. | **P1** |
| **TC-28** | Giao diện Sáng / Tối & Responsive Mobile | Trình duyệt ở `1440px` và `390px` | Bấm `🌓 Giao diện` ở cả kích thước Desktop và Mobile. | Màu sắc bảng Live, ô tô vàng (`#fde047` chữ đen), cột QL dễ đọc ở cả 2 theme; trên `>= 960px` chia 2 cột cạnh nhau; dưới `960px` xếp dọc không tràn ngang. | **P1** |

---

## 7. Kịch bản Kiểm thử Thực chiến End-to-End (UAT)

**Mục tiêu:** Mô phỏng 1 phiên làm việc thực tế kéo dài ~5 phút với file `testAI1.xlsx` (`D1`).
1. **Chuẩn bị đầu buổi:** Mở `index.html` → Import `testAI1.xlsx` → Xác nhận tự chọn **Cột B** & **Bỏ qua 2 dòng đầu** → Thêm sẵn 2 tên quản lý hay dùng: `Anh Tuấn`, `Cô Lan`.
2. **Kiểm tra chế độ 2 bước (Mic):** Bấm `🎤` đọc `"Trần Quang Minh"` → kiểm tra bảng Live cuộn & tô vàng dòng 3 → chờ máy nhắc và tự bật mic → đọc `"Anh Tuấn"` → kiểm tra cột G dòng 3 điền `Anh Tuấn`.
3. **Kiểm tra bấm nhanh 1 chạm:** Gõ `"Trần Văn Nhẫn"` → Enter → bấm chip `Cô Lan` → kiểm tra dòng 4 tô vàng + cột G là `Cô Lan`.
4. **Kiểm tra chế độ Ghim theo lô:** Bấm chip `Anh Tuấn` ở Bước 1 để ghim → dò liên tiếp `"Đào Hải Quân"`, `"Nguyễn Thị Kiều Yến"` → kiểm tra cả 2 dòng tự tô + tự điền `Anh Tuấn` chỉ trong 1 bước.
5. **Kiểm tra tên gần đúng & thiếu:** Gõ `"Nguyễn Hoài Ân"` → bấm xác nhận ứng viên `NGUYỄN HOÀI AN` → gõ `"Phạm Văn Lạ"` → kiểm tra vào `DS thiếu`.
6. **Kiểm tra sửa nhầm trên bảng Live:** Click vào ô `Người quản lý` của `Đào Hải Quân` → đổi thành `Cô Lan` → kiểm tra mục `Tổng hợp theo người quản lý` cập nhật lại số lượng.
7. **Kiểm tra F5 & Xuất file:** Nhấn F5 kiểm tra không mất dữ liệu → Bấm `Xuất DS gốc` và `DS thiếu` → Mở kiểm tra 2 file `.xlsx` trong Excel.

---

## 8. Phân loại Mức độ Lỗi & Quản trị Rủi ro

### 8.1. Mức độ nghiêm trọng của lỗi (Defect Severity)
| Cấp độ | Định nghĩa | Ví dụ |
|---|---|---|
| **S1 – Critical** | Mất dữ liệu, không import/export được Excel, không dò được tên, treo vòng lặp JS. | Xuất Excel bị trắng cột `Người quản lý` hoặc sai lệch dòng tô vàng. |
| **S2 – Major** | Chức năng chính hoạt động sai logic nhưng có cách lách tạm. | Tự bật mic Bước 2 thu nhầm tiếng loa máy; file 2 dòng tiêu đề không tự bỏ qua dòng 2. |
| **S3 – Minor** | Lỗi nhỏ về hiển thị, câu chữ hoặc trải nghiệm không chặn luồng chính. | Badge `Đang tô` hơi lệch trên màn hình nhỏ; màu chữ tối khó nhìn ở Dark Mode. |
| **S4 – Trivial** | Lỗi chính tả, gợi ý cải thiện UI. | Canh lề nút chưa đều. |

### 8.2. Bảng Rủi ro Kiểm thử & Biện pháp Giảm thiểu
| Rủi ro | Ảnh hưởng | Cách kiểm tra & Giảm thiểu |
|---|---|---|
| **Mất kết nối CDN `xlsx-js-style`** | Không đọc/xuất được file `.xlsx`. | Luôn test trạng thái DevTools Network xem script tải `200 OK`; khuyến nghị tải file `.js` về cục bộ nếu dùng nơi không có mạng. |
| **Vượt dung lượng `localStorage` (~5MB)** | Import file quá lớn không lưu được cache sau khi F5. | Test với file `D6` (500–1000 dòng) xem `save()` có bị văng `QuotaExceededError` im lặng không. |
| **Tiếng ồn phòng & vọng loa khi bật Auto-Mic Bước 2** | Mic tự bật đúng lúc loa chưa tắt hẳn gây nhận diện nhầm tên quản lý. | Test với cả giọng Google TTS và giọng Windows Speech; khuyến nghị dùng tai nghe hoặc tắt giọng đọc dài khi dò nhanh. |
| **Nhận diện sai dấu tên riêng tiếng Việt qua `SpeechRecognition`** | Mic ghi sai tên người quản lý ở Bước 2. | Kiểm tra kỹ cơ chế **Chip bấm nhanh 1 chạm** và sửa trực tiếp trên ô bảng Live như giải pháp dự phòng chuẩn. |
