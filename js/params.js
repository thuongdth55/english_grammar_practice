/* Cấu hình chung cho index.html và các trang luyện tập.
   Thêm Part mới: khai báo trong PARTS (ready:true), tạo data/partX.json và trang interactive_part_X_practice.html. */
const PARTS = {
  5: { label: "Part 5 – Điền từ vào câu", data: "data/part5.json", page: "interactive_part_5_practice.html", ready: true },
  6: { label: "Part 6 – Điền từ vào đoạn văn (sắp có)", ready: false },
  7: { label: "Part 7 – Đọc hiểu (sắp có)", ready: false }
};

const TYPE_VI = {
  word_form: "Dạng từ", verb_tense: "Thì của động từ", subject_verb_agreement: "Hòa hợp chủ ngữ – động từ",
  pronoun: "Đại từ", preposition: "Giới từ", conjunction: "Liên từ", relative_clause: "Mệnh đề quan hệ",
  conditional: "Câu điều kiện", passive_voice: "Câu bị động", infinitive_gerund: "To V / V-ing",
  comparison: "So sánh", sentence_structure: "Cấu trúc câu", determiner_quantifier: "Từ hạn định / lượng từ",
  parallel_structure: "Cấu trúc song song", vocabulary: "Từ vựng", collocation: "Cụm từ cố định",
  phrasal_verb: "Cụm động từ", contextual_vocabulary: "Từ vựng theo ngữ cảnh"
};

const asArr = x => Array.isArray(x) ? x : (x ? [x] : []);

/* Đọc tham số từ URL: ?part=5&mode=test&tests=1,2&types=word_form&count=20&order=random */
function getParams() {
  const u = new URLSearchParams(location.search), list = k => (u.get(k) || "").split(",").filter(Boolean);
  return {
    part: u.get("part") || "5",
    mode: u.get("mode") || "test",      // test = theo đề, type = theo dạng câu
    tests: list("tests"),
    types: list("types"),
    count: u.get("count") || "all",     // số câu hoặc "all"
    order: u.get("order") || "seq"      // seq = lần lượt, random = ngẫu nhiên
  };
}

/* Tạo query string giữ nguyên dấu phẩy để URL dễ đọc */
function buildQuery(o) {
  return Object.entries(o).filter(([, v]) => v !== "" && v != null)
    .map(([k, v]) => k + "=" + String(v).split(",").map(encodeURIComponent).join(",")).join("&");
}

/* File JSON [{test_id, questions:[...]}] -> danh sách phẳng; id đổi thành "test_id-id" để không trùng giữa các đề */
function flatten(data) {
  const out = [];
  (Array.isArray(data) ? data : [data]).forEach(t => (t.questions || []).forEach(q =>
    out.push({ ...q, rawId: q.id, id: t.test_id + "-" + q.id, test_id: t.test_id })));
  return out;
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* Lọc theo đề/dạng, sắp xếp lần lượt hoặc ngẫu nhiên, rồi cắt theo số câu. Bỏ qua câu chưa có đáp án. */
function selectQuestions(all, p) {
  let r = all.filter(q => q.answer);
  if (p.mode === "test" && p.tests.length) r = r.filter(q => p.tests.includes(String(q.test_id)));
  if (p.mode === "type" && p.types.length) r = r.filter(q => asArr(q.type).some(t => p.types.includes(t)));
  if (p.order === "random") shuffle(r);
  const n = parseInt(p.count, 10);
  return n > 0 ? r.slice(0, n) : r;
}

/* Tải và đọc file dữ liệu của một Part; báo lỗi cụ thể (404, JSON sai cú pháp, sai cấu trúc) */
async function loadPartData(cfg) {
  const url = new URL(cfg.data, location.href).href;
  let r;
  try { r = await fetch(url, { cache: "no-store" }); }
  catch (e) { throw new Error("Không kết nối được tới " + url + " (nếu mở bằng file:// hãy chạy server)."); }
  if (!r.ok) throw new Error("HTTP " + r.status + " khi tải " + url + ". Kiểm tra tên file, thư mục và chữ hoa/thường.");
  const text = (await r.text()).replace(/^\uFEFF/, "");
  let data;
  try { data = JSON.parse(text); }
  catch (e) { throw new Error("File " + cfg.data + " có lỗi cú pháp JSON: " + e.message); }
  try { return flatten(data); }
  catch (e) { throw new Error("Dữ liệu " + cfg.data + " sai cấu trúc: " + e.message); }
}
