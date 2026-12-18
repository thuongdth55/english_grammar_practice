const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let ALL = [];
const st = { part: "5", mode: "test", tests: new Set(), types: new Set(), count: 20, all: false, order: "seq" };

function initParts() {
  $("#part").innerHTML = Object.entries(PARTS)
    .map(([k, p]) => `<option value="${k}" ${p.ready ? "" : "disabled"}>${esc(p.label)}</option>`).join("");
  $("#part").value = st.part;
}

async function loadPart() {
  const cfg = PARTS[st.part];
  ALL = [];
  $("#msg").textContent = "Đang tải dữ liệu…";
  try {
    const r = await fetch(cfg.data);
    if (!r.ok) throw new Error(r.status);
    ALL = flatten(await r.json()).filter(q => q.answer);
    $("#msg").textContent = "";
  } catch (e) {
    $("#msg").textContent = "Không tải được " + cfg.data + ". Nếu mở file trực tiếp, hãy chạy server (python -m http.server) hoặc dùng GitHub Pages.";
  }
  st.tests.clear(); st.types.clear();
  renderChips(); update();
}

const chip = (k, v, label) =>
  `<label class="chip"><input type="checkbox" data-k="${k}" value="${esc(v)}"> ${esc(label)}</label>`;

function renderChips() {
  const tests = new Map(), types = new Map();
  ALL.forEach(q => {
    tests.set(q.test_id, (tests.get(q.test_id) || 0) + 1);
    asArr(q.type).forEach(t => types.set(t, (types.get(t) || 0) + 1));
  });
  $("#tests").innerHTML = [...tests].map(([id, n]) => chip("test", id, `Đề ${id} (${n} câu)`)).join("");
  $("#types").innerHTML = [...types].sort((a, b) => b[1] - a[1])
    .map(([t, n]) => chip("type", t, `${TYPE_VI[t] || t} (${n})`)).join("");
}

const params = () => ({
  mode: st.mode, tests: [...st.tests], types: [...st.types],
  count: st.all ? "all" : String(st.count), order: st.order
});
const matching = () => selectQuestions(ALL, { ...params(), count: "all", order: "seq" });

function update() {
  $("#boxTests").hidden = st.mode !== "test";
  $("#boxTypes").hidden = st.mode !== "type";
  const n = matching().length, want = st.all ? n : Math.min(st.count, n);
  $("#avail").textContent = n ? `Có ${n} câu phù hợp, sẽ làm ${want} câu.` : "Chưa có câu phù hợp.";
  $("#go").disabled = n === 0;
}

document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "part") { st.part = t.value; loadPart(); return; }
  if (t.name === "mode") st.mode = t.value;
  if (t.name === "order") st.order = t.value;
  if (t.id === "count") st.count = Math.max(1, parseInt(t.value, 10) || 1);
  if (t.id === "all") { st.all = t.checked; $("#count").disabled = t.checked; }
  if (t.dataset.k) {
    const set = t.dataset.k === "test" ? st.tests : st.types;
    t.checked ? set.add(t.value) : set.delete(t.value);
  }
  update();
});
document.addEventListener("input", e => {
  if (e.target.id === "count") { st.count = Math.max(1, parseInt(e.target.value, 10) || 1); update(); }
});

$("#go").onclick = () => {
  const cfg = PARTS[st.part], p = params();
  const q = { part: st.part, mode: p.mode };
  if (p.mode === "test" && p.tests.length) q.tests = p.tests.join(",");
  if (p.mode === "type" && p.types.length) q.types = p.types.join(",");
  q.count = p.count; q.order = p.order;
  location.href = cfg.page + "?" + buildQuery(q);
};

initParts();
loadPart();
