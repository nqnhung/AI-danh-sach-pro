# BỘ CA KIỂM THỬ CHI TIẾT (TEST CASES)
## Hệ thống SátHạchAI – Dò Danh Sách Hồ Sơ, Xem Live & Xếp Lượt Thi

**Phiên bản tài liệu:** 1.0  
**Ngày lập:** 04/12/2026  
**Phạm vi mã nguồn kiểm thử:** `index.html`, `js/app.js`, `js/v2-modules.js`, `css/style.css`  
**Tài liệu liên quan:**
- [BRD_Do_Danh_Sach_Ho_So.md](./BRD_Do_Danh_Sach_Ho_So.md)
- [SRS_Do_Danh_Sach_Ho_So.md](./SRS_Do_Danh_Sach_Ho_So.md)
- [Test_Plan_Do_Danh_Sach_Ho_So.md](./Test_Plan_Do_Danh_Sach_Ho_So.md)

---

## 1. Ghi chú rà soát mã nguồn trước khi chạy Test (Code Audit Notes)
Trong quá trình đọc mã nguồn tại `D:\Nhung_dev\test_AI_do_danh_sach`, ghi nhận các điểm cần QA kiểm tra đặc biệt vì có khả năng gây lỗi trực tiếp khi thực thi test case:

| Mã ghi chú | Vị trí mã nguồn | Hiện trạng quan sát được | Test Case liên quan |
|---|---|---|---|
| **NOTE-01 (Nghiêm trọng)** | `js/app.js` (dòng 325, 420, 490, 526, 538) | Hàm `showResult(...)` được gọi tại 5 vị trí nhưng **chưa có định nghĩa `function showResult(...)`** trong `js/app.js` hay `js/v2-modules.js`. Khi chạy sẽ phát sinh `ReferenceError: showResult is not defined` và làm gián đoạn luồng hiển thị hộp `#result` / phát âm `say()`. | `TC-MTC-01`, `TC-MTC-04`, `TC-MTC-06`, `TC-MGR-01`, `TC-MGR-05` |
| **NOTE-02** | `index.html` (dòng 25) & `js/v2-modules.js` (dòng 7–18) | Nút `#tabBtn3` (**Tool Kết File**) gọi `switchTab(3)`, nhưng trong `index.html` chưa có khối `viewTab3`. Khi bấm sẽ ẩn cả Tab 1 và Tab 2, để trống vùng nội dung và hiện sai tiêu đề Tab 2. | `TC-NAV-02` |
| **NOTE-03** | `js/v2-modules.js` (dòng 26) | `const cIdx = colSel ? parseInt(colSel.value, 10) || 1 : 1;` — nếu người dùng chọn **Cột A (`0`)**, biểu thức `0 || 1` trả về `1` nên Tab 2 luôn đọc nhầm sang Cột B. | `TC-V2-02` |
| **NOTE-04** | `js/app.js` (dòng 479) vs `images/business-flow.png` | Sơ đồ quy trình ghi ngưỡng khớp là **`>= 80%`**, trong khi mã nguồn `js/app.js` cài đặt ngưỡng là **`>= 0.78` (`78%`)**. | `TC-MTC-04` |
| **NOTE-05** | `js/v2-modules.js` (dòng 70) | `box.innerHTML += \`<div class="msg usr">${q}</div>\`` chèn trực tiếp chuỗi người dùng nhập vào `innerHTML` không escape HTML. | `TC-V2-06` |

---

## 2. Bộ dữ liệu chuẩn bị (Test Data)
- **`D1` (File chuẩn thực tế):** `.xlsx` gồm Cột A (`STT`), Cột B (`Họ và tên`), Cột C (`Ngày sinh`), Cột D (`Số định danh`), Cột E (`Nơi cư trú`), Cột F (`Hạng GPLX đã có`); 2 dòng tiêu đề đầu gộp (`A1:A2`, `B1:B2`), dữ liệu bắt đầu từ dòng 3 (`TRẦN QUANG MINH`, `TRẦN VĂN NHẪN`, `ĐÀO HẢI QUÂN`, `NGUYỄN THỊ KIỀU YẾN`, `NGUYỄN HOÀI AN`...).
- **`D2` (File 1 cột):** `.csv` hoặc `.xlsx` chỉ có Cột A là họ tên, 1 dòng tiêu đề ở dòng 1.
- **`D3` (File có sẵn cột Quản lý):** `.xlsx` đã có cột tiêu đề `"Người quản lý"` (hoặc `"Quản lý"`) kèm vài ô điền sẵn tên quản lý.
- **`D4` (File trùng tên):** `.xlsx` có ít nhất 2 dòng trùng họ tên giống hệt nhau (VD: `TRẦN QUANG MINH` ở dòng 3 và dòng 10).
- **`D5` (File lỗi / rỗng):** File `.txt` đổi đuôi `.xlsx` hoặc file `.xlsx` không có dữ liệu.

---

## 3. Danh sách Test Cases Chi Tiết

### Nhóm A: Điều hướng, Giao diện & Theme (`index.html`, `js/v2-modules.js`, `css/style.css`)

| Mã TC | Tên Test Case | Tiền điều kiện | Các bước thực hiện | Kết quả kỳ vọng | Mức ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| **TC-NAV-01** | Chuyển tab giữa `Dò danh sách` và `Xếp lượt thi` | Đang mở trang chủ mặc định (`Tab 1`). | 1. Bấm `#tabBtn2` (`Xếp lượt thi`).<br>2. Quan sát tiêu đề `#pageMainTitle` và vùng hiển thị.<br>3. Bấm `#tabBtn1` (`Dò danh sách`) hoặc logo `SátHạchAI`. | - Bước 1–2: `.workspace` ẩn, `#viewTab2` hiển thị, `#tabBtn2` có class `active`, tiêu đề đổi thành `ĐIỀU PHỐI & XẾP LƯỢT THI`.<br>- Bước 3: Quay lại `.workspace`, `#viewTab2` ẩn, tiêu đề về `TRA CỨU HỒ SƠ`. | **P1** | Chưa test |
| **TC-NAV-02** | Kiểm tra tab `Tool Kết File` (`#tabBtn3`) | Đang ở `Tab 1`. | 1. Bấm nút `#tabBtn3` (`Tool Kết File`) trên thanh navbar. | **Kỳ vọng nghiệp vụ:** Hiển thị giao diện chức năng Kết File hoặc thông báo đang phát triển, tiêu đề tương ứng.<br>*(Lưu ý BUG dự kiến theo NOTE-02: hiện tại `switchTab(3)` làm trống màn hình và hiện tiêu đề của Tab 2).* | **P1** | Chưa test |
| **TC-NAV-03** | Chuyển đổi Giao diện Sáng / Tối (`#themeBtn`) | Đang mở trang trên trình duyệt. | 1. Bấm nút `🌓 Giao diện` (`#themeBtn`).<br>2. Kiểm tra thuộc tính `data-theme` trên `<html>` và màu sắc bảng Live.<br>3. Nhấn `F5` tải lại trang. | - Bước 1–2: Chuyển qua lại giữa `dark` và `light`; chữ đen trên nền tô vàng vẫn đọc rõ ở cả 2 chế độ.<br>- Bước 3: Giao diện vừa chọn được giữ nguyên nhờ `localStorage.dohsTheme`. | **P2** | Chưa test |
| **TC-NAV-04** | Giao diện đáp ứng (Responsive) Desktop & Mobile | Dữ liệu `D1` đã import. | 1. Mở trình duyệt ở độ rộng `1280px` (`>= 960px`).<br>2. Thu nhỏ cửa sổ trình duyệt xuống `390px` (`< 960px`). | - Ở `>= 960px`: hiển thị 2 cột song song (`.left-pane` bên trái, `.live-pane` dính `sticky` bên phải cao `calc(100vh - 32px)`).<br>- Ở `< 960px`: xếp dọc 1 cột, `.live-pane` cao `460px–75vh`, bảng Excel cuộn ngang/dọc bình thường không vỡ khung. | **P1** | Chưa test |

---

### Nhóm B: Import Excel & Nhận diện cấu trúc bảng (`FR-01`)

| Mã TC | Tên Test Case | Tiền điều kiện | Các bước thực hiện | Kết quả kỳ vọng | Mức ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| **TC-IMP-01** | Import file chuẩn `D1` bằng nút `+ Nhập Excel` | Chưa có file hoặc muốn nạp file mới. | 1. Bấm nút `+ Nhập Excel` (hoặc `Choose File` `#file`).<br>2. Chọn file `D1` (`testAI1.xlsx`). | - Khối `#cfg` hiện ra.<br>- `#col` tự chọn `Cột B – Họ và tên` (`value = 1`).<br>- `#hdrCount` tự chọn `Bỏ qua 2 dòng đầu` (`value = 2`) do `rows[0][1]` có chữ còn `rows[1][1]` trống.<br>- `#prev` hiển thị `Xem trước (N hồ sơ): TRẦN QUANG MINH · ...`.<br>- Banner Live báo xanh `Đã nạp N hồ sơ (Cột B, bỏ qua 2 dòng đầu).` | **P0** | Chưa test |
| **TC-IMP-02** | Import file 1 cột duy nhất (`D2`) | Trang sẵn sàng. | 1. Chọn file `D2` (chỉ có Cột A và 1 dòng tiêu đề). | - `getDefaultCol(1)` trả về `0` → `#col` tự chọn `Cột A`.<br>- `detectHeaderCount(0)` trả về `1` → `#hdrCount` tự chọn `Bỏ qua 1 dòng đầu`.<br>- Cột `Người quản lý` hiển thị ở `Cột B`. | **P1** | Chưa test |
| **TC-IMP-03** | Import file đã có sẵn cột `Người quản lý` (`D3`) | Trang sẵn sàng. | 1. Chọn file `D3` có cột G tiêu đề `Người quản lý` (hoặc `Quản lý`), có vài dòng đã điền tên sẵn. | - `getColumnLayout()` trả về `hasExistingMgrCol = true`.<br>- Không tạo thêm cột mới dư thừa.<br>- Cột `Người quản lý` không nằm trong dropdown `#col`.<br>- Các tên quản lý có sẵn được nạp vào `rowManagers`, hiển thị trên bảng Live và tự thêm vào `#quickMgrChips`. | **P1** | Chưa test |
| **TC-IMP-04** | Đổi thủ công Cột tên (`#col`) và Số dòng tiêu đề (`#hdrCount`) | Đã import `D1`. | 1. Đổi `#col` sang `Cột D – Số định danh`.<br>2. Đổi `#hdrCount` sang `Bỏ qua 1 dòng đầu` rồi `Không có tiêu đề`.<br>3. Nhấn `F5` tải lại trang. | - `#prev`, bảng Live, cột `.col-selected` và thống kê `Hồ sơ` cập nhật ngay theo cột/số dòng mới chọn; `pendingMgrRow` được reset về `null`.<br>- Sau khi `F5`, lựa chọn thủ công (`colManual = true`, `hdrManual = true`) vẫn được giữ nguyên. | **P1** | Chưa test |
| **TC-IMP-05** | Import file mới xóa sạch trạng thái dò cũ | Đang có 3 dòng đã tô và 2 người quản lý ở file trước. | 1. Bấm `+ Nhập Excel` và chọn một file Excel hợp lệ khác. | - `foundRows`, `rowManagers`, `pendingMgrRow` của file cũ được reset sạch; `colManual` và `hdrManual` đặt lại `false` để tự nhận diện lại cho file mới. | **P1** | Chưa test |
| **TC-IMP-06** | Import file hỏng hoặc sai định dạng (`D5`) | Trang sẵn sàng. | 1. Chọn file `.txt` đổi đuôi thành `.xlsx` hoặc file lỗi cấu trúc. | - Vào khối `catch`, `#msg` hiển thị: `Không đọc được file này. Hãy thử lưu lại dạng .xlsx.`<br>- Trang không bị đứng hoặc trắng màn hình. | **P1** | Chưa test |

---

### Nhóm C: Chuẩn hóa chuỗi & Thuật toán so khớp tên (`FR-02`)

| Mã TC | Tên Test Case | Tiền điều kiện | Các bước thực hiện | Kết quả kỳ vọng | Mức ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| **TC-MTC-01** | Khớp chính xác không dấu, chữ thường, dư khoảng trắng | Đã nạp `D1` (`TRẦN QUANG MINH` ở dòng 3), đang ở Bước 1. | 1. Nhập `  tran   quang  minh  ` vào `#q`.<br>2. Bấm `Dò` (`#go`) hoặc nhấn `Enter`. | - `N(s)` chuẩn hóa thành `tran quang minh`, khớp chính xác dòng 3 (`rowIdx = 2`).<br>- Dòng 3 được thêm vào `foundRows`, tô vàng trên Live, `Đã tô` tăng lên 1, `Lịch sử dò` thêm `TRẦN QUANG MINH (Có)`.<br>*(Kiểm tra NOTE-01: không được văng lỗi `showResult is not defined`).* | **P0** | Chưa test |
| **TC-MTC-02** | Khớp tên có chữ `Đ / đ` tiếng Việt | Đã nạp `D1` (`ĐÀO HẢI QUÂN`, `ĐỖ NGUYỄN MINH AN`). | 1. Gõ `dao hai quan` -> bấm `Dò`.<br>2. Gõ `đỗ nguyễn minh an` -> bấm `Dò`. | - `N(s)` chuyển `đ/Đ -> d` trước khi bỏ dấu NFD, khớp chính xác cả 2 trường hợp. | **P0** | Chưa test |
| **TC-MTC-03** | Trùng họ tên trên nhiều dòng (`D4`) | Đã nạp `D4` (`TRẦN QUANG MINH` ở dòng 3 và dòng 10), đều chưa tô. | 1. Dò `TRẦN QUANG MINH` lần 1 (gán xong quản lý hoặc bỏ qua).<br>2. Dò `TRẦN QUANG MINH` lần 2.<br>3. Dò `TRẦN QUANG MINH` lần 3. | - Lần 1: tô **dòng 3** (dòng chưa tô đầu tiên).<br>- Lần 2: tô **dòng 10** (dòng chưa tô tiếp theo).<br>- Lần 3 (khi cả 2 dòng đã tô): chọn lại dòng khớp đầu tiên (dòng 3), không tạo dòng giả. | **P1** | Chưa test |
| **TC-MTC-04** | So khớp gần đúng (`0.78 <= sim < 1.0`) và xác nhận ứng viên | Đã nạp `D1`. | 1. Nhập chuỗi sai nhẹ (VD: `Trần Quan Mình` hoặc `Nguyễn Thị Kiều Yếnn`) -> bấm `Dò`.<br>2. Kiểm tra danh sách gợi ý.<br>3. Bấm chọn ứng viên đúng. | - Hiển thị tối đa **4** nút ứng viên sắp theo `%` giảm dần dạng `Đúng là: <Tên> (Dòng X · Y%)` kèm nút `Không phải ai trong số này → thêm vào thiếu`.<br>- Đọc TTS: `"Gần giống, bạn xác nhận giúp"`.<br>- Bấm chọn ứng viên → gọi `completeStudentMatch()` tô vàng đúng dòng `X`.<br>*(Lưu ý đối chiếu NOTE-04 giữa ngưỡng `0.78` trong code và `80%` trên sơ đồ).* | **P0** | Chưa test |
| **TC-MTC-05** | Kiểm tra ngưỡng biên gần đúng (`sim < 0.78` vs `sim = 0.78`) | Đã nạp `D1`. | 1. Nhập tên sai nhiều (VD: `Trần Minh`) sao cho `sim < 0.78` -> bấm `Dò`. | - Không hiện hộp gợi ý; chuyển thẳng sang `markMissing()`. | **P2** | Chưa test |
| **TC-MTC-06** | Tên không tồn tại & Chống trùng trong Danh sách thiếu | Đã nạp `D1`. | 1. Nhập `Lê Văn Không Có` -> bấm `Dò`.<br>2. Nhập lại `le van khong co` lần 2 -> bấm `Dò`. | - Lần 1: Hiện kết quả `✗ KHÔNG CÓ`, đọc `"Dạ Không có"`, thêm vào `missing` (`Thiếu = 1`) và `Lịch sử dò` (`Thiếu`).<br>- Lần 2: `missing` vẫn chỉ có **1** mục (không trùng), nhưng `log` vẫn ghi nhận lượt dò thứ 2. | **P0** | Chưa test |
| **TC-MTC-07** | Dò khi chưa import file Excel | Vừa mở trang, `nameEntries` rỗng. | 1. Nhập `TRẦN QUANG MINH` -> bấm `Dò`. | - `#msg` hiển thị `Hãy import danh sách trước.`, không phát sinh lỗi JS. | **P2** | Chưa test |

---

### Nhóm D: Gán Người quản lý & Các chế độ tối ưu (`FR-05`)

| Mã TC | Tên Test Case | Tiền điều kiện | Các bước thực hiện | Kết quả kỳ vọng | Mức ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| **TC-MGR-01** | Quy trình 2 bước chuẩn (Không ghim) | Đã nạp `D1`, `#autoPinChk` **tắt**, đang ở Bước 1. | 1. Nhập `TRẦN QUANG MINH` -> bấm `Dò`.<br>2. Quan sát UI chuyển sang Bước 2.<br>3. Nhập `Anh Tuấn` -> bấm `Dò`. | - Sau bước 1: Dòng 3 tô vàng; `#inputModeTag` đổi sang `Bước 2: Tên quản lý`; `#step2Box` hiện `TRẦN QUANG MINH (Dòng 3)`; Banner Live hiện `👤 CHỜ QUẢN LÝ...`; đọc TTS `"Có rồi. Mời đọc tên người quản lý"`.<br>- Sau bước 2: Cột E (`Người quản lý`) dòng 3 điền `Anh Tuấn`, chạy hiệu ứng `✍️ Đang điền`; `Anh Tuấn` tự thêm vào `#quickMgrChips`; `Có quản lý` tăng lên 1; đọc TTS `"Đã ghi quản lý Anh Tuấn"`; `#inputModeTag` trở về `Bước 1: Tên thí sinh`. | **P0** | Chưa test |
| **TC-MGR-02** | Hủy / Bỏ qua gán Người quản lý ở Bước 2 | Đang ở Bước 2 (`pendingMgrRow = 2`). | 1. Thử trường hợp A: Bấm nút `Bỏ qua` (`#skipMgrBtn`).<br>2. Thử trường hợp B: Gõ/nói `bỏ qua`, `hủy`, hoặc `không có` -> bấm `Dò`. | - `pendingMgrRow` về `null`; `#step2Box` ẩn; quay lại `Bước 1`; Banner Live báo `Đã bỏ qua gán quản lý — mời đọc thí sinh tiếp theo.`<br>- Thí sinh vẫn giữ màu vàng, cột `Người quản lý` giữ trống. | **P1** | Chưa test |
| **TC-MGR-03** | Chế độ nhanh — Ghim sẵn Người quản lý (`autoPin`) | Đã nạp `D1`. | 1. Nhập `Nhung` vào `#pinnedMgrInput` -> bấm `Ghim` (`#pinToggleBtn`).<br>2. Kiểm tra trạng thái nút `Đang ghim ✓` và `#autoPinChk` được tick.<br>3. Dò lần lượt `TRẦN QUANG MINH`, `TRẦN VĂN NHẪN`. | - Cả 2 thí sinh được tô vàng và tự điền ngay `Nhung` vào cột `Người quản lý` trong 1 lượt, **không dừng ở Bước 2**.<br>- Đọc TTS: `"Có rồi, Nhung"`.<br>- Mục `#mgrSummary` hiển thị `Nhung: 2`. | **P0** | Chưa test |
| **TC-MGR-04** | Ghim thất bại khi ô tên quản lý rỗng | `#pinnedMgrInput` đang trống. | 1. Bấm nút `Ghim` (`#pinToggleBtn`). | - `#msg` hiển thị `Hãy nhập tên người quản lý muốn ghim.`, không bật chế độ ghim. | **P2** | Chưa test |
| **TC-MGR-05** | Quản lý & Sử dụng Chip bấm nhanh 1 chạm | Đã nạp `D1`. | 1. Bấm `+ Thêm tên`, nhập `Cô Lan` -> OK.<br>2. Ở Bước 2 (khi `autoPin` tắt): bấm vào chip `Cô Lan`.<br>3. Ở Bước 1: bấm vào chip `Cô Lan`.<br>4. Bấm dấu `×` trên chip `Cô Lan`. | - Bước 1: Tạo chip `Cô Lan` (không tạo trùng nếu đã có theo chuẩn `N(m)`).<br>- Bước 2: Gán ngay `Cô Lan` cho thí sinh đang chờ.<br>- Bước 3: Tự điền `Cô Lan` vào `#pinnedMgrInput`, bật `autoPin = true`, nút chip chuyển trạng thái `active`.<br>- Bước 4: Xóa chip khỏi danh sách nhanh; các dòng đã gán `Cô Lan` trên bảng Live **không bị xóa**. | **P0** | Chưa test |
| **TC-MGR-06** | Đọc/gõ gộp 1 câu cả thí sinh & quản lý | Đã nạp `D1`, `autoPin` tắt. | 1. Nhập `Trần Quang Minh - Anh Tuấn` -> Dò.<br>2. Nhập `Trần Văn Nhẫn / Cô Lan` -> Dò.<br>3. Nhập `Đào Hải Quân quản lý Thầy Hùng` -> Dò.<br>4. Nhập `Nguyễn Hoài An của Chị Mai` -> Dò. | - `splitStudentAndManager()` tách đúng `{student, inlineMgr}` cho cả 4 mẫu.<br>- Tô vàng thí sinh và điền ngay tên người quản lý tương ứng trong 1 bước, đọc `"Có rồi, đã ghi quản lý ..."`. | **P1** | Chưa test |
| **TC-MGR-07** | Tổng hợp số lượng theo Người quản lý (`#mgrSummary`) | Có 3 dòng gán `Nhung`, 1 dòng gán `Anh Tuấn`. | 1. Quan sát khu vực `#mgrSummaryWrap`.<br>2. Sửa 1 dòng từ `Nhung` sang `Cô Lan`. | - Thống kê hiển thị sắp xếp giảm dần theo số lượng (`Nhung: 3`, `Anh Tuấn: 1`).<br>- Sau khi sửa, cập nhật tức thì thành `Nhung: 2`, `Anh Tuấn: 1`, `Cô Lan: 1`. | **P1** | Chưa test |

---

### Nhóm E: Xem Live Bảng Excel & Tương tác trực tiếp (`FR-06`)

| Mã TC | Tên Test Case | Tiền điều kiện | Các bước thực hiện | Kết quả kỳ vọng | Mức ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| **TC-LIVE-01** | Hiệu ứng Live `Đang tô`, `Đang điền` & Cuộn tự động | Đã nạp `D1` (có >= 40 dòng). | 1. Cuộn bảng Live lên đầu (dòng 1).<br>2. Dò tên thí sinh ở dòng 45 (khuất khỏi khung nhìn).<br>3. Quan sát bảng Live trong 2 giây. | - Bảng tự cuộn mượt (`smooth`, `center`) đưa dòng 45 vào giữa khung nhìn.<br>- Ô tên nhấp nháy class `is-painting` + nhãn `🖌️ Đang tô` trong `1500ms`, sau đó giữ nền vàng chữ đen + dấu `✓`.<br>- Khi gán quản lý, ô cột `Người quản lý` nhấp nháy `is-mgr-painting` + nhãn `✍️ Đang điền` trong `1500ms`, Banner chuyển xanh `✓ Đã tô ... & điền Người quản lý: ...`, sau `2600ms` về trạng thái sẵn sàng. | **P0** | Chưa test |
| **TC-LIVE-02** | Thanh tiến độ & Bộ đếm đầu trang | Đã nạp `D1` (10 hồ sơ). | 1. Tô 3 thí sinh (2 người có quản lý, 1 người bỏ qua quản lý). | - Thẻ thống kê: `Hồ sơ = 10`, `Đã tô (Có) = 3`, `Có quản lý = 2`.<br>- Thanh tiến độ `#liveProgressBar` rộng `30%`, `#liveProgressText` hiện `3 / 10 (30%)`. | **P1** | Chưa test |
| **TC-LIVE-03** | Bộ lọc 3 trạng thái & Ô tìm kiếm `#liveSearch` | `D1` đã tô 3 dòng. | 1. Chọn nút `Đã tô` -> kiểm tra bảng.<br>2. Chọn `Chưa tô` -> kiểm tra bảng.<br>3. Chọn `Tất cả`, gõ số CCCD hoặc tên người quản lý vào `#liveSearch`.<br>4. Xóa trắng `#liveSearch` và tìm từ khóa không tồn tại `zzzz`. | - `Đã tô`: chỉ hiện tiêu đề + 3 dòng đã tô.<br>- `Chưa tô`: ẩn 3 dòng đã tô, chỉ hiện các dòng còn lại có tên.<br>- Tìm kiếm lọc khớp không dấu trên mọi cột dữ liệu và cột `Người quản lý`.<br>- Không có dòng khớp → hiển thị `Không có dòng nào phù hợp bộ lọc hiện tại.` | **P1** | Chưa test |
| **TC-LIVE-04** | Click trực tiếp ô Tên trên bảng Live để Tô / Bỏ tô | Đã nạp `D1`, đang ở Bước 1. | 1. Click vào ô tên dòng 5 chưa tô.<br>2. Hoàn thành hoặc bỏ qua Bước 2.<br>3. Click lại vào ô tên dòng 5 đang tô vàng. | - Click 1: Đánh dấu tô vàng dòng 5 (hoặc tự điền QL nếu đang ghim).<br>- Click 2: Gọi `unmarkRow()`, bỏ tô vàng dòng 5, giảm `Đã tô` xuống 1; nếu dòng đó đang chờ Bước 2 thì hủy luôn `pendingMgrRow`. *(Lưu ý: tên quản lý đã điền trước đó nếu có vẫn giữ nguyên ở cột QL).* | **P1** | Chưa test |
| **TC-LIVE-05** | Click trực tiếp ô `Người quản lý` trên bảng Live để sửa / xóa | Đã nạp `D1`. | 1. Click vào ô cột `Người quản lý` dòng 3 (`+ Chọn / nhập QL` hoặc tên sẵn có).<br>2. Nhập `Thầy Bình` -> OK.<br>3. Click lại ô đó, xóa trắng -> OK.<br>4. Click lại ô đó -> bấm `Cancel`. | - Nhập tên mới: Cập nhật `rowManagers[2] = 'Thầy Bình'`, chạy hiệu ứng `✍️ Đang điền`, cập nhật chip & thống kê.<br>- Xóa trắng: Xóa `rowManagers[2]`, ô về `+ Chọn / nhập QL`.<br>- Bấm `Cancel` (`next === null`): Không thay đổi dữ liệu. | **P1** | Chưa test |

---

### Nhóm F: Micro (STT) & Giọng đọc (TTS) (`FR-03`, `FR-04`)

| Mã TC | Tên Test Case | Tiền điều kiện | Các bước thực hiện | Kết quả kỳ vọng | Mức ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| **TC-VOI-01** | Đọc giọng nói 2 bước & Tự bật Micro Bước 2 (`autoMicStep2`) | Chrome/Edge có Mic & Loa, `autoPin` tắt, `autoMicStep2` bật, `voice` bật. | 1. Bấm `🎤` (`#mic`) -> nút chuyển đỏ nhấp nháy, `#msg` báo `Đang nghe… hãy đọc tên thí sinh.`<br>2. Đọc `"Trần Quang Minh"`.<br>3. Chờ máy đọc xong `"Có rồi. Mời đọc tên người quản lý"`.<br>4. Đọc `"Anh Tuấn"` khi mic tự bật lại. | - Mic Bước 2 chỉ tự bật sau khi TTS kết thúc (`onend` + `250ms`), không bị thu nhầm âm thanh từ loa.<br>- Nếu tắt `#voice`, mic Bước 2 vẫn tự bật sau khoảng `150ms + 250ms` không bị kẹt.<br>- Không xảy ra xung đột `onend` của phiên mic cũ làm tắt phiên mic mới (nhờ kiểm tra `rec === curRec`). | **P0** | Chưa test |
| **TC-VOI-02** | Bấm nút `🎤` để dừng nghe thủ công | Đang bật mic (nút đỏ). | 1. Bấm lại vào nút `🎤` khi đang nghe. | - Gọi `rec.stop()`, nút hết nhấp nháy đỏ, dừng phiên thu âm an toàn. | **P2** | Chưa test |
| **TC-VOI-03** | Xử lý lỗi Micro & trình duyệt không hỗ trợ STT | Chạy trên Chrome chặn Mic / trong iframe / Firefox. | 1. Chặn quyền Micro trên Chrome -> bấm `🎤`.<br>2. Bấm `🎤` và giữ im lặng đến khi hết timeout.<br>3. Mở trang trên trình duyệt không có `SpeechRecognition`. | - Lỗi `not-allowed`: Hiện đúng thông báo hướng dẫn mở ổ khóa trình duyệt (hoặc cảnh báo khung nhúng nếu `window.self !== window.top`).<br>- Lỗi `no-speech`: Báo `Không nghe thấy tiếng, thử lại gần micro hơn.`<br>- Trình duyệt không hỗ trợ: Nút `#mic` được ẩn bằng class `.hide`. | **P1** | Chưa test |
| **TC-VOI-04** | Chọn giọng đọc (`#vsel`), `Nghe thử` & Fallback Google TTS | Có mạng Internet. | 1. Bấm `Nghe thử` (`#vtest`).<br>2. Đổi giọng trong `#vsel`, nhấn `F5`.<br>3. Tắt checkbox `Đọc kết quả bằng giọng nói` (`#voice`) -> dò 1 tên. | - Nghe âm thanh mẫu `"Có rồi. Trần Quang Minh có trong danh sách."`.<br>- Lựa chọn giọng được lưu ở `localStorage.dohsVoice`.<br>- Khi bỏ tick `#voice`, hệ thống im lặng khi dò. | **P2** | Chưa test |

---

### Nhóm G: Danh sách thiếu, Lịch sử, Xuất Excel, Lưu trữ & Reset (`FR-07` → `FR-10`)

| Mã TC | Tên Test Case | Tiền điều kiện | Các bước thực hiện | Kết quả kỳ vọng | Mức ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| **TC-EXP-01** | Xuất `danh-sach-da-do.xlsx` | `D1` đã tô 3 dòng (`rowIdx = 2, 3, 4`) và gán quản lý cho 2 dòng (`rowIdx = 2, 3`). | 1. Bấm `Xuất DS gốc (Bôi vàng + QL)` (hoặc `⬇ Xuất file đã tô`).<br>2. Mở file tải về bằng Microsoft Excel. | - Giữ đủ các dòng và cột dữ liệu gốc (gồm cả 2 dòng tiêu đề).<br>- 3 ô tên ở Cột B (dòng 3, 4, 5 Excel) có nền vàng `#FFFF00`, chữ đen đậm.<br>- Cột kế bên (`G` hoặc cột QL sẵn có) có tiêu đề `"Người quản lý"` ở dòng 1 nền `#D9F2EE`, chữ `#0F5132` đậm căn giữa; dòng 3 & 4 có tên quản lý nền `#E6F4F1`, chữ đen đậm.<br>- Độ rộng các cột tự căn vừa mắt (tối đa `42`). | **P0** | Chưa test |
| **TC-EXP-02** | Xuất `ten-thieu.xlsx` (có dữ liệu & rỗng) | Test 2 trạng thái: `missing` rỗng và `missing` có 3 tên. | 1. Khi `missing` rỗng: bấm `📋 DS thiếu`.<br>2. Khi có 3 tên thiếu: bấm `📋 DS thiếu` -> mở file Excel tải về. | - Khi rỗng: `#msg` báo `Chưa có tên thiếu để xuất.`, không tải file.<br>- Khi có dữ liệu: Tải về `ten-thieu.xlsx` gồm 2 cột `STT` (`1, 2, 3`) và `Họ tên` đúng 3 tên thiếu. | **P1** | Chưa test |
| **TC-EXP-03** | Tự gỡ tên khỏi DS thiếu & Xóa thủ công mục thiếu | Trong `missing` đang có `Trần Quang Minh` (do trước đó bấm nhầm `Không phải`) và `Phạm Văn X`. | 1. Dò đúng `TRẦN QUANG MINH`.<br>2. Bấm nút `Xóa` cạnh `Phạm Văn X` trong `#missList`. | - `Trần Quang Minh` tự động biến mất khỏi `missing` ngay khi khớp ở Bước 1.<br>- Bấm `Xóa` loại bỏ `Phạm Văn X`, cập nhật thẻ `Thiếu`. | **P1** | Chưa test |
| **TC-EXP-04** | Giới hạn Lịch sử dò & Lưu trữ `localStorage` qua `F5` | Đã nạp `D1`, có dữ liệu tô, quản lý, chip nhanh, thiếu, lịch sử. | 1. Nhấn `F5` tải lại trang.<br>2. Kiểm tra toàn bộ trạng thái trên màn hình. | - Khôi phục đầy đủ `rows`, `col`, `hdrCount`, `foundRows`, `rowManagers`, `quickManagers`, `pinnedManager`, `autoPin`, `autoMicStep2`, `missing`, `log` từ `localStorage.dohs`.<br>- `#logList` hiển thị tối đa 30 lượt mới nhất (bộ nhớ lưu tối đa 500 lượt). | **P0** | Chưa test |
| **TC-EXP-05** | Chức năng `Làm lại` (`#reset`) | Đang có dữ liệu dò & quản lý. | 1. Bấm `Làm lại` -> chọn `Cancel`.<br>2. Bấm `Làm lại` -> chọn `OK`. | - `Cancel`: Dữ liệu giữ nguyên.<br>- `OK`: Xóa sạch `missing`, `log`, `foundRows`, `rowManagers`, `pendingMgrRow`; **giữ nguyên `rows` (bảng gốc) và `quickManagers`** để dò lại từ đầu. | **P1** | Chưa test |

---

### Nhóm H: Tab 2 Xếp lượt thi & AI Tư vấn học phí (`js/v2-modules.js`)

| Mã TC | Tên Test Case | Tiền điều kiện | Các bước thực hiện | Kết quả kỳ vọng | Mức ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| **TC-V2-01** | Tự động xếp lượt từ danh sách `Đã tô` ở Tab 1 | Tab 1 đã tô `6` thí sinh ở Cột B. | 1. Chuyển sang Tab 2 (`Xếp lượt thi`).<br>2. Bấm `⚡ Xếp lượt tự động` (`autoAssignQueue()`). | - 6 thí sinh được lấy từ `foundRows` và chia xoay vòng vào 3 phòng/xe (`P1`, `X1`, `X2` — mỗi nơi 2 người).<br>- 3 thí sinh đầu tiên (`idx < 3`) có trạng thái `Đang thi` (`run`), các thí sinh còn lại là `Đang chờ` (`wait`). | **P0** | Chưa test |
| **TC-V2-02** | Xếp lượt khi Tab 1 đang chọn Cột A (`col = 0`) | Tab 1 import file `D2` (chọn Cột A) và tô 2 dòng. | 1. Chuyển sang Tab 2 -> bấm `⚡ Xếp lượt tự động`. | **Kỳ vọng nghiệp vụ:** Lấy đúng tên thí sinh ở Cột A.<br>*(Lưu ý BUG theo NOTE-03: code dùng `parseInt(colSel.value, 10) || 1` nên `0` bị ép thành `1`, sẽ lấy sai hoặc rỗng).* | **P1** | Chưa test |
| **TC-V2-03** | Xếp lượt khi Tab 1 chưa tô thí sinh nào & Giới hạn sức chứa | Tab 1 chưa tô ai (`foundRows.size === 0`). | 1. Ở Tab 2, bấm `⚡ Xếp lượt tự động`.<br>2. Kiểm tra tiếp trường hợp Tab 1 tô > 40 người (vượt tổng `20 + 10 + 10`). | - Khi chưa tô ai: Hiện `alert` thông báo dùng danh sách mẫu 4 người (`TRẦN QUANG MINH`, `TRẦN VĂN NHẪN`, `ĐÀO HẢI QUÂN`, `NGUYỄN THỊ KIỀU YẾN`).<br>- Khi > 40 người: Mỗi phòng/xe dừng đúng `room.max` (`20/20`, `10/10`, `10/10`), không tràn vượt `max`. | **P1** | Chưa test |
| **TC-V2-04** | Đổi trạng thái thí sinh & Làm mới hàng đợi | Tab 2 đã có thí sinh xếp lượt. | 1. Click liên tiếp 3 lần vào badge trạng thái của thí sinh `#1`.<br>2. Bấm nút `Làm mới` (`resetQueue()`). | - Bước 1: Trạng thái xoay vòng đúng `Đang chờ` → `Đang thi` → `Hoàn thành` → `Đang chờ`.<br>- Bước 2: Toàn bộ 3 phòng/xe về `0/20`, `0/10`, `0/10` và hiện hướng dẫn ban đầu. | **P1** | Chưa test |
| **TC-V2-05** | Chatbot `AI Tư vấn học phí` — Nút gợi ý & Từ khóa | Đang ở trang web. | 1. Bấm nút nổi `💬 AI Tư vấn học phí` (hoặc `AI Tư vấn ▾` trên navbar).<br>2. Lần lượt bấm 3 nút gợi ý: `Học phí B1/B2`, `Thủ tục hồ sơ`, `Lịch thi`.<br>3. Nhập câu hỏi ngoài kịch bản: `"Trung tâm ở đâu?"` -> Enter.<br>4. Nhập chuỗi rỗng -> bấm `Gửi`. | - Bước 1: Mở/đóng `#aiChatBox` mượt.<br>- Bước 2: Sau `250ms` trả về đúng nội dung bảng giá (`A1/B1/B2/C`), thủ tục hồ sơ (CCCD, GKSK, 6 ảnh 3x4), lịch thi (`ngày 15 hàng tháng`).<br>- Bước 3: Trả về câu fallback xin `Họ tên + Số điện thoại`, khung chat tự cuộn xuống cuối.<br>- Bước 4: Không gửi tin nhắn rỗng. | **P1** | Chưa test |
| **TC-V2-06** | Bảo mật XSS trong khung chat `#aiInput` | Đang mở `#aiChatBox`. | 1. Nhập `<img src=x onerror=alert('XSS')>` vào `#aiInput` -> bấm `Gửi`. | **Kỳ vọng bảo mật:** Hiển thị nguyên văn chuỗi văn bản, **không** thực thi mã JavaScript `alert('XSS')`.<br>*(Lưu ý BUG theo NOTE-05: `sendAI()` đang dùng `innerHTML +=` không escape).* | **P1** | Chưa test |

---

## 4. Tóm tắt Thứ tự Ưu tiên Thực thi (Execution Checklist)
1. **Đợt 1 – Smoke & P0 (Bắt buộc Pass trước mọi bàn giao):** `TC-IMP-01`, `TC-MTC-01`, `TC-MTC-02`, `TC-MTC-04`, `TC-MTC-06`, `TC-MGR-01`, `TC-MGR-03`, `TC-MGR-05`, `TC-LIVE-01`, `TC-VOI-01`, `TC-EXP-01`, `TC-EXP-04`, `TC-V2-01`.
2. **Đợt 2 – Kiểm thử toàn diện P1:** Toàn bộ các ca `P1` ở nhóm A–H (đặc biệt kiểm chứng 5 mục `NOTE-01` đến `NOTE-05`).
3. **Đợt 3 – Kiểm thử phụ & UX P2:** `TC-NAV-03`, `TC-MTC-05`, `TC-MTC-07`, `TC-MGR-04`, `TC-VOI-02`, `TC-VOI-04`.
