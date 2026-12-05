"use client";

/** Parked with the bot silhouettes. The landing uses HeroGraph. */

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Bot, botShapes, type BotShape } from "@/components/bot";

const angles = [-8, 10, -14, 6, 12, -6, 16, -15, 4, -11, 9, -4];

export function HeroBots() {
  const ref = useRef<HTMLDivElement>(null);
  const [eye, setEye] = useState({ x: 0, y: 0 });
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  function onMove(event: PointerEvent<HTMLDivElement>) {
    if (reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
    const dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
    setEye({
      x: Math.max(-3.2, Math.min(3.2, dx * 7)),
      y: Math.max(-2.2, Math.min(2.2, dy * 5)),
    });
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setEye({ x: 0, y: 0 })}
      className="grid grid-cols-4 gap-x-2 gap-y-3 p-6 sm:p-8"
    >
      {botShapes.map((shape: BotShape, index) => {
        const picked = shape === "square";
        return (
          <div key={shape} className={reduce ? "" : "bot-wiggle"} style={{ animationDelay: `${index * 40}ms` }}>
            <Bot
              shape={shape}
              color={picked ? "orange" : "grey"}
              selected={picked}
              rotate={angles[index] ?? 0}
              eyeX={eye.x}
              eyeY={eye.y}
              blink={!reduce && !picked}
              className="mx-auto size-16 sm:size-20"
            />
          </div>
        );
      })}
    </div>
  );
}
