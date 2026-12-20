# Cập nhật dữ liệu địa chỉ Việt Nam

Bộ dữ liệu giao diện lấy từ **Địa Chỉ Việt** (CC BY 4.0), phản ánh các văn bản có hiệu lực đến 20/09/2026; dữ liệu được dựng ngày 02/11/2026.

Nguồn và ghi công: <https://diachiviet.com/du-lieu-mo/> — dữ liệu mở đơn vị hành chính, giấy phép CC BY 4.0. Bản gốc: <https://github.com/HuyChuong/vietnam-administrative-units>.

- `tinh.json`: 34 tỉnh/thành phố.
- `xa.json`: 3.321 xã, phường, đặc khu.
- Cấu trúc địa chỉ hiện hành gồm 2 cấp hành chính; không còn cấp quận/huyện trong bộ chọn.
- `data.json` của `dvhcvn/data` giữ cấu trúc ba cấp 63 tỉnh/thành cũ, nên không dùng để xây dựng danh sách đơn vị hiện hành.

Dữ liệu JSON giữ nguyên metadata nguồn/giấy phép. Cập nhật từ upstream cần kiểm tra số bản ghi, metadata và tương thích cấu trúc trước khi thay thế.
