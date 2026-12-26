"use client";
import { useEffect, useRef } from "react";

export default function NeuralScene() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0, time = 0, visible = true;
    let pointerX = 0, pointerY = 0;
    const points = Array.from({ length: 100 }, (_, i) => {
      const y = 1 - i / 99 * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(theta) * radius, y, Math.sin(theta) * radius];
    });
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width; height = bounds.height;
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = width * dpr; canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const move = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); pointerX = (e.clientX - b.left) / b.width - .5; pointerY = (e.clientY - b.top) / b.height - .5; };
    const observer = new ResizeObserver(resize); observer.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); intersection.observe(canvas);
    canvas.addEventListener("pointermove", move);
    const draw = () => {
      if (visible) {
        if (!reduced.matches) time += .004;
        ctx.clearRect(0, 0, width, height);
        const angle = time + pointerX * .55 + window.scrollY * .00025;
        const tilt = .2 + pointerY * .35;
        const size = Math.min(width, height) * .31;
        const dark = document.documentElement.dataset.theme !== "light";
        const rgb = dark ? "0,255,190" : "0,115,92";
        const projected = points.map(([x, y, z]) => {
          const xx = x * Math.cos(angle) - z * Math.sin(angle);
          const zz = x * Math.sin(angle) + z * Math.cos(angle);
          const yy = y * Math.cos(tilt) - zz * Math.sin(tilt);
          const depth = y * Math.sin(tilt) + zz * Math.cos(tilt);
          const perspective = 3 / (3 - depth);
          return { x: width / 2 + xx * size * perspective, y: height / 2 + yy * size * perspective, z: depth };
        });
        for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
          const distance = Math.hypot(...points[i].map((v, k) => v - points[j][k]));
          if (distance > .39) continue;
          const a = projected[i], b = projected[j];
          ctx.strokeStyle = `rgba(${rgb},${.08 + (a.z + b.z + 2) * .065})`;
          ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        projected.sort((a,b) => a.z-b.z).forEach(p => {
          ctx.fillStyle = `rgba(${rgb},${.35 + (p.z+1)*.3})`;
          ctx.shadowColor = `rgb(${rgb})`; ctx.shadowBlur = p.z > .4 ? 12 : 0;
          ctx.beginPath(); ctx.arc(p.x,p.y,1.3+(p.z+1)*1.1,0,Math.PI*2);ctx.fill();
        });
        ctx.shadowBlur = 0;
      }
      frame = requestAnimationFrame(draw);
    };
    resize(); draw();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect(); canvas.removeEventListener("pointermove",move); };
  }, []);
  return <canvas ref={ref} className="neural-canvas" aria-label="Interactive rotating three dimensional network" role="img"/>;
}
