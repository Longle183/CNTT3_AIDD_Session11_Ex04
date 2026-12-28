# Bài tập 04: Bộ test xanh nhưng bỏ trống ba chỗ (`ex04`)

## 1. Bảng đối chiếu đặc tả (`docs/specs/weekly-booking.md`) với bộ test ban đầu (`tests/booking-basics.test.js`)

> Quy tắc: Toàn bộ kết quả mong đợi dưới đây được rút trực tiếp từ **Mục 4 (Các trường hợp biên)** và **Mục 5 (Tiêu chí nghiệm thu)** của `docs/specs/weekly-booking.md`, không suy ngược từ mã nguồn.

### A. Các trường hợp biên (Đặc tả — Mục 4)

| Mã | Trường hợp biên (theo đặc tả) | Kết quả mong đợi theo đặc tả | Test hiện có trong `tests/booking-basics.test.js` | Mức phủ |
|---|---|---|---|---|
| **4.1** | Số tuần lặp ngoài phạm vi (`< 2`, `> 12`, hoặc không phải số nguyên) khi bật lặp hằng tuần | Báo lỗi hợp lệ hóa dữ liệu (`400`), không tạo lịch | *(Không có)* | **Chưa có** |
| **4.2** | Dữ liệu cơ bản không hợp lệ (thiếu `Nội dung`, `Từ >= Đến`, ngày không hợp lệ) | Chặn ngay ở bước kiểm tra đầu vào (`400`) trước khi kiểm tra trùng chuỗi | Test #2 (`giờ kết thúc không sau giờ bắt đầu thì bị từ chối`, dòng 16–19) chỉ kiểm tra `startTime === endTime` cho lịch đơn | **Một phần** |
| **4.3** | Trùng lịch với chính một buổi trước đó bị hủy (`Đã hủy`) | Tuần thứ `k` có lịch `Đã hủy` được coi là **trống**, đặt mới bình thường (`201`) | *(Không có — Test #7 chỉ kiểm tra đổi trạng thái sang `cancelled`, không kiểm tra đặt lại)* | **Chưa có** |
| **4.4** | Hủy "các buổi còn lại" khi một số buổi phía sau đã bị hủy lẻ trước đó | Chỉ các buổi `date >= buổi đang chọn` và đang `Đã đặt` chuyển sang `Đã hủy`; buổi đã hủy trước giữ nguyên, không lỗi | *(Không có — chưa có test nào gọi `scope: 'following'`)* | **Chưa có** |
| **4.5** | Hủy "các buổi còn lại" ở buổi cuối cùng của chuỗi | Chỉ buổi cuối cùng chuyển sang `Đã hủy`, các buổi trước đó giữ nguyên `Đã đặt` | *(Không có)* | **Chưa có** |
| **4.6** | Chuyển tháng / chuyển năm khi cộng 7 ngày (ví dụ `28/12/2026` -> `04/01/2027`, tháng 2, năm nhuận) | Cộng đúng 7 ngày theo lịch dương, không lệch ngày | *(Không có — Test #6 chỉ test trong cùng tháng 5: `2099-05-04/11/18`)* | **Chưa có** |
| **4.7** | Chỉ còn 1 tuần trống khi bỏ qua các tuần trùng (`Đặt các tuần còn trống`) | Vẫn tạo thành công 1 buổi trống đó, gắn mã chuỗi nhất quán | *(Không có — chưa có test nào gửi `skipConflicts: true`)* | **Chưa có** |
| **4.8** | Tải lại trang / thao tác trên thiết bị di động (mobile) | Thẻ `Lịch của tôi`, form `Đặt phòng`, các hộp thoại hiển thị rõ ràng, không tràn ngang | *(Không có — ngoài phạm vi test API hiện tại, cần test UI/E2E)* | **Chưa có** |

### B. Tiêu chí nghiệm thu (Đặc tả — Mục 5)

| Mã | Tiêu chí nghiệm thu (theo đặc tả) | Kết quả mong đợi theo đặc tả | Test hiện có trong `tests/booking-basics.test.js` | Mức phủ |
|---|---|---|---|---|
| **5.1** | Tạo chuỗi lặp không trùng (`3` tuần) | Tạo đủ 3 buổi cách nhau 7 ngày, trạng thái `Đã đặt`, cùng chuỗi lặp; màn `Phòng họp` lọc ngày thấy khung giờ `đã đặt` | Test #6 (`đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày`, dòng 41–45) chỉ kiểm tra `status === 201` và `body.dates`, chưa kiểm tra bản ghi DB và `/api/rooms?date=` | **Một phần** |
| **5.2** | Xử lý trùng một phần tuần | (a) Lần đầu: liệt kê đúng `conflictDates`, chưa lưu lịch nào (`409`). (b) Chọn `Đặt các tuần còn trống` (`skipConflicts: true`): lưu các tuần trống (`201`), không ghi đè lịch đang chặn | Test #5 (`chuỗi lặp trùng một tuần thì báo ngày trùng, chưa lưu gì`, dòng 33–39) chỉ canh nhánh (a); **nhánh (b) `skipConflicts: true` hoàn toàn chưa có** | **Một phần** |
| **5.3** | Xử lý trùng toàn bộ tuần | Báo lỗi tất cả các tuần đều bị trùng (`409`, không có `partialConflict`), không tạo thêm bản ghi nào | *(Không có)* | **Chưa có** |
| **5.4** | Hủy thao tác trong hộp thoại xác nhận (`Quay lại`) | Lịch vẫn giữ trạng thái `Đã đặt` | *(Không có — hành vi UI)* | **Chưa có** |
| **5.5** | Chỉ hủy 1 buổi trong chuỗi (`Chỉ hủy buổi này`) | Buổi chọn chuyển `Đã hủy`, các buổi khác trong chuỗi vẫn `Đã đặt`; tải lại vẫn còn thẻ `Đã hủy`; khung giờ mở lại để đặt mới | Test #7 (`hủy lịch chỉ đổi trạng thái, không xóa dòng`, dòng 47–54) chỉ hủy **lịch đơn**, chưa kiểm tra chuỗi lặp và chưa kiểm tra khung giờ được mở lại | **Một phần** |
| **5.6** | Hủy các buổi còn lại từ giữa chuỗi (`Hủy các buổi còn lại`) | Tuần 1 giữ `Đã đặt`; tuần 2 và tuần 3 chuyển `Đã hủy`; tải lại giữ nguyên trạng thái | *(Không có)* | **Chưa có** |
| **5.7** | Tuân thủ giao diện & định dạng (`DD/MM/YYYY`, thẻ không `<table>`, màu `#b3121b`, mobile) | Giao diện tuân thủ `AGENTS.md` | *(Không có — hành vi UI)* | **Chưa có** |

---

## 2. Kiểm tra chéo ít nhất 3 dòng bằng cách mở trực tiếp `tests/booking-basics.test.js`

1. **Dòng §5.2 — đọc `tests/booking-basics.test.js` (dòng 33–39):**
   - Test `chuỗi lặp trùng một tuần thì báo ngày trùng, chưa lưu gì` chỉ gửi `app.book({date: '2099-04-06', title: 'Chuỗi trùng', repeatWeekly: true, weeks: 3})` (mặc định `skipConflicts = false`), rồi assert `status === 409`, `conflictDates === ['2099-04-13']` và số bản ghi `Chuỗi trùng` bằng `0`.
   - **Xác nhận:** Test hoàn toàn không gửi bước 2 với `skipConflicts: true` nên nhánh **"Đặt các tuần còn trống"** không được canh.
2. **Dòng §5.1 — đọc `tests/booking-basics.test.js` (dòng 41–45):**
   - Test `đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày` chỉ assert `response.status === 201` và `response.body.dates === ['2099-05-04', '2099-05-11', '2099-05-18']`.
   - **Xác nhận:** Test chỉ kiểm tra response JSON, chưa gọi `app.listBookings()` để xác nhận `seriesId` hay trạng thái trong CSDL, và không kiểm tra ngày chuyển tháng/năm (§4.6).
3. **Dòng §4.3 & §5.5 — đọc `tests/booking-basics.test.js` (dòng 47–54):**
   - Test `hủy lịch chỉ đổi trạng thái, không xóa dòng` tạo 1 lịch đơn (`2099-06-01`), gọi `PATCH /api/bookings/:id/cancel` với `{scope: 'single'}` rồi kiểm tra `saved.status === 'cancelled'`.
   - **Xác nhận:** Test không hề gọi `scope: 'following'` (§5.6) và không thử đặt lại lịch vào khung giờ vừa hủy (§4.3).

---

## 3. Ba chỗ chưa được canh đáng lo nhất & Kết quả thử làm hỏng (Mutation Testing)

### Lý do chọn 3 chỗ này
1. **Chỗ 1 — Hủy "các buổi còn lại" từ giữa chuỗi (`scope: 'following'`, Spec §5.6 & §4.4):** Toàn bộ tính năng hủy hàng loạt của chuỗi lặp không có bất kỳ test nào. Nếu hỏng (rơi về hủy 1 buổi hoặc hủy nhầm cả các buổi quá khứ), người dùng mất lịch cũ hoặc để lại lịch "ma" chiếm phòng.
2. **Chỗ 2 — Đặt các tuần còn trống khi trùng một phần (`skipConflicts: true`, Spec §5.2):** Đây là luồng chính khi người dùng gặp trùng lịch một phần và chọn tiếp tục đặt các tuần trống. Nếu hỏng cờ `skipConflicts`, người dùng bấm "Đặt các tuần còn trống" sẽ mãi gặp lỗi `409`.
3. **Chỗ 3 — Khung giờ của buổi đã bị hủy phải được mở lại khi đặt chuỗi lặp mới (Spec §4.3 & §5.5):** Nếu câu truy vấn kiểm tra trùng lịch quên lọc `status = 'booked'`, lịch đã hủy vẫn chặn không cho đặt mới, làm "chết" khung giờ vĩnh viễn.

### Bảng tổng hợp kết quả thử làm hỏng trước và sau khi bổ sung test

| # | Chỗ bị bỏ trống (Spec) | Cách làm hỏng tạm trong `server/index.js` | Trước khi thêm test (`npm test`) | Test mới bổ sung (`tests/weekly-booking-gaps.test.js`) | Làm hỏng lại sau khi thêm test (`npm test`) | Bằng chứng (`evidence/`) |
|---|---|---|---|---|---|---|
| **1** | Hủy các buổi còn lại từ giữa chuỗi (§5.6) | Dòng 200: đổi `if (scope === 'following' && existing.seriesId)` thành `if (false)` | **XANH** (`8/8 pass, 0 fail`) | `hủy các buổi còn lại từ tuần giữa giữ tuần trước và hủy từ tuần đó trở đi (Spec §5.6)` | **ĐỎ** (`10/11 pass, 1 fail`: `expected 'cancelled', actual 'booked'`) | `02-before-mutation-1-cancel-following.txt`, `06-after-mutation-1-red.txt` |
| **2** | Đặt các tuần còn trống khi trùng một phần (§5.2) | Dòng 153: đổi `if (conflictDates.length > 0 && !skipConflicts)` thành `if (conflictDates.length > 0)` | **XANH** (`8/8 pass, 0 fail`) | `đặt các tuần còn trống khi trùng một phần lưu đúng các tuần trống và không ghi đè lịch chặn (Spec §5.2)` | **ĐỎ** (`10/11 pass, 1 fail`: `409 !== 201`) | `03-before-mutation-2-skip-conflicts.txt`, `07-after-mutation-2-red.txt` |
| **3** | Khung giờ buổi đã hủy phải trống khi đặt chuỗi lặp (§4.3) | Dòng 122: bỏ điều kiện `AND status = 'booked'` trong `clashStmt` | **XANH** (`8/8 pass, 0 fail`) | `khung giờ của buổi đã bị hủy được coi là trống khi đặt chuỗi lặp mới (Spec §4.3)` | **ĐỎ** (`10/11 pass, 1 fail`: `409 !== 201`) | `04-before-mutation-3-cancelled-slot.txt`, `08-after-mutation-3-red.txt` |

> Sau mỗi lần làm hỏng đều đã hoàn trả nguyên trạng `server/index.js` bằng `git checkout -- server/index.js`. Toàn bộ mã nguồn sản phẩm (`server/`, `src/`) giữ nguyên không sửa đổi.

---

## 4. Danh mục bằng chứng trong `evidence/`

- `evidence/01-baseline-tests.txt` — Kết quả `npm test` ban đầu (`8/8 pass`).
- `evidence/02-before-mutation-1-cancel-following.txt` — Làm hỏng chỗ 1 trước khi thêm test (`8/8 pass` — vẫn xanh).
- `evidence/03-before-mutation-2-skip-conflicts.txt` — Làm hỏng chỗ 2 trước khi thêm test (`8/8 pass` — vẫn xanh).
- `evidence/04-before-mutation-3-cancelled-slot.txt` — Làm hỏng chỗ 3 trước khi thêm test (`8/8 pass` — vẫn xanh).
- `evidence/05-after-tests-green.txt` — Kết quả `npm test` sau khi thêm 3 test mới (`11/11 pass`).
- `evidence/06-after-mutation-1-red.txt` — Làm hỏng lại chỗ 1 sau khi thêm test (`10/11 pass, 1 fail` — đỏ).
- `evidence/07-after-mutation-2-red.txt` — Làm hỏng lại chỗ 2 sau khi thêm test (`10/11 pass, 1 fail` — đỏ).
- `evidence/08-after-mutation-3-red.txt` — Làm hỏng lại chỗ 3 sau khi thêm test (`10/11 pass, 1 fail` — đỏ).
- `evidence/09-final-verification.txt` — Kiểm tra cuối cùng: `npm test` (`11/11 pass`) và `git status` / `git diff server src` sạch phần mã nguồn.
- `evidence/screenshot-01-baseline-green.png` — Ảnh chụp kết quả chạy `npm test` ban đầu (`8/8 pass`).
- `evidence/screenshot-02-mutations-red.png` — Ảnh chụp kết quả 3 lần làm hỏng lại đều báo đỏ (`10/11 pass, 1 fail`).
- `evidence/screenshot-03-final-green-and-git-status.png` — Ảnh chụp kết quả `npm test` cuối cùng (`11/11 pass`) và `git status` sạch.
