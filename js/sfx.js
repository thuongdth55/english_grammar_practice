/* Phát file âm thanh (wav/mp3) có sẵn trong project, ví dụ tiếng nổ "boom" và kèn fanfare cho các hộp thoại. */
const SFX = (() => {
  const cache = {};
  let current = null;
  const get = src => cache[src] || (cache[src] = Object.assign(new Audio(src), { preload: "auto" }));
  return {
    get,
    preload: list => list.forEach(get),
    play(src) { const a = get(src); current = a; a.currentTime = 0; return a.play(); },
    stop() {
      if (current) { current.pause(); current.currentTime = 0; current.onended = null; current = null; }
      TTS.stop();
    }
  };
})();
