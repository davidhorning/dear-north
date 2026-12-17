// Pointer-event drag/drop with tap detection. Mouse and touch behave identically.
export const HIT_SLOP = 24;

// bins: [{ id, el }]. Returns the id of the bin under (x, y), using a slop margin; nearest centre wins.
export function hitBin(x, y, bins, slop = HIT_SLOP) {
  let best = null, bestD = Infinity;
  for (const b of bins) {
    const r = b.el.getBoundingClientRect();
    if (x >= r.left - slop && x <= r.right + slop && y >= r.top - slop && y <= r.bottom + slop) {
      const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      if (d < bestD) { bestD = d; best = b.id; }
    }
  }
  return best;
}

// opts: { getBins, canDrag, onLift, onBlocked, onTap, onHover(binId|null), onDrop(binId|null) }
export function enableDrag(el, opts) {
  el.style.touchAction = "none";
  let st = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const apply = () => {
    el._pos = { x: st.dx, y: st.dy };
    el.style.transform = `translate(${st.dx}px,${st.dy}px) rotate(${st.tilt}deg)`;
  };
  const down = (e) => {
    if (st || (e.pointerType === "mouse" && e.button !== 0)) return;
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    st = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, lx: e.clientX, lt: performance.now(), tilt: 0, moved: false, drag: false, hover: null };
    e.preventDefault();
  };
  const move = (e) => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.x0, dy = e.clientY - st.y0;
    if (!st.moved && Math.hypot(dx, dy) > 8) {
      st.moved = true;
      if (opts.canDrag && !opts.canDrag()) { st.blocked = true; opts.onBlocked && opts.onBlocked(); }
      else { st.drag = true; el.classList.add("dragging"); el.style.transition = "none"; opts.onLift && opts.onLift(); }
    }
    if (!st.drag) return;
    const now = performance.now();
    const vx = (e.clientX - st.lx) / Math.max(1, now - st.lt);
    st.lx = e.clientX; st.lt = now;
    st.tilt += (clamp(vx * 12, -8, 8) - st.tilt) * 0.3;
    st.dx = dx; st.dy = dy;
    apply();
    const hover = hitBin(e.clientX, e.clientY, opts.getBins());
    if (hover !== st.hover) { st.hover = hover; opts.onHover && opts.onHover(hover); }
    e.preventDefault();
  };
  const end = (e, cancelled) => {
    if (!st || e.pointerId !== st.id) return;
    const s = st; st = null;
    try { el.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    el.classList.remove("dragging");
    if (s.drag) {
      opts.onHover && opts.onHover(null);
      opts.onDrop && opts.onDrop(cancelled ? null : hitBin(e.clientX, e.clientY, opts.getBins()));
    } else if (!s.moved && !cancelled) {
      opts.onTap && opts.onTap();
    }
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", (e) => end(e, false));
  el.addEventListener("pointercancel", (e) => end(e, true));
  el.addEventListener("contextmenu", (e) => e.preventDefault());
}
