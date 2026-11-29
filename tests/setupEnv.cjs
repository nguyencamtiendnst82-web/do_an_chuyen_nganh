// Chạy trước mọi file test: luôn ép NODE_ENV=test dù terminal đang đặt giá trị khác
// (ví dụ đã `set NODE_ENV=development`), vì nhiều đoạn code và test dựa vào giá trị này.
process.env.NODE_ENV = 'test';
