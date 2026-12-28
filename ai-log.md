# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Đối chiếu đặc tả `docs/specs/weekly-booking.md` (mục 4 và 5) với bộ test `tests/booking-basics.test.js`, lập bảng đối chiếu từng tiêu chí và trường hợp biên. | Bảng đối chiếu đầy đủ 8 trường hợp biên (mục 4) và 7 tiêu chí nghiệm thu (mục 5) trong `answers.md`, chỉ rõ các chỗ chưa được canh hoặc chỉ canh một phần. | Tự mở `tests/booking-basics.test.js` đọc lại trực tiếp 3 dòng đối chiếu (Test #5 dòng 33–39 cho §5.2, Test #6 dòng 41–45 cho §5.1, Test #7 dòng 47–54 cho §4.3 & §5.5), xác nhận đúng là thiếu test cho `scope: 'following'`, `skipConflicts: true` và đặt lại vào slot đã hủy. |
| 2 | Chọn 3 chỗ chưa được canh đáng lo nhất; với mỗi chỗ lần lượt làm hỏng trong `server/index.js`, chạy `npm test` xác nhận vẫn xanh, lưu bằng chứng rồi hoàn trả code về nguyên trạng. | Đã thử làm hỏng cả 3 chỗ (`scope === 'following'`, `skipConflicts`, lọc `status = 'booked'` trong `clashStmt`), lưu diff và log vào `evidence/02..04`, hoàn trả bằng `git checkout -- server/index.js`. | Đọc log trong `evidence/02..04`: cả 3 lần làm hỏng bộ test cũ đều xanh `8/8 pass, 0 fail`. Xác nhận `server/index.js` đã trở về sạch. |
| 3 | Viết test cho 3 chỗ đó trong `tests/weekly-booking-gaps.test.js` (không sửa code sản phẩm), chạy `npm test` xác nhận xanh, sau đó làm hỏng lại từng chỗ để chứng minh bộ test chuyển sang đỏ, rồi trả code về sạch. | Tạo `tests/weekly-booking-gaps.test.js` với 3 test case bám đặc tả (§5.6, §5.2, §4.3), chạy xanh `11/11`, rồi làm hỏng lại từng chỗ và lưu log đỏ vào `evidence/06..08`. | Kiểm tra 3 test chỉ dùng dữ liệu/kỳ vọng từ đặc tả, không sửa `server/` hay `src/`. Đọc log `evidence/06..08` thấy mỗi lần làm hỏng đều fail đúng test tương ứng (`10/11 pass, 1 fail`). Chạy lại `npm test` cuối cùng `11/11 pass` và kiểm tra `git diff server src` rỗng. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm (baseline) | `npm test` | `tests 8, pass 8, fail 0` | *(Không có)* | `5fc4bd0` |
| Đỏ — Làm hỏng lại chỗ 1 (`scope: 'following'`) | `npm test` | `tests 11, pass 10, fail 1` | `AssertionError: expected 'cancelled', actual 'booked'` (`weekly-booking-gaps.test.js:38`) | *(thử nghiệm tạm, đã revert)* |
| Đỏ — Làm hỏng lại chỗ 2 (`skipConflicts: true`) | `npm test` | `tests 11, pass 10, fail 1` | `AssertionError: 409 !== 201` (`weekly-booking-gaps.test.js:59`) | *(thử nghiệm tạm, đã revert)* |
| Đỏ — Làm hỏng lại chỗ 3 (`status = 'booked'` trong `clashStmt`) | `npm test` | `tests 11, pass 10, fail 1` | `AssertionError: 409 !== 201` (`weekly-booking-gaps.test.js:98`) | *(thử nghiệm tạm, đã revert)* |
| Xanh (sau khi thêm 3 test, code sạch) | `npm test` | `tests 11, pass 11, fail 0` | *(Không có)* | *(commit nộp bài)* |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Chỗ 1 (trước khi thêm test): `server/index.js:200` đổi `if (scope === 'following' && existing.seriesId)` -> `if (false)` | **Xanh** (`8/8 pass`) | Hoàn trả `server/index.js`, xác nhận khoảng trống nghiêm trọng ở Spec §5.6 và viết test bổ sung. |
| Chỗ 2 (trước khi thêm test): `server/index.js:153` đổi `if (conflictDates.length > 0 && !skipConflicts)` -> `if (conflictDates.length > 0)` | **Xanh** (`8/8 pass`) | Hoàn trả `server/index.js`, xác nhận khoảng trống ở Spec §5.2 (`skipConflicts: true`) và viết test bổ sung. |
| Chỗ 3 (trước khi thêm test): `server/index.js:122` bỏ `AND status = 'booked'` trong `clashStmt` | **Xanh** (`8/8 pass`) | Hoàn trả `server/index.js`, xác nhận khoảng trống ở Spec §4.3 (slot đã hủy phải đặt lại được) và viết test bổ sung. |
| Chỗ 1 (sau khi thêm test): làm hỏng lại `scope === 'following'` -> `if (false)` | **Đỏ** (`10/11 pass, 1 fail`) | Test mới bắt đúng lỗi tuần 3 vẫn là `booked` thay vì `cancelled`; hoàn trả `server/index.js`. |
| Chỗ 2 (sau khi thêm test): làm hỏng lại bỏ `!skipConflicts` | **Đỏ** (`10/11 pass, 1 fail`) | Test mới bắt đúng lỗi trả `409` thay vì `201`; hoàn trả `server/index.js`. |
| Chỗ 3 (sau khi thêm test): làm hỏng lại bỏ `AND status = 'booked'` | **Đỏ** (`10/11 pass, 1 fail`) | Test mới bắt đúng lỗi lịch đã hủy vẫn chặn chuỗi mới (`409` thay vì `201`); hoàn trả `server/index.js`. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không phát hiện lỗi sai logic trong quá trình bổ sung test.
- Phát hiện bằng cách nào: Đã tự mở đọc `tests/booking-basics.test.js` (dòng 33–54), kiểm tra lại 3 test mới trong `tests/weekly-booking-gaps.test.js` đối chiếu với `docs/specs/weekly-booking.md` mục 4 và 5, xác nhận không dùng ngày trùng với các test cũ, và chạy `git diff server src` để chắc chắn không sửa bất kỳ dòng nào của code sản phẩm.
- Đã xử lý và kiểm lại ra sao: Chạy lại `npm test` ở trạng thái cuối (`11/11 pass, 0 fail`) và lưu đầy đủ log đối chứng trong thư mục `evidence/`.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  1. Test `hủy các buổi còn lại từ tuần giữa giữ tuần trước và hủy từ tuần đó trở đi` canh **Spec §5.6**: gửi `POST /api/bookings` tạo chuỗi 3 tuần (`2099-07-06`, `2099-07-13`, `2099-07-20`), sau đó gửi `PATCH /api/bookings/:week2Id/cancel` kèm `{scope: 'following'}`; mong nhận `200`, tuần 1 vẫn `booked`, còn tuần 2 và tuần 3 chuyển thành `cancelled` (vẫn giữ bản ghi).
  2. Test `đặt các tuần còn trống khi trùng một phần lưu đúng các tuần trống và không ghi đè lịch chặn` canh **Spec §5.2**: đặt trước 1 lịch chặn vào `2099-08-10`, rồi gửi `POST /api/bookings` lặp 3 tuần từ `2099-08-03` kèm `{repeatWeekly: true, weeks: 3, skipConflicts: true}`; mong nhận `201`, chỉ lưu 2 buổi `2099-08-03` và `2099-08-17` cùng `seriesId` ở trạng thái `booked`, còn lịch chặn `2099-08-10` giữ nguyên.
  3. Test `khung giờ của buổi đã bị hủy được coi là trống khi đặt chuỗi lặp mới` canh **Spec §4.3**: tạo rồi hủy 1 lịch đơn vào `2099-09-14`, sau đó gửi `POST /api/bookings` lặp 3 tuần từ `2099-09-07` trùng giờ ngày `2099-09-14`; mong nhận `201` với đủ 3 ngày `2099-09-07`, `2099-09-14`, `2099-09-21` và bản ghi cũ vẫn giữ trạng thái `cancelled`.
- **Bộ test còn chưa canh điều gì?**
  - Các trường hợp biên API khác trong mục 4 và 5: số tuần ngoài phạm vi `2..12` hoặc không phải số nguyên (§4.1), thiếu tiêu đề / sai định dạng ngày (§4.2), hủy `following` khi buổi sau đã hủy lẻ trước đó (§4.4) hoặc ở buổi cuối chuỗi (§4.5), cộng 7 ngày qua giao tháng/năm/năm nhuận (§4.6), chỉ còn 1 tuần trống khi `skipConflicts: true` (§4.7), trùng toàn bộ tuần (§5.3), và kiểm tra API `/api/rooms?date=` phản ánh đúng `bookedSlots` (§5.1).
  - Toàn bộ hành vi giao diện và trải nghiệm người dùng trên trình duyệt (E2E/UI): hộp thoại xác nhận `Quay lại` (§5.4), hiển thị định dạng `DD/MM/YYYY`, nhãn `Lặp hằng tuần`, dùng thẻ thay `<table>`, màu chủ đạo `#b3121b` và hiển thị mobile không tràn ngang (§4.8, §5.7).
