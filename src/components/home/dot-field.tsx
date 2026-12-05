"use client";

import { useEffect, useRef } from "react";

export function DotField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, inside: false };
    let frame = 0;
    const gap = 16;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas!.height = Math.max(1, Math.floor(rect.height * dpr));
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const rect = canvas!.getBoundingClientRect();
      const dark = document.documentElement.classList.contains("dark");
      context!.clearRect(0, 0, rect.width, rect.height);
      context!.fillStyle = dark ? "rgba(230,229,227,0.42)" : "rgba(44,44,43,0.32)";
      let nearest = Number.POSITIVE_INFINITY;
      let nx = 0;
      let ny = 0;

      for (let y = gap / 2; y < rect.height; y += gap) {
        for (let x = gap / 2; x < rect.width; x += gap) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const pull = reduce || !pointer.inside ? 0 : Math.max(0, 1 - dist / 110);
          const ox = pull === 0 ? 0 : (dx / (dist || 1)) * pull * -7;
          const oy = pull === 0 ? 0 : (dy / (dist || 1)) * pull * -7;
          const radius = 1.05 + pull * 1.15;
          context!.beginPath();
          context!.arc(x + ox, y + oy, radius, 0, Math.PI * 2);
          context!.fill();
          if (dist < nearest) {
            nearest = dist;
            nx = x + ox;
            ny = y + oy;
          }
        }
      }

      if (!reduce && pointer.inside && nearest < 130) {
        context!.fillStyle = "#1084fe";
        context!.beginPath();
        context!.arc(nx, ny, 2.5, 0, Math.PI * 2);
        context!.fill();
      }
    }

    function loop() {
      draw();
      if (pointer.inside && !reduce) frame = window.requestAnimationFrame(loop);
    }

    function onMove(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (!pointer.inside) {
        pointer.inside = true;
        if (!reduce) frame = window.requestAnimationFrame(loop);
      }
    }

    function onLeave() {
      pointer.inside = false;
      pointer.x = -9999;
      pointer.y = -9999;
      window.cancelAnimationFrame(frame);
      draw();
    }

    resize();
    draw();
    const observer = new ResizeObserver(() => {
      resize();
      draw();
    });
    observer.observe(canvas);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
