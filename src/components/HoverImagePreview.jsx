"use client";

import { useEffect, useRef } from "react";
import gsap from "@/libs/gsap";

const W = 320;
const H = 200;
const FOLLOW = 0.35; // 0 to 1: higher stays closer to the cursor

// Shows the image of `activeSlug`, moving smoothly with the pointer and tilting slightly
export default function HoverImagePreview({ projects, activeSlug }) {
  const boxRef = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const visible = useRef(false);

  useEffect(() => {
    const box = boxRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const move = (e) => {
      target.current = { x: e.clientX, y: e.clientY };
    };

    const setX = gsap.quickSetter(box, "x", "px");
    const setY = gsap.quickSetter(box, "y", "px");
    const setTilt = gsap.quickSetter(box, "rotation", "deg");
    let tilt = 0;

    const tick = () => {
      const p = pos.current;
      const t = target.current;
      // Same feel on 60Hz and 120Hz screens
      const frames = gsap.ticker.deltaRatio(60);
      const follow = 1 - Math.pow(1 - FOLLOW, frames);
      const dx = (t.x - p.x) * follow;
      p.x += dx;
      p.y += (t.y - p.y) * follow;

      // Tilt eases in and out, so it never jerks
      const wanted = reduced ? 0 : gsap.utils.clamp(-8, 8, (dx / frames) * 0.25);
      tilt += (wanted - tilt) * (1 - Math.pow(0.85, frames));

      setX(Math.min(p.x + 40, window.innerWidth - W - 24));
      setY(p.y - H / 2);
      setTilt(tilt);
    };

    window.addEventListener("pointermove", move, { passive: true });
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener("pointermove", move);
      gsap.ticker.remove(tick);
    };
  }, []);

  useEffect(() => {
    const show = Boolean(activeSlug) && window.matchMedia("(hover: hover)").matches;

    // First appearance starts at the pointer, not where it was last hidden
    if (show && !visible.current) {
      pos.current = { ...target.current };
    }
    visible.current = show;

    gsap.to(boxRef.current, {
      autoAlpha: show ? 1 : 0,
      scale: show ? 1 : 0.6,
      duration: 0.35,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, [activeSlug]);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none invisible will-change-transform fixed left-0 top-0 z-50 overflow-hidden rounded-md opacity-0 shadow-2xl"
      style={{ width: W, height: H }}
    >
      {projects.map((p) => (
        <img
          key={p.slug}
          src={p.coverImage.replace("w=1600", "w=600")}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            p.slug === activeSlug ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
}