# ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)
## Hệ thống Dò Danh Sách Hồ Sơ – Xem Live & Gán Người Quản Lý

**Phiên bản:** 1.0  
**Ngày lập:** 02/12/2026  
**Loại ứng dụng:** Ứng dụng Web tĩnh (Client-side Single-Page Web Application)  
**Đối tượng áp dụng:** Người vận hành, nhân viên tiếp nhận hồ sơ, kiểm tra danh sách thí sinh, nhân sự phát triển và kiểm thử (QA).

---

## 1. Giới thiệu (Introduction)

### 1.1. Mục đích tài liệu
Tài liệu này đặc tả đầy đủ các yêu cầu chức năng, yêu cầu phi chức năng, mô hình dữ liệu, giao diện và tiêu chí nghiệm thu cho phần mềm **Dò danh sách hồ sơ bằng AI**. Tài liệu dùng làm cơ sở thống nhất giữa chủ sở hữu sản phẩm, lập trình viên và kiểm thử viên trong quá trình sử dụng, bảo trì và mở rộng hệ thống.

### 1.2. Phạm vi phần mềm
Phần mềm hỗ trợ người dùng nhập danh sách hồ sơ thí sinh từ file bảng tính (`.xlsx`, `.xls`, `.csv`), thực hiện đối chiếu tên thí sinh bằng giọng nói hoặc gõ phím theo thời gian thực, hiển thị thao tác **tô màu vàng trực tiếp (Live)** kế bên, gán tên **Người quản lý** cho từng dòng hồ sơ đã xác nhận, theo dõi danh sách còn thiếu và xuất lại file Excel đã hoàn thiện.

Phần mềm vận hành hoàn toàn trên trình duyệt phía máy khách (không yêu cầu cài đặt cơ sở dữ liệu hay máy chủ trung gian cho các tác vụ cốt lõi).

### 1.3. Đối tượng sử dụng
| Vai trò | Mô tả công việc chính |
|---|---|
| **Nhân viên tiếp nhận / Dò hồ sơ** | Import danh sách thí sinh, đọc hoặc gõ tên khi tiếp nhận/điểm danh, xác nhận tên gần đúng, gán người quản lý cho từng hồ sơ và xuất file báo cáo cuối buổi. |
| **Quản lý vận hành** | Theo dõi tiến độ tô màu trực quan trên bảng Live, kiểm tra số lượng hồ sơ phân bổ theo từng người quản lý và tổng hợp danh sách thiếu. |

### 1.4. Thuật ngữ & Định nghĩa
| Thuật ngữ | Định nghĩa |
|---|---|
| **Hồ sơ (Row/Entry)** | Một dòng dữ liệu hợp lệ trong file Excel (sau các dòng tiêu đề), đại diện cho 1 thí sinh cụ thể kèm các thông tin phụ (Ngày sinh, Số định danh, Nơi cư trú, Hạng GPLX...). |
| **Cột tên thí sinh ** | Cột được chọn để trích xuất và đối chiếu họ tên (mặc định là **Cột B**, chỉ số `1` nếu bảng có từ 2 cột trở lên). |
| **Người quản lý ** | Tên người phụ trách hồ sơ của thí sinh đó, được ghi nhận vào cột kế bên phải bảng dữ liệu gốc. |
| **Chuẩn hóa chuỗi** | Hàm đưa chuỗi tiếng Việt về dạng không dấu, chữ thường, bỏ ký tự đặc biệt và chuẩn hóa khoảng trắng để phục vụ so khớp. |
| **Độ tương đồng** | Thước đo giống nhau giữa hai chuỗi chuẩn hóa dựa trên khoảng cách Levenshtein (`1 - lev(a,b) / max(|a|, |b|, 1)`). |
| **Xem Live** | Bảng dữ liệu Excel hiển thị song song bên phải màn hình, phản ánh tức thời mọi thao tác tô màu và điền người quản lý. |

---

## 2. Mô tả tổng quan (Overall Description)

### 2.1. Bối cảnh nghiệp vụ
Trong quy trình tiếp nhận và kiểm tra hồ sơ thí sinh (ví dụ danh sách đăng ký sát hạch có hàng chục đến hàng trăm dòng), nhân viên thường cầm tập hồ sơ giấy đọc tên từng người để đối chiếu với file Excel:
1. File Excel thực tế thường có **Cột A là STT**, **Cột B là Họ và tên**, và có thể có **2 dòng tiêu đề gộp** (ví dụ `A1:A2`, `B1:B2`).
2. Khi tìm thấy tên thí sinh trong danh sách, cần đánh dấu màu vàng ngay tại ô tên trên bảng gốc để cuối buổi xuất file.
3. Mỗi hồ sơ thí sinh đã đối chiếu cần gắn thêm tên **Người quản lý** phụ trách vào một cột kế bên.
4. Nếu mỗi thí sinh đều phải đọc 2 lượt riêng biệt (tên thí sinh → tên quản lý) sẽ chậm khi xử lý theo lô, do đó hệ thống cần cung cấp đồng thời cả quy trình hỏi 2 bước lẫn các chế độ tối ưu tốc độ (ghim quản lý, chọn nhanh 1 chạm, đọc gộp).

### 2.2. Kiến trúc kỹ thuật & Phụ thuộc ngoài
- **Nền tảng:** HTML5 + CSS3 + Vanilla JavaScript chạy trực tiếp trên trình duyệt (`file://` hoặc HTTP/HTTPS).
- **Thư viện xử lý Excel:** `xlsx-js-style@1.2.0` (tải qua CDN `cdn.jsdelivr.net`), hỗ trợ đọc bảng tính và ghi định dạng màu nền/font chữ khi xuất `.xlsx`.
- **Nhận dạng giọng nói (STT):** Web Speech API (`window.SpeechRecognition` / `window.webkitSpeechRecognition`), ngôn ngữ `vi-VN`.
- **Phản hồi giọng nói (TTS):** Web Speech Synthesis API (`window.speechSynthesis`) và dự phòng qua endpoint Google Translate TTS (`translate.google.com/translate_tts`).
- **Lưu trữ trạng thái:** `window.localStorage` phía trình duyệt.

### 2.3. Luồng nghiệp vụ tổng quát
![Luồng nghiệp vụ tổng quát](./images/business-flow.png)

### 2.4. Sơ đồ tuần tự luồng giọng nói 2 bước (Auto-Mic Bước 2)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant UI as Giao diện & Mic (STT)
    participant Core as Bộ xử lý & Bảng Live
    participant TTS as Giọng nói (TTS)

    User->>UI: Bấm Mic & đọc "Trần Quang Minh"
    UI->>Core: checkOrAssign("Trần Quang Minh", viaMic=true)
    Core->>Core: Tìm khớp dòng #3 (TRẦN QUANG MINH)
    Core-->>UI: Tô vàng ô B3 + hiệu ứng "Đang tô" + cuộn tới dòng 3
    Core->>TTS: Đọc "Có rồi. Mời đọc tên người quản lý"
    Note over Core,UI: Chờ TTS kết thúc (onend + 250ms) để tránh mic thu tiếng loa
    TTS-->>UI: Kết thúc phát âm
    UI->>UI: Tự động bật lại Mic (Bước 2)
    User->>UI: Đọc "Anh Tuấn"
    UI->>Core: checkOrAssign("Anh Tuấn", viaMic=true)
    Core-->>UI: Điền "Anh Tuấn" vào cột G dòng 3 + hiệu ứng "Đang điền"
    Core->>TTS: Đọc "Đã ghi quản lý Anh Tuấn"
```

---

## 3. Yêu cầu chức năng chi tiết (Functional Requirements)

### FR-01: Import và phân tích cấu trúc bảng tính Excel
- **Mô tả:** Cho phép người dùng nạp danh sách hồ sơ từ máy tính.
- **Định dạng hỗ trợ:** `.xlsx`, `.xls`, `.csv` (đọc sheet đầu tiên của workbook).
- **Quy tắc xử lý:**
  1. Đọc dữ liệu: Hệ thống đọc toàn bộ dữ liệu từ sheet đầu tiên của file Excel.
  2. Xác định số cột dữ liệu: Quét tối đa 30 dòng đầu tiên để xác định số cột thực tế có dữ liệu, tự động loại bỏ các cột trống dư thừa ở cuối bảng.
  3. **Mặc định chọn cột:** Nếu bảng chỉ có 1 cột dữ liệu: Mặc định chọn Cột A; Nếu bảng có từ 2 cột trở lên: Mặc định chọn Cột B làm cột Họ tên thí sinh; Nếu phát hiện cột có tiêu đề "Người quản lý" hoặc "Quản lý", hệ thống tự động nhận diện làm cột Quản lý và loại khỏi danh sách chọn cột thí sinh
  4. **Tự động phát hiện số dòng tiêu đề:**
     - Hỗ trợ 3 tùy chọn: 0 (không có tiêu đề), 1 (bỏ qua 1 dòng đầu), 2 (bỏ qua 2 dòng đầu). 
     - Khi import file mới, nếu dòng 1 có dữ liệu nhưng dòng 2 tại cột đang chọn bị trống (và bảng có từ 3 dòng trở lên). Hệ thống hiểu đây là tiêu đề gộp 2 dòng và tự động chọn mức bỏ qua 2 dòng đầu.
  5. Cho phép người dùng chọn lại cột tên hoặc số dòng tiêu đề; hệ thống lưu lại lựa chọn này để giữ nguyên khi tải lại trang.
  6. Xem trước dữ liệu: Hiển thị tối đa 3 tên thí sinh đầu tiên ở dòng xem trước để người dùng đối chiếu nhanh

### FR-02: Chuẩn hóa chuỗi và thuật toán dò tên thí sinh
- **Mô tả:** Đối chiếu chuỗi người dùng nhập/đọc với danh sách hồ sơ đã nạp.
- **Hàm chuẩn hóa `N(s)`:**
  - Chuyển `đ`, `Đ` thành `d`.
  - Chuẩn hóa Unicode `NFD` và loại bỏ dấu thanh (`[\u0300-\u036f]`).
  - Chuyển về chữ thường, thay ký tự ngoài `[a-z0-9\s]` bằng khoảng trắng, gom khoảng trắng liên tiếp và cắt đầu/cuối.
- **Quy trình so khớp:**
  1. **Khớp chính xác (`e.norm === n`):** Nếu có một hoặc nhiều dòng trùng khớp, ưu tiên chọn **dòng đầu tiên chưa được tô vàng** (`!foundRows.has(e.rowIdx)`); nếu tất cả dòng trùng tên đều đã tô thì chọn dòng khớp đầu tiên.
  2. **Khớp gần đúng (`sim(n, e.norm) >= 0.78`):** Tính bằng khoảng cách Levenshtein. Hiển thị tối đa **4 ứng viên** có điểm cao nhất theo thứ tự giảm dần, mỗi nút hiển thị: `Đúng là: <Họ tên> (Dòng <số dòng> · <tỷ lệ %>)` và 1 nút `Không phải ai trong số này → thêm vào thiếu`.
  3. **Không khớp:** Chuyển sang đánh dấu thiếu (`markMissing`), thêm vào danh sách thiếu nếu chưa tồn tại (so sánh theo `N(name)`), ghi lịch sử `Thiếu` và thông báo `✗ KHÔNG CÓ`.

### FR-03: Nhập liệu đa phương thức (Gõ phím & Giọng nói)
- **Mô tả:** Hỗ trợ nhập tên nhanh bằng bàn phím hoặc micro trên trình duyệt.
- **Chi tiết:**
  - Ô nhập liệu `#q` hỗ trợ nhấn phím `Enter` hoặc nút `Dò`.
  - Nút micro `#mic` dùng `SpeechRecognition` (`lang = 'vi-VN'`, `interimResults = false`, `maxAlternatives = 1`).
  - Xử lý rõ các mã lỗi micro: `not-allowed` / `service-not-allowed` (phân biệt chạy trong `iframe` hay cửa sổ chính), `no-speech`, và ẩn nút `#mic` nếu trình duyệt không hỗ trợ SpeechRecognition.
  - Tự động đổi nhãn trạng thái ô nhập giữa **`Bước 1: Tên thí sinh`** và **`Bước 2: Tên quản lý`** tùy theo `pendingMgrRow`.

### FR-04: Phản hồi bằng giọng nói (Text-to-Speech)
- **Mô tả:** Đọc kết quả đối chiếu và lời nhắc thao tác bằng tiếng Việt.
- **Chi tiết:**
  - Có checkbox bật/tắt đọc giọng nói (`#voice`, mặc định bật).
  - Danh sách chọn giọng (`#vsel`) gồm tùy chọn `⭐ Giọng Google` (fallback HTTP TTS) và các giọng `vi-*` có sẵn trên hệ điều hành, sắp xếp theo độ ưu tiên từ khóa: `natural/online` (+4), `google` (+3), `hoaimy/namminh/linh` (+2).
  - Nút `Nghe thử` đọc câu mẫu và lưu lựa chọn giọng vào `localStorage` (`dohsVoice`).
  - Hỗ trợ callback `onDone` sau khi phát âm xong (kèm timeout an toàn `3500ms`) để kích hoạt tự động bật mic Bước 2 mà không bị thu nhầm âm thanh từ loa.

### FR-05: Quy trình Gán Người quản lý và các chế độ tối ưu
Hệ thống hỗ trợ linh hoạt 4 cách làm việc với cột **Người quản lý**:
1. **Chế độ 2 bước chuẩn (Hỏi liền sau khi tô):**
   - Sau khi xác nhận tên thí sinh ở Bước 1 và tô vàng dòng đó, hệ thống gán `pendingMgrRow = rowIdx`.
   - Hiển thị hộp thông báo Bước 2 kèm tên thí sinh và số dòng đang chờ, đồng thời đọc nhắc *"Có rồi. Mời đọc tên người quản lý"*.
   - Nếu bật tùy chọn `Tự bật micro đọc Người quản lý sau khi tô (khi dùng 🎤)` và Bước 1 được kích hoạt bằng micro (`viaMic = true`), hệ thống tự động bật micro sau khi đọc xong lời nhắc (`250ms`).
   - Nếu người dùng nói `"bỏ qua"`, `"hủy"`, `"không có"` hoặc bấm nút `Bỏ qua`, hệ thống hủy Bước 2 mà không ghi đè người quản lý.
2. **Chế độ tối ưu 1 — Ghim sẵn Người quản lý (Chế độ nhanh theo lô):**
   - Người dùng nhập hoặc bấm chọn 1 người quản lý vào ô ghim (`#pinnedMgrInput`) và bật `Chế độ nhanh: Tự điền người đang ghim (khỏi đọc lần 2)`.
   - Mọi thí sinh được dò sau đó sẽ được tô vàng và tự động điền luôn tên người quản lý đang ghim trong 1 bước.
3. **Chế độ tối ưu 2 — Danh sách bấm nhanh 1 chạm (`quickManagers`):**
   - Hệ thống tự động lưu mọi tên người quản lý đã gán vào danh sách chip bấm nhanh; cho phép bấm `+ Thêm tên` để chuẩn bị danh sách đầu buổi hoặc bấm `×` để xóa.
   - Khi đang ở Bước 2: bấm 1 chạm vào chip sẽ gán ngay người quản lý cho thí sinh đang chờ.
   - Khi đang ở Bước 1: bấm 1 chạm vào chip sẽ tự động ghim người quản lý đó và bật chế độ nhanh.
4. **Chế độ tối ưu 3 — Đọc/gõ gộp 1 câu:**
   - Hàm `splitStudentAndManager(raw)` tự động tách nếu chuỗi nhập có dấu ngăn cách `-`, `–`, `/`, `|` hoặc từ khóa `người quản lý`, `quản lý`, `của` (ví dụ: `"Trần Quang Minh - Anh Tuấn"` hoặc `"Trần Quang Minh quản lý Anh Tuấn"`), thực hiện tô vàng và điền quản lý trong cùng 1 lượt.
- **Tổng hợp theo người quản lý:** Hiển thị số lượng hồ sơ đã phân bổ cho từng người quản lý theo thứ tự giảm dần.

### FR-06: Xem Live bảng Excel kế bên & Hiệu ứng thao tác trực quan
- **Bố cục:**
  - Màn hình rộng (`>= 960px`): chia 2 cột (`minmax(385px, 460px)` bên trái và bảng Live chiếm phần còn lại bên phải, giữ cố định `sticky` theo chiều cao khung nhìn `calc(100vh - 32px)`).
  - Màn hình nhỏ (`< 960px`): xếp dọc, khung Live cao tối thiểu `460px`, tối đa `75vh`.
- **Hiển thị bảng:**
  - Đánh nhãn cột Excel (`A`, `B`, `C`...) và đánh số dòng (`1`, `2`, `3`...). Làm nổi bật tiêu đề cột thí sinh đang chọn và cột `Người quản lý` kế bên.
  - Hàng tiêu đề (`r < hdrCount`) được làm nổi bật phân biệt với các dòng dữ liệu.
- **Hiệu ứng Live ("Đang tô" & "Đang điền"):**
  - Khi tô thí sinh: cuộn mượt (`scrollIntoView`) tới ô khớp, gắn trạng thái `is-painting` (hiệu ứng quét dải màu vàng + nhãn `🖌️ Đang tô`) trong `1500ms`, sau đó giữ nguyên nền vàng chữ đen kèm dấu `✓`.
  - Khi gán quản lý: cuộn mượt tới ô `Người quản lý` của dòng đó, gắn trạng thái `is-mgr-painting` (hiệu ứng quét xanh ngọc + nhãn `✍️ Đang điền`) trong `1500ms`, sau đó giữ nền xanh ngọc nhạt.
  - Banner trạng thái phía trên bảng đổi màu theo 4 trạng thái: Mặc định (`idle`), `🖌️ ĐANG TÔ...` (`painting`), `👤 CHỜ QUẢN LÝ...` (`waiting-mgr`), và Hoàn tất (`done`).
- **Thanh tiến độ, Lọc & Tìm kiếm:**
  - Hiển thị thanh tiến độ và tỷ lệ `Đã tô / Tổng số (%)`.
  - Ô `#liveSearch` lọc theo nội dung bất kỳ cột nào trong dòng hoặc tên người quản lý.
  - Nhóm nút lọc 3 trạng thái: `Tất cả`, `Đã tô`, `Chưa tô`.
- **Chỉnh sửa trực tiếp trên bảng Live:**
  - Bấm vào ô tên thí sinh: bật tô màu (nếu chưa tô) hoặc bỏ tô màu (nếu đã tô).
  - Bấm vào ô `Người quản lý`: mở hộp thoại nhập/sửa tên người quản lý cho riêng dòng đó (để trống để xóa).

### FR-07: Quản lý Danh sách thiếu, Lịch sử dò & Thống kê
- **Thống kê đầu trang:** 4 thẻ đếm thời gian thực: `Hồ sơ`, `Đã tô (Có)`, `Có quản lý`, `Thiếu`.
- **Danh sách thiếu:** Liệt kê các tên không khớp, cho phép xóa từng tên; tự động gỡ khỏi danh sách thiếu nếu tên đó được xác nhận khớp ở lượt sau.
- **Lịch sử dò:** Lưu tối đa `500` lượt gần nhất trong bộ nhớ, hiển thị `30` lượt mới nhất kèm nhãn `Có` / `Thiếu`.
- **Làm lại (`#reset`):** Yêu cầu hộp thoại xác nhận (`confirm`), xóa trạng thái tô, người quản lý đã gán, danh sách thiếu và lịch sử, nhưng giữ nguyên dữ liệu bảng Excel gốc.

### FR-08: Xuất file Excel kết quả
1. **Xuất danh sách gốc (`danh-sach-da-do.xlsx`):**
   - Giữ nguyên toàn bộ dòng và cột dữ liệu gốc (bao gồm các dòng tiêu đề đầu).
   - Chèn cột `Người quản lý` tại vị trí `mgrCol` (nếu file gốc chưa có sẵn cột này, ghi tiêu đề `"Người quản lý"` ở dòng 1 nền `#D9F2EE`, chữ xanh đậm `#0F5132` căn giữa).
   - Các ô tên thí sinh thuộc `foundRows` được tô nền vàng `#FFFF00`, chữ đen `#000000` in đậm.
   - Các ô `Người quản lý` có dữ liệu được tô nền `#E6F4F1`, chữ đen `#000000` in đậm.
   - Tự động tính độ rộng cột `!cols` dựa theo độ dài nội dung lớn nhất (tối đa `42` ký tự).
2. **Xuất danh sách thiếu (`ten-thieu.xlsx`):**
   - Gồm 2 cột `STT` (rộng `6`) và `Họ tên` (rộng `36`).
- **Cơ chế tải xuống:** Hỗ trợ `window.claude.use('downloads')` nếu chạy trong môi trường nhúng hỗ trợ, hoặc tạo thẻ `<a download>` từ `Blob` trên trình duyệt thông thường.

### FR-09: Lưu trữ trạng thái & Khả năng tương thích
- Tự động lưu xuống `localStorage` (`dohs`) sau mỗi thao tác thay đổi dữ liệu.
- Dữ liệu lưu gồm: `rows`, `col`, `colManual`, `hdrCount`, `hdrManual`, `foundRows`, `rowManagers`, `quickManagers`, `pinnedManager`, `autoPin`, `autoMicStep2`, `missing`, `log`.
- Hỗ trợ chuyển đổi dữ liệu cũ chưa có `foundRows` bằng cách ánh xạ từ `log` sang chỉ số dòng thực tế khi tải trang.

### FR-10: Giao diện Sáng / Tối (Theme)
- Tự động nhận diện chế độ hệ thống (`prefers-color-scheme: dark`).
- Nút `🌓 Giao diện` cho phép chuyển đổi thủ công giữa `light` và `dark` và ghi nhớ vào `localStorage` (`dohsTheme`).

---

## 4. Thiết kế dữ liệu (Data Model)

| Biến / Trường dữ liệu | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `rows` | `Array<Array<string\|number>>` | Dữ liệu thô đọc từ sheet đầu tiên của file Excel. |
| `nameEntries` | `Array<{rowIdx: number, name: string, norm: string}>` | Danh sách thí sinh hợp lệ bắt đầu từ dòng `hdrCount` tại cột `col`. |
| `foundRows` | `Set<number>` (lưu JSON thành `number[]`) | Tập hợp chỉ số dòng `rowIdx` đã được xác nhận và tô vàng. |
| `rowManagers` | `Record<number, string>` | Ánh xạ `rowIdx -> Tên người quản lý` cho từng hồ sơ. |
| `quickManagers` | `string[]` | Danh sách tên người quản lý dùng cho nút bấm nhanh 1 chạm. |
| `pinnedManager` | `string` | Tên người quản lý đang nhập ở khung ghim. |
| `autoPin` | `boolean` | Bật/tắt chế độ tự động điền người đang ghim. |
| `autoMicStep2` | `boolean` | Bật/tắt tự kích hoạt micro cho Bước 2 sau khi tô xong. |
| `pendingMgrRow` | `number \| null` | Chỉ số dòng đang chờ điền tên người quản lý ở Bước 2 (`null` khi đang ở Bước 1). |
| `missing` | `string[]` | Danh sách các tên tìm không thấy trong danh sách gốc. |
| `log` | `Array<{name: string, ok: boolean}>` | Lịch sử các lượt dò tên (giới hạn 500 bản ghi). |

---

## 5. Yêu cầu phi chức năng (Non-Functional Requirements)

| Nhóm yêu cầu | Chi tiết kỹ thuật & Tiêu chuẩn đáp ứng |
|---|---|
| **Hiệu năng (Performance)** | - Dựng bảng Live lần đầu bằng `DocumentFragment` để giảm reflow.<br>- Khi đang ở bộ lọc `Tất cả`, thao tác tô màu và điền quản lý gọi `updateLiveHighlights()` cập nhật thuộc tính DOM tại chỗ mà không dựng lại toàn bộ bảng, giúp hiệu ứng cuộn và tô màu mượt ngay cả với danh sách vài trăm dòng. |
| **Độ tin cậy (Reliability)** | - Ngăn xung đột sự kiện `onend` của phiên micro cũ với phiên micro mới ở Bước 2 bằng tham chiếu đối tượng `curRec`.<br>- Cơ chế timeout dự phòng `3500ms` cho TTS đảm bảo luồng Bước 2 không bị treo nếu trình duyệt không phát sự kiện `onend`.<br>- Bọc `try/catch` cho toàn bộ thao tác `localStorage` và phân tích file Excel. |
| **Bảo mật & Riêng tư (Security)** | - Dữ liệu thí sinh (tên, ngày sinh, số định danh, nơi cư trú) được xử lý hoàn toàn tại máy người dùng, không tải lên máy chủ bên thứ ba.<br>- Chống lỗi XSS bằng cách gán dữ liệu bảng và văn bản thông qua `textContent` thay vì nối chuỗi `innerHTML`. |
| **Khả năng tương thích (Compatibility)** | - Hoạt động tốt trên các trình duyệt Chromium hiện đại (Google Chrome, Microsoft Edge) có hỗ trợ Web Speech API.<br>- Vẫn hoạt động đầy đủ chức năng nhập phím, bấm bảng Live và xuất Excel trên trình duyệt không có micro/SpeechRecognition (tự động ẩn nút mic). |
| **Khả năng sử dụng (Usability)** | - Hỗ trợ safe-area cho thiết bị di động (`env(safe-area-inset-*)`).<br>- Độ tương phản chữ/nền đảm bảo dễ đọc ở cả chế độ Sáng và Tối (nền vàng `#fde047`/`#fef08a` luôn đi kèm chữ đen `#111827`). |

---

## 6. Tiêu chí nghiệm thu & Kịch bản kiểm thử (Acceptance Criteria)

| Mã TC | Kịch bản kiểm thử | Kết quả kỳ vọng |
|---|---|---|
| **TC-01** | Import file Excel có Cột A là STT, Cột B là Họ tên và 2 dòng tiêu đề gộp (`A1:A2`, `B1:B2`). | Tự chọn Cột B, tự đặt `Bỏ qua 2 dòng đầu`, bảng Live hiển thị đúng từ dòng 3, không tính dòng tiêu đề trống vào số lượng hồ sơ. |
| **TC-02** | Nhập/đọc tên khớp chính xác khi tắt chế độ Ghim (`autoPin = false`). | Bảng Live cuộn tới dòng khớp, chạy hiệu ứng `Đang tô` rồi giữ vàng; hệ thống chuyển Bước 2, nhắc đọc tên Người quản lý. |
| **TC-03** | Đang ở Bước 2, đọc/gõ hoặc bấm chip tên người quản lý. | Điền tên vào cột `Người quản lý` đúng dòng đó kèm hiệu ứng `Đang điền`, cập nhật thống kê theo quản lý và quay về Bước 1. |
| **TC-04** | Bật `Chế độ nhanh` với tên quản lý ghim sẵn, sau đó đọc tên thí sinh. | Tô vàng thí sinh và điền luôn tên quản lý đang ghim trong 1 thao tác, không dừng hỏi Bước 2. |
| **TC-05** | Nhập câu gộp `"Trần Quang Minh - Anh Tuấn"`. | Tô vàng `TRẦN QUANG MINH` và điền `Anh Tuấn` vào cột Người quản lý trong cùng 1 lượt. |
| **TC-06** | Đọc tên sai nhẹ dấu hoặc thiếu chữ (độ giống `>= 78%`). | Hiển thị danh sách tối đa 4 gợi ý kèm số dòng và `%`; bấm chọn sẽ tô đúng dòng đó và tiếp tục luồng gán quản lý. |
| **TC-07** | Đọc tên không có trong danh sách. | Báo `✗ KHÔNG CÓ`, thêm vào `DS thiếu` và ghi vào lịch sử `Thiếu`. |
| **TC-08** | Dùng micro ở Bước 1 khi bật `Tự bật mic bước 2`. | Sau khi máy đọc xong câu nhắc, micro tự động bật lại để người dùng đọc tên người quản lý. |
| **TC-09** | Bấm trực tiếp vào ô tên hoặc ô người quản lý trên bảng Live. | Cho phép bật/tắt tô màu hoặc sửa/xóa nhanh tên người quản lý của đúng dòng đó. |
| **TC-10** | Xuất `danh-sach-da-do.xlsx` và mở bằng Microsoft Excel. | File giữ nguyên dữ liệu & tiêu đề gốc, ô tên đã dò được tô vàng chữ đen đậm, cột `Người quản lý` có tiêu đề và dữ liệu điền đúng dòng. |

---

## 7. Giới hạn hiện tại & Định hướng nâng cấp (Future Roadmap)

1. **Giới hạn dung lượng `localStorage`:** Trình duyệt giới hạn lưu trữ khoảng ~5MB cho `localStorage`; các file Excel có hàng chục nghìn dòng hoặc nhiều cột văn bản dài có thể vượt ngưỡng lưu cache khi F5 (nên cân nhắc chuyển sang `IndexedDB` ở phiên bản tiếp theo).
2. **File có cột gộp ngang phức tạp hoặc công thức:** Khi xuất lại qua `SheetJS`, giá trị tĩnh được giữ nguyên nhưng công thức hoặc định dạng viền/màu cũ phức tạp của file gốc có thể không được bảo toàn 100%.
3. **Đề xuất mở rộng phiên bản 2.0:**
   - Thêm nút **Hoàn tác (Undo)** thao tác tô/gán quản lý gần nhất.
   - Hỗ trợ nhận diện nhiều biến thể giọng nói/tên tắt người quản lý hoặc đồng bộ trực tiếp lên Google Sheets / máy chủ nội bộ cho nhiều nhân viên cùng điểm danh song song.
   - Hỗ trợ **IndexedDB** để lưu file Excel lớn an toàn hơn.
