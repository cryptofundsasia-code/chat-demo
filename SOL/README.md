# SOL 1.1.1 · Tiện ích miễn phí do Long Ngo phát triển

Giải nén ZIP vào thư mục cố định. Trên Chrome máy tính, mở chrome://extensions, bật Chế độ dành cho nhà phát triển, nhấn Tải tiện ích đã giải nén và chọn thư mục SOL chứa manifest.json. Ghim SOL và nhấn biểu tượng để mở trang chat. Không cần npm hay máy chủ riêng.

## Cấu hình

- Mặc định dùng https://api-a6api.asia/v1 và gpt-6.2-sol theo ví dụ người dùng cung cấp. Đây là dịch vụ bên thứ ba. Chưa xác minh mô hình phía sau hoặc tình trạng chương trình miễn phí.
- Nhập khóa trong Cấu hình API. Chọn Lưu cấu hình để bắt đầu hoặc Lưu và thử để gửi một yêu cầu ngắn. Lượt thử cũng có thể tiêu hao hạn mức. Không dán khóa vào hội thoại.
- Để đổi dịch vụ, nhập URL HTTPS tương thích OpenAI Chat Completions, mã mô hình và khóa riêng. Tiện ích tự nối /chat/completions. Chỉ cấp quyền cho máy chủ tin cậy. Có thể thu hồi quyền trong phần Chi tiết tiện ích của Chrome.
- Mặc định nhận JSON. Bật SSE nếu nhà cung cấp hỗ trợ. Chỉ nhận văn bản, không chạy mã trong câu trả lời. Dừng sẽ ngắt kết nối phía trình duyệt. Tạo lại thay thế câu trả lời gần nhất khi thành công.
- 401 thường liên quan đến khóa. Với 403, kiểm tra danh sách mô hình miễn phí hiện hành. Với 429, kiểm tra hạn mức và tốc độ gửi. Không tự động thử lại.
- Mốc 100 yêu cầu thành công, 300 lần thử và 10 triệu token mỗi ngày lấy từ mô tả gói Free. Thống kê chỉ tính địa chỉ A6API mặc định trên tiện ích này, gộp các khóa. Số lần thử gồm cả lỗi mạng. Token chỉ cộng khi nhận được usage.total_tokens. Xem tài khoản nhà cung cấp để biết hạn mức thực tế và thưởng.

## Dữ liệu

Khóa lưu bằng chrome.storage.session. Xóa khóa trong cấu hình hoặc nhập lại khi bắt đầu phiên mới. Lịch sử và chỉ dẫn hệ thống lưu cục bộ dạng văn bản, không mã hóa. Mỗi lượt gửi gồm toàn bộ hội thoại đang chọn và chỉ dẫn hệ thống tới địa chỉ đã lưu. Đổi địa chỉ sẽ tách lịch sử theo địa chỉ. Không đưa bí mật vào chỉ dẫn. Dùng một tab SOL để tránh ghi đè dữ liệu. Lưu .txt trước khi gỡ tiện ích.

Thiết kế tham khảo https://github.com/cryptofundsasia-code/chat-demo. Bản viết riêng bằng JavaScript và Manifest V3, thu gọn cho API văn bản.

## Cập nhật và sửa lỗi 403

Đóng tab SOL, giải nén đè các tệp vào đúng thư mục đã cài rồi nhấn Tải lại trong chrome://extensions. Mở lại SOL, nhập khóa và chọn Lưu và thử một lần. Mỗi lần thất bại cũng có thể trừ lượt thử.

Nếu gặp `free_token_checkin_required`, đăng nhập [A6API](https://a6api.ai/) bằng tài khoản đã cấp khóa, mở 免费Token và chọn 打卡 (điểm danh). Sau khi thành công, chọn **Đã điểm danh · Gửi lại** trong chat hoặc **Lưu và thử** trong cấu hình. Ngày mới bắt đầu lúc 23:00 giờ Việt Nam. SOL không tự điểm danh hoặc tự gửi lại.

Nếu có mã free_token_model_not_free, kiểm tra danh sách Free đang mở trong tài khoản A6API. Sao chép chính xác một mã đang được phép vào Mã mô hình, tắt SSE và thử lại. Nếu không còn chương trình nào, chờ nhà cung cấp mở lại. Nếu chỉ thấy 403 chung, kiểm tra quyền tài khoản với nhà cung cấp. Không gửi khóa hoặc ảnh có khóa khi yêu cầu hỗ trợ.
