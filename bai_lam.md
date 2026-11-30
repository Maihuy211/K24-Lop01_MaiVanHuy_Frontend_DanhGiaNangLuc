# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:**Mai Van Huy
- **Lớp:**Cntt1
- **Link repository:**
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm bằng lệnh `npm run api:cham` (request có từ khoá bắt đầu bằng "noi" trễ 2,5 giây; request khác trễ 0,1 giây).
2. Mở trang `/products` dùng hook `useProductSearch_ai.js`.
3. Gõ từ khoá "noi" vào ô tìm kiếm (`search-input`) và đợi request `q=noi` được gửi đi.
4. Ngay sau khi request `q=noi` được gửi (trước 2,5 giây), xoá và gõ nhanh từ khoá "dao" vào ô tìm kiếm để gửi request `q=dao`.
```

Kết quả hiển thị:

```text
Ban đầu bảng hiển thị các sản phẩm khớp với "dao" (sau 0,1 giây), nhưng khoảng 2,4 giây sau bảng tự động bị ghi đè lại bằng danh sách sản phẩm của từ khoá "noi", dù ô tìm kiếm vẫn đang là "dao".
```

Kết quả đúng:

```text
Bảng phải luôn hiển thị danh sách sản phẩm khớp với từ khoá mới nhất đang có trong ô tìm kiếm ("dao"), không bị kết quả của request cũ ("noi") ghi đè.
```

#### b) Vì sao hook hiển thị sai

`useProductSearch_ai.js` không huỷ request cũ bằng `AbortController` và không kiểm tra xem response trả về có thuộc lần gọi mới nhất hay không (lỗi race condition). Khi request cũ (`q=noi`) có độ trễ lớn hơn request mới (`q=dao`), request cũ hoàn thành sau nên gọi `setData` và `setTotal` ghi đè lên dữ liệu của request mới.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Hoàn thiện các phần còn thiếu theo đề bài trong `src/hooks/useProductSearch.js` và `src/hooks/useDebounce.js` | Dùng `AbortController` + cờ `cancelled` trong `useEffect` để huỷ request cũ khi `q, category, status, page` thay đổi (`src/hooks/useProductSearch.js`), kết hợp `useDebounce` 450 ms (`src/hooks/useDebounce.js`) | Sửa | Bổ sung kiểm tra `axios.isCancel(err)` và cờ `cancelled` trong `finally` để request bị huỷ không tắt trạng thái `loading` của request mới | Chạy `npm run api:cham`, gõ `"noi"` rồi đổi nhanh sang `"dao"`: request `"noi"` bị abort, bảng chỉ hiển thị kết quả `"dao"` |
| 2 | Đồng bộ từ khoá, bộ lọc và số trang lên URL bằng `useSearchParams` trong `src/pages/ProductPage.jsx` | Đọc `q, category, status, page` từ `useSearchParams`, cập nhật URL khi đổi bộ lọc hoặc trang, đồng bộ lại input khi Back/Forward (`src/pages/ProductPage.jsx`) | Sửa | Thêm điều kiện `searchInput === debouncedSearch` trước khi ghi URL để tránh `debouncedSearch` cũ ghi đè URL khi người dùng bấm Back/Forward | Mở trực tiếp `/products?q=dao&category=knife&status=active&page=2` và bấm Back/Forward: ô tìm kiếm, bộ lọc và danh sách cập nhật đúng theo URL |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng:** Dùng `.trim()` trước khi đồng bộ lên URL và gửi tham số `q` lên API, tránh gửi request lọc theo chuỗi toàn khoảng trắng.
- **Số trang trên URL không hợp lệ (`page=-3`, `page=abc`, `page=999`):** Khi đọc `page` từ URL, nếu không phải số nguyên dương thì chuẩn hoá về `1`. Nếu `total > 0` và `page > totalPages`, tự động chuyển về `totalPages` bằng `setSearchParams(..., { replace: true })`.
