# TOEIC practice

Cấu trúc:
- `index.html` – chọn Part, theo đề / theo dạng câu, số câu, lần lượt / ngẫu nhiên
- `interactive_part_5_practice.html` – trang luyện Part 5, đọc tham số từ URL
- `css/` – common.css (biến màu, nút), index.css, practice.css
- `js/` – params.js (cấu hình Part, đọc/ghi tham số URL, lọc câu), index.js, practice.js
- `data/part5.json` – dữ liệu `[ { test_id, questions: [...] } ]`

URL mẫu: `interactive_part_5_practice.html?part=5&mode=type&types=preposition,word_form&count=20&order=random`
- `mode`: `test` (theo đề, dùng `tests=1,2`) hoặc `type` (theo dạng, dùng `types=...`)
- `count`: số câu hoặc `all`; `order`: `seq` hoặc `random`

Chạy thử cục bộ (fetch JSON không chạy được khi mở file://): `python -m http.server` rồi mở http://localhost:8000
Deploy: GitHub Pages (Settings → Pages → branch main, root).

Thêm Part mới: khai báo trong `PARTS` ở `js/params.js` (đặt `ready:true`), thêm `data/partX.json` và trang `interactive_part_X_practice.html`.
