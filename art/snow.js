// Dear North - art/snow.js (owner: C)
// Canvas snow (3 depth layers) + optional aurora ribbons. Pauses when the page is hidden.

const AURORA = "127,209,185"; // --aurora #7FD1B9

export function startSnow(canvas, { density = 60, aurora = false } = {}) {
  if (!canvas || !canvas.getContext) return { stop() {}, setAurora() {}, setPaused() {} };
  const ctx = canvas.getContext("2d");
  if (!ctx) return { stop() {}, setAurora() {}, setPaused() {} };

  let W = 0, H = 0, dpr = 1, raf = 0, last = 0, t = 0, stopped = false, userPaused = false;
  let auroraWant = !!aurora, auroraAmt = aurora ? 1 : 0;
  let flakes = [];
  let grads = [];

  const LAYERS = [
    { share: 0.45, r: [0.9, 1.5], v: [14, 24], a: 0.5 },   // far
    { share: 0.35, r: [1.5, 2.3], v: [26, 40], a: 0.75 },  // mid
    { share: 0.2, r: [2.4, 3.4], v: [48, 70], a: 0.95 },   // near
  ];

  function seedFlakes() {
    flakes = [];
    LAYERS.forEach((L, li) => {
      const n = Math.round(density * L.share);
      for (let i = 0; i < n; i++) {
        flakes.push({
          l: li, x: Math.random() * W, y: Math.random() * H,
          r: L.r[0] + Math.random() * (L.r[1] - L.r[0]),
          v: L.v[0] + Math.random() * (L.v[1] - L.v[0]),
          ph: Math.random() * 6.283, sw: 6 + Math.random() * 14, f: 0.4 + Math.random() * 0.8,
        });
      }
    });
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || canvas.width || 390, h = canvas.clientHeight || canvas.height || 844;
    if (w === W && h === H && canvas.width === Math.round(w * dpr)) return;
    W = w; H = h;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedFlakes();
    const mk = (y0, y1, a) => {
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, `rgba(${AURORA},0)`); g.addColorStop(0.45, `rgba(${AURORA},${a})`);
      g.addColorStop(1, `rgba(${AURORA},0)`); return g;
    };
    grads = [mk(H * 0.02, H * 0.34, 0.34), mk(H * 0.08, H * 0.42, 0.26), mk(H * 0.14, H * 0.5, 0.2)];
  }

  function drawAurora() {
    if (auroraAmt <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = auroraAmt;
    for (let b = 0; b < 3; b++) {
      const base = H * (0.12 + b * 0.075), amp = H * (0.04 + b * 0.012), th = H * (0.2 + b * 0.03);
      ctx.beginPath();
      const step = Math.max(14, W / 24);
      for (let x = 0; x <= W + step; x += step) {
        const y = base + Math.sin(x * 0.011 + t * (0.22 + b * 0.07) + b * 2) * amp + Math.sin(x * 0.023 - t * 0.17 + b) * amp * 0.45;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      for (let x = W + step; x >= 0; x -= step) {
        const y = base + th + Math.sin(x * 0.009 + t * (0.18 + b * 0.05) + b * 1.3) * amp * 0.8;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = grads[b];
      ctx.fill();
    }
    ctx.restore();
  }

  function frame(now) {
    raf = 0;
    if (stopped) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
    ctx.clearRect(0, 0, W, H);
    auroraAmt += ((auroraWant ? 1 : 0) - auroraAmt) * Math.min(1, dt * 1.5);
    drawAurora();
    for (let li = 0; li < LAYERS.length; li++) {
      ctx.fillStyle = `rgba(253,251,247,${LAYERS[li].a})`;
      ctx.beginPath();
      for (const f of flakes) {
        if (f.l !== li) continue;
        f.y += f.v * dt;
        const x = f.x + Math.sin(t * f.f + f.ph) * f.sw;
        if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
        ctx.moveTo(x + f.r, f.y);
        ctx.arc(x, f.y, f.r, 0, 6.2832);
      }
      ctx.fill();
    }
    schedule();
  }

  function running() { return !stopped && !userPaused && !document.hidden; }
  function schedule() { if (!raf && running()) raf = requestAnimationFrame(frame); }
  function onVis() { if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; } else { last = 0; schedule(); } }
  function onResize() { resize(); }

  resize();
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);
  schedule();

  return {
    stop() {
      stopped = true; if (raf) cancelAnimationFrame(raf); raf = 0;
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      try { ctx.clearRect(0, 0, W, H); } catch (e) { /* ignore */ }
    },
    setAurora(on) { auroraWant = !!on; schedule(); },
    setPaused(p) { userPaused = !!p; if (userPaused) { if (raf) cancelAnimationFrame(raf); raf = 0; } else { last = 0; schedule(); } },
  };
}
