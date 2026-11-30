// Interactive dot field behind the hero: a slow wave, "packets" running along
// rows and columns, and dots that light up and part around the pointer.
import { useEffect, useRef } from "react";

const GAP = 26;
const RADIUS = 170;
const BASE = [120, 132, 200]; // idle dot color
const HOT = [110, 231, 214]; // near pointer / packets

export default function HeroCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, cols = 0, rows = 0, raf = 0;
    let onScreen = true;
    const mouse = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 };
    let packets = [];

    const spawn = () => {
      const horizontal = Math.random() < 0.6;
      return {
        horizontal,
        lane: Math.floor(Math.random() * (horizontal ? rows : cols)),
        pos: -80,
        speed: 1.6 + Math.random() * 2.2,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / GAP) + 1;
      rows = Math.ceil(h / GAP) + 1;
      packets = Array.from({ length: 5 }, spawn);
      if (reduce) draw(0);
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.14;
      mouse.y += (mouse.ty - mouse.y) * 0.14;

      if (!reduce) {
        for (const p of packets) {
          p.pos += p.speed;
          if (p.pos > (p.horizontal ? w : h) + 80) Object.assign(p, spawn());
        }
      }

      const ox = (w - (cols - 1) * GAP) / 2;
      const oy = (h - (rows - 1) * GAP) / 2;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          let x = ox + i * GAP;
          let y = oy + j * GAP;

          const wave = (Math.sin(i * 0.22 + t * 0.0007) * Math.cos(j * 0.27 + t * 0.0005) + 1) / 2;

          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const near = dist < RADIUS ? 1 - dist / RADIUS : 0;
          if (near) {
            x += (dx / dist) * near * 14;
            y += (dy / dist) * near * 14;
          }

          let pk = 0;
          for (const p of packets) {
            if (p.horizontal ? p.lane !== j : p.lane !== i) continue;
            const behind = p.pos - (p.horizontal ? x : y);
            if (behind >= 0 && behind < 140) pk = Math.max(pk, 1 - behind / 140);
          }

          const heat = Math.min(1, near * 1.2 + pk);
          const size = 1.1 + wave * 0.9 + heat * 2.2;
          const alpha = 0.15 + wave * 0.3 + heat * 0.65;
          const r = BASE[0] + (HOT[0] - BASE[0]) * heat;
          const g = BASE[1] + (HOT[1] - BASE[1]) * heat;
          const b = BASE[2] + (HOT[2] - BASE[2]) * heat;
          ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${alpha.toFixed(2)})`;
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
    };

    const loop = (t) => {
      raf = 0;
      if (!onScreen || document.hidden) return;
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!reduce && !raf && onScreen && !document.hidden) raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.tx = mouse.ty = -1e4;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      start();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", start);
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      // pointerleave doesn't fire on document; the root element gets it when the mouse leaves the window
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", start);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}
