/* Đọc văn bản bằng Web Speech API. Mỗi đoạn được gắn nhãn ngôn ngữ ("vi" hoặc "en") và đọc bằng giọng đúng ngôn ngữ đó,
   không bao giờ dùng giọng Anh để đọc tiếng Việt hay ngược lại. Nếu máy thiếu giọng của một ngôn ngữ, đoạn đó bị bỏ qua. */
const TTS = (() => {
  const ok = "speechSynthesis" in window;
  if (ok) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; }
  const norm = v => v.lang.toLowerCase().replace("_", "-");
  const PREF = { vi: /natural|online|google|linh|hoaimy|namminh/i, en: /natural|online|google|samantha|aria|jenny|ava|allison|zira/i };

  function pick(l) {
    const all = speechSynthesis.getVoices().filter(v => norm(v).startsWith(l));
    if (!all.length) return null;
    const us = l === "en" ? all.filter(v => norm(v) === "en-us") : all;
    const pool = us.length ? us : all;
    return pool.find(v => PREF[l].test(v.name)) || pool[0];
  }

  let timer = null;
  return {
    supported: ok,
    hasVi: () => ok && !!pick("vi"),
    speak(parts) {
      if (!ok) return;
      speechSynthesis.cancel(); clearTimeout(timer);
      timer = setTimeout(() => {
        const voice = { vi: pick("vi"), en: pick("en") };
        parts.forEach(p => {
          const v = voice[p.l], t = p.t && p.t.trim();
          if (!v || !t) return;
          const u = new SpeechSynthesisUtterance(t);
          u.voice = v; u.lang = v.lang; u.rate = p.rate || (p.l === "vi" ? 1 : 0.95); u.pitch = p.pitch ?? 1; u.volume = p.vol ?? 1;
          speechSynthesis.speak(u);
        });
      }, 80);
    },
    stop() { if (ok) { clearTimeout(timer); speechSynthesis.cancel(); } },
    busy: () => ok && (speechSynthesis.speaking || speechSynthesis.pending)
  };
})();
