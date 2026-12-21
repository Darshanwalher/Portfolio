"use client";
import gsap from "@/libs/gsap";
import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";

const STRIP_COUNT = 16;
const OVERLAY_ID = "page-transition-overlay";

const removeOverlay = () => {
  if (typeof document === "undefined") return;
  const el = document.getElementById(OVERLAY_ID);
  if (el) el.remove();
};

const createStrips = () => {
  // Make sure no stale overlay is left over from a previous transition
  removeOverlay();

  const overlay = document.createElement("div");
  overlay.id = OVERLAY_ID;
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 9999;
    pointer-events: none;
    display: flex;
  `;

  for (let i = 0; i < STRIP_COUNT; i++) {
    const strip = document.createElement("div");
    strip.style.cssText = `
      flex: 1;
      height: 100%;
      background-color: #010101;
      transform: scaleY(0);
      transform-origin: bottom;
    `;
    overlay.appendChild(strip);
  }

  document.body.appendChild(overlay);
  return overlay;
};

const useViewTransition = () => {
  const router = useRouter();
  const isAnimating = useRef(false);

  const navigateTo = useCallback(
    (href) => {
      // Ignore clicks while a transition is already running
      if (isAnimating.current) return;
      isAnimating.current = true;

      const overlay = createStrips();
      const strips = Array.from(overlay.children);

      // Cover the screen (strips grow upward from the bottom)
      gsap.to(strips, {
        scaleY: 1,
        duration: 0.58,
        ease: "power3.inOut",
        stagger: {
          each: 0.06,
          from: "edges",
        },
        onComplete: () => {
          router.push(href);

          // Flip the origin instantly (don't tween it)
          gsap.set(strips, { transformOrigin: "top" });

          // Reveal the new page (strips collapse toward the top)
          gsap.to(strips, {
            scaleY: 0,
            duration: 0.7,
            ease: "power3.inOut",
            delay: 0.12,
            stagger: {
              each: 0.06,
              from: "edges",
            },
            onComplete: () => {
              removeOverlay();
              isAnimating.current = false;
            },
          });
        },
      });
    },
    [router],
  );

  return { navigateTo };
};

export default useViewTransition;