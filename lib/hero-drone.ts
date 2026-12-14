/**
 * The hero's ambient drone.
 *
 * A line-drawn drone patrols strictly inside empty canvas space in the upper
 * band of the hero, staying clear of the display lettering and the right-hand
 * navigation directory so it never overlaps clickable links or readable copy.
 *
 * pointer-events: none is enforced on the canvas, and under
 * prefers-reduced-motion: reduce all animation is disabled.
 */
const PAPER = '#f4f1e8', ACID = '#ccff00', INK = '#141619';
type Box = { x: number; y: number; w: number; h: number };

export function mountDrone(hero: HTMLElement): () => void {
  const nameEl = hero.querySelector<HTMLElement>('.hero-name > span');
  const grid = hero.querySelector<HTMLElement>('.hero-grid');
  const navEl = hero.querySelector<HTMLElement>('.hero-index');
  if (!nameEl || !grid) return () => {};

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-canvas hero-canvas-front';
  canvas.style.pointerEvents = 'none';
  canvas.setAttribute('aria-hidden', 'true');
  hero.appendChild(canvas);

  const fx = canvas.getContext('2d');
  if (!fx) { canvas.remove(); return () => {}; }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const labelFont = '500 11px ' + (getComputedStyle(hero).getPropertyValue('--font-label').trim() || 'ui-monospace, monospace');

  let W = 0, H = 0, nb: Box = { x: 0, y: 0, w: 1, h: 1 }, navBox: Box | null = null, u = 9;
  let zone: Box = { x: 0, y: 0, w: 160, h: 60 };
  let t = 1.4, last = 0, running = false, onScreen = true, raf = 0;
  const pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, trk = { x: 0, y: 0, w: 0, h: 0, init: false };
  const ptr = { x: -1e4, y: -1e4 };

  const rel = (el: Element): Box => {
    const r = el.getBoundingClientRect(), s = hero.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };

  /**
   * Compute a safe patrol rectangle in open canvas space:
   * - On desktop, sit in the open upper-right corner above the directory (or
   *   above the name if there is generous headroom), guaranteed not to overlap
   *   .hero-name or .hero-index.
   * - On narrow/mobile screens, stay in the open top-right corner above the
   *   right edge of the heading.
   */
  const computeZone = () => {
    u = Math.max(6, Math.min(10.5, W * 0.0085));
    const padX = u * 4.2;
    const padY = u * 2.8;
    const minTop = 26;

    if (navBox && navBox.x > nb.x + nb.w * 0.5 && navBox.y > minTop + padY * 2 + 28) {
      // Desktop: dedicated non-overlapping upper-right zone above the nav links
      const left = Math.max(navBox.x + padX, W * 0.56);
      const right = Math.min(W - padX - 16, navBox.x + navBox.w - padX);
      const top = minTop + padY;
      const bottom = Math.max(top + 8, navBox.y - padY - 18);
      zone = { x: left, y: top, w: Math.max(24, right - left), h: Math.max(8, bottom - top) };
    } else {
      // Compact / mobile: neat upper-right corner clear of the "Hi, I'm" + name
      const top = minTop + padY;
      const right = W - padX - 12;
      const left = Math.max(nb.x + nb.w * 0.62, right - Math.min(140, W * 0.3));
      const bottom = Math.max(top + 6, Math.min(nb.y - padY - 6, top + 28));
      zone = { x: Math.min(left, right), y: top, w: Math.max(12, right - left), h: Math.max(6, bottom - top) };
    }
  };

  const size = () => {
    const dpr = Math.min(2, devicePixelRatio || 1), r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    fx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nb = rel(nameEl);
    navBox = navEl ? rel(navEl) : null;
    computeZone();
    if (!trk.init) {
      pos.x = zone.x + zone.w * 0.5;
      pos.y = zone.y + zone.h * 0.5;
    }
    if (!running) draw();
  };

  const path = (time: number) => {
    const cx = zone.x + zone.w * 0.5;
    const cy = zone.y + zone.h * 0.5;
    const ax = zone.w * 0.42;
    const ay = zone.h * 0.42;
    return {
      x: cx + ax * Math.sin(time * 0.42) + ax * 0.12 * Math.sin(time * 1.13 + 0.6),
      y: cy + ay * Math.sin(time * 0.71 + 1.0),
    };
  };

  const drawDrone = (c: CanvasRenderingContext2D, x: number, y: number, tilt: number, ph: number) => {
    c.save(); c.translate(x, y); c.rotate(tilt);
    c.lineWidth = 1.6; c.strokeStyle = PAPER; c.lineCap = 'round';
    const arms = [[-2.1, -1.1], [2.1, -1.1], [-2.1, 1.1], [2.1, 1.1]];
    c.beginPath();
    for (const [ax, ay] of arms) { c.moveTo(0, 0); c.lineTo(ax * u, ay * u * 0.55); }
    c.stroke();
    for (const [ax, ay] of arms) {
      const px = ax * u, py = ay * u * 0.55 - u * 0.35, a = ph * (ax > 0 ? 1 : -1);
      c.beginPath(); c.moveTo(px, py + u * 0.35); c.lineTo(px, py); c.stroke();
      c.beginPath(); c.ellipse(px, py, u * 1.05, u * 0.24, 0, 0, Math.PI * 2); c.stroke();
      c.beginPath();
      c.moveTo(px + Math.cos(a) * u * 1.05, py + Math.sin(a) * u * 0.24);
      c.lineTo(px - Math.cos(a) * u * 1.05, py - Math.sin(a) * u * 0.24);
      c.stroke();
    }
    c.fillStyle = INK; c.beginPath(); c.rect(-u * 0.85, -u * 0.42, u * 1.7, u * 0.84); c.fill(); c.stroke();
    c.fillStyle = ACID; c.beginPath(); c.arc(u * 0.45, u * 0.05, u * 0.14, 0, Math.PI * 2); c.fill();
    c.restore();
  };

  const chip = (text: string, x: number, y: number, col: string) => {
    fx.save(); fx.font = labelFont;
    const lw = fx.measureText(text).width + 10;
    const lx = Math.max(4, Math.min(W - lw - 4, x));
    let ly = y - 17; if (ly < 4) ly = y + 2;
    fx.fillStyle = col; fx.fillRect(lx, ly, lw, 16);
    fx.fillStyle = INK; fx.fillText(text, lx + 5, ly + 12);
    fx.restore();
  };

  function draw() {
    fx.clearRect(0, 0, W, H);
    if (W < 420 || H < 240) return;

    if (reduce.matches) {
      pos.x = zone.x + zone.w * 0.5;
      pos.y = zone.y + zone.h * 0.5;
    }

    const hw = u * 3.3, hh = u * 1.7;
    const tilt = reduce.matches ? 0 : Math.max(-0.22, Math.min(0.22, vel.x * 0.001));
    drawDrone(fx, pos.x, pos.y, tilt, reduce.matches ? 0.5 : t * 36);

    const tx = pos.x - hw, ty = pos.y - hh, tw = hw * 2, th = hh * 2;
    if (!trk.init) Object.assign(trk, { x: tx, y: ty, w: tw, h: th, init: true });
    const k = reduce.matches ? 1 : 0.2;
    trk.x += (tx - trk.x) * k; trk.y += (ty - trk.y) * k;
    trk.w += (tw - trk.w) * k; trk.h += (th - trk.h) * k;

    const near = !reduce.matches && Math.hypot(ptr.x - pos.x, ptr.y - pos.y) < Math.max(60, hw * 1.6);
    const locked = near || reduce.matches;
    const conf = (0.91 + 0.05 * Math.sin(t * 2.1)).toFixed(2);

    fx.save();
    fx.strokeStyle = locked ? PAPER : ACID;
    fx.lineWidth = 1.3;
    fx.setLineDash(locked ? [] : [5, 4]);
    fx.strokeRect(trk.x, trk.y, trk.w, trk.h);
    fx.restore();

    chip(`drone ${conf}${near ? ' · tracking' : ''}`, trk.x - 0.7, trk.y, locked ? PAPER : ACID);
  }

  const frame = (now: number) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    t += dt;
    const tgt = path(t);
    const k = 28, c = 2 * Math.sqrt(k);
    vel.x += (k * (tgt.x - pos.x) - c * vel.x) * dt;
    vel.y += (k * (tgt.y - pos.y) - c * vel.y) * dt;
    pos.x = Math.max(zone.x, Math.min(zone.x + zone.w, pos.x + vel.x * dt));
    pos.y = Math.max(zone.y, Math.min(zone.y + zone.h, pos.y + vel.y * dt));
    draw();
    raf = requestAnimationFrame(frame);
  };

  const update = () => {
    const sheet = hero.nextElementSibling;
    const covered = !!sheet && sheet.getBoundingClientRect().top < H * 0.15;
    const should = onScreen && !covered && !document.hidden && !reduce.matches;
    if (should && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!should && running) { running = false; cancelAnimationFrame(raf); }
    if (!should && onScreen) draw();
  };

  const ac = new AbortController(), on = { signal: ac.signal }, passive = { signal: ac.signal, passive: true };
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; }, passive);
  hero.addEventListener('pointerleave', () => { ptr.x = ptr.y = -1e4; }, on);
  nameEl.addEventListener('animationend', size, on);
  document.addEventListener('visibilitychange', update, on);
  addEventListener('scroll', update, passive);
  reduce.addEventListener('change', () => { size(); update(); }, on);
  const ro = new ResizeObserver(size); ro.observe(hero);
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }); io.observe(hero);
  document.fonts?.ready.then(() => { if (!ac.signal.aborted) size(); });

  size();
  update();

  return () => { running = false; cancelAnimationFrame(raf); ac.abort(); ro.disconnect(); io.disconnect(); canvas.remove(); };
}
