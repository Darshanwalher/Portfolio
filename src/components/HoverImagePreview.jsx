"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const W = 320;
const H = 200;
const FOLLOW_MS = 90; // higher = floatier, lower = snappier
const MAX_TILT = 6; // degrees, set to 0 to disable
const subscribe = () => () => {};

export default function HoverImagePreview({ projects, activeSlug }) {
  const boxRef = useRef(null);
  // false on the server, true in the browser (document.body is needed)
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;
    let started = false;

    const tick = (now) => {
      const dt = Math.min(Math.max(now - last, 0), 64);
      last = now;

      // Frame-rate independent easing: same feel at 60Hz and 120Hz
      const k = reduced.matches ? 1 : 1 - Math.exp(-dt / FOLLOW_MS);
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;

      const dx = target.x - pos.x;
      const settled = Math.abs(dx) < 0.1 && Math.abs(target.y - pos.y) < 0.1;
      const tilt =
        reduced.matches || settled
          ? 0
          : Math.max(-MAX_TILT, Math.min(MAX_TILT, dx * 0.04));

      if (boxRef.current) {
        boxRef.current.style.transform = `translate3d(${pos.x - W / 2}px, ${pos.y - H / 2}px, 0) rotate(${tilt}deg)`;
      }

      // Stop the loop when there is nothing left to animate
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const move = (e) => {
      if (e.pointerType === "touch") return;
      target.x = e.clientX;
      target.y = e.clientY;

      // First movement: jump there, so it doesn't fly in from the corner
      if (!started) {
        started = true;
        pos.x = target.x;
        pos.y = target.y;
      }

      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!inBrowser) return null;

  // Rendered on <body>, so no parent element can shift its position
  return createPortal(
    <div
      ref={boxRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        width: W,
        height: H,
        zIndex: 50,
        pointerEvents: "none",
        willChange: "transform",
      }}
    >
      <div
        className={`relative h-full w-full overflow-hidden rounded-md shadow-2xl transition-[opacity,scale] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          activeSlug ? "scale-100 opacity-100 duration-500" : "scale-75 opacity-0 duration-300"
        }`}
      >
        {projects.map((p) => (
          <img
            key={p.slug}
            src={p.coverImage.replace("w=1600", "w=600")}
            alt=""
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,scale] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              p.slug === activeSlug
                ? "z-10 scale-100 opacity-100 duration-500"
                : // The old image stays put underneath while the new one fades over it
                  "z-0 scale-110 opacity-0 delay-500 duration-0"
            }`}
          />
        ))}
      </div>
    </div>,
    document.body
  );
}