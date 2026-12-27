const COLORS = ['#2563eb', '#9b47c6', '#f5b301', '#2e9e6b', '#e5484d'];
const DURATION = 2200;
const GRAVITY = 1100; // px per second squared

/** One burst over the page. Does nothing when the user prefers reduced motion. */
export function launchConfetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = innerWidth;
  const height = innerHeight;
  const scale = devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.className = 'confetti';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  ctx.scale(scale, scale);

  const spread = Math.min(width, 1100);
  const pieces = Array.from({ length: 140 }, (_, i) => ({
    x: width / 2,
    y: height * 0.45,
    vx: (Math.random() - 0.5) * spread,
    vy: -250 - Math.random() * 600,
    size: 6 + Math.random() * 6,
    spin: (Math.random() - 0.5) * 14,
    color: COLORS[i % COLORS.length],
  }));

  const start = performance.now();
  function frame(now) {
    const elapsed = Math.max(0, now - start);
    if (elapsed >= DURATION) {
      canvas.remove();
      return;
    }
    const t = elapsed / 1000;
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = Math.min(1, (DURATION - elapsed) / 500);
    for (const p of pieces) {
      ctx.save();
      ctx.translate(p.x + p.vx * t, p.y + p.vy * t + (GRAVITY * t * t) / 2);
      ctx.rotate(p.spin * t);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
