"use client";
import gsap from "@/libs/gsap";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

const STRIP_COUNT = 16;
const OVERLAY_ID = "page-transition-overlay";
const ROUTE_TIMEOUT_MS = 5000;

let isTransitioning = false;
let activeRafId = 0;
let activeTimerId = 0;

const clearPendingTimers = () => {
  if (activeRafId) {
    cancelAnimationFrame(activeRafId);
    activeRafId = 0;
  }
  if (activeTimerId) {
    clearTimeout(activeTimerId);
    activeTimerId = 0;
  }
};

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

const revealStrips = (strips) => {
  clearPendingTimers();

  // Flip the origin instantly (don't tween it)
  gsap.set(strips, { transformOrigin: "top" });

  // Reveal the new page (strips collapse toward the top)
  gsap.to(strips, {
    scaleY: 0,
    duration: 0.7,
    ease: "power3.inOut",
    delay: 0.08,
    stagger: {
      each: 0.06,
      from: "edges",
    },
    onComplete: () => {
      removeOverlay();
      isTransitioning = false;
    },
  });
};

const waitForRouteCommit = (targetPath, prevMain, onReady) => {
  // Wait until Next.js commits the new URL AND mounts the new route's <main>
  // (so suspended <Suspense fallback={null}> shells never reveal a blank screen).
  const check = () => {
    const nextMain = document.querySelector("main");
    if (
      window.location.pathname === targetPath &&
      nextMain &&
      nextMain !== prevMain
    ) {
      activeRafId = requestAnimationFrame(() => {
        activeRafId = requestAnimationFrame(onReady);
      });
      return;
    }
    activeRafId = requestAnimationFrame(check);
  };

  activeRafId = requestAnimationFrame(check);
  activeTimerId = setTimeout(onReady, ROUTE_TIMEOUT_MS);
};

const useViewTransition = () => {
  const router = useRouter();

  const prefetch = useCallback(
    (href) => {
      if (!href || href.startsWith("#")) return;
      router.prefetch(href);
    },
    [router],
  );

  const navigateTo = useCallback(
    (href) => {
      // Ignore clicks while a transition is already running
      if (isTransitioning) return;
      isTransitioning = true;
      clearPendingTimers();

      const targetPath = new URL(href, window.location.origin).pathname;
      const alreadyOnRoute = window.location.pathname === targetPath;

      // Start fetching the target route immediately while the curtain closes
      if (!alreadyOnRoute) {
        router.prefetch(href);
      }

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
          if (alreadyOnRoute) {
            revealStrips(strips);
            return;
          }

          const prevMain = document.querySelector("main");
          router.push(href);
          waitForRouteCommit(targetPath, prevMain, () => revealStrips(strips));
        },
      });
    },
    [router],
  );

  return { navigateTo, prefetch };
};

export default useViewTransition;
