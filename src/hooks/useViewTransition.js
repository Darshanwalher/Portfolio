"use client";
import gsap from "@/libs/gsap";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { projects } from "@/data/projects";

const STRIP_COUNT = 16;
const OVERLAY_ID = "page-transition-overlay";
const ROUTE_TIMEOUT_MS = 5000;
const PAGES = { "/": "Home", "/about": "About", "/contact": "Contact" };

let isTransitioning = false;
let activeRafId = 0;
let activeTimerId = 0;

const clearPendingTimers = () => {
  cancelAnimationFrame(activeRafId);
  clearTimeout(activeTimerId);
  activeRafId = 0;
  activeTimerId = 0;
};

const removeOverlay = () => document.getElementById(OVERLAY_ID)?.remove();

const nameFor = (path) =>
  PAGES[path] ?? projects.find((p) => path === `/project/${p.slug}`)?.title ?? "";

const el = (parent, css, text = "") => {
  const node = document.createElement("div");
  node.style.cssText = css;
  node.textContent = text;
  parent.appendChild(node);
  return node;
};

const createOverlay = (label) => {
  removeOverlay();

  const overlay = el(document.body, "position:fixed;inset:0;z-index:9999;pointer-events:none;display:flex;");
  overlay.id = OVERLAY_ID;
  overlay.setAttribute("aria-hidden", "true");

  // Your original strips
  const strips = Array.from({ length: STRIP_COUNT }, () =>
    el(overlay, "flex:1;height:100%;background-color:#010101;transform:scaleY(0);transform-origin:bottom;")
  );

  // The page name sits above the strips, split into letters
  const mask = el(overlay, "position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 1rem;");
  const title = el(
    mask,
    "display:flex;flex-wrap:wrap;justify-content:center;column-gap:0.25em;color:#fff;font-family:var(--font-inter),sans-serif;font-size:clamp(2.5rem,7vw,6rem);font-weight:500;letter-spacing:-0.04em;line-height:1.2;"
  );
  const letters = label.split(" ").flatMap((word) => {
    // Each word clips its own letters and never breaks in the middle
    const box = el(title, "display:flex;overflow:hidden;padding:0.08em 0.04em;");
    return [...word].map((char) => el(box, "will-change:transform,opacity;", char));
  });
  gsap.set(letters, { yPercent: 110, opacity: 0 });

  return { strips, letters };
};

const revealStrips = ({ strips, letters }) => {
  clearPendingTimers();

  // Flip the origin instantly (don't tween it)
  gsap.set(strips, { transformOrigin: "top" });

  gsap
    .timeline({
      onComplete: () => {
        removeOverlay();
        isTransitioning = false;
      },
    })
    // The name glides out first
    .to(letters, { yPercent: -110, opacity: 0, duration: 0.55, ease: "power3.in", stagger: { amount: 0.18 }, force3D: true })
    // Then your strips collapse toward the top
    .to(strips, { scaleY: 0, duration: 0.8, ease: "power3.inOut", stagger: { each: 0.05, from: "edges" } }, "-=0.15");
};

const waitForRouteCommit = (targetPath, prevMain, onReady) => {
  // Wait until Next.js commits the new URL AND mounts the new route's <main>
  const check = () => {
    const nextMain = document.querySelector("main");
    if (window.location.pathname === targetPath && nextMain && nextMain !== prevMain) {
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
      if (!alreadyOnRoute) router.prefetch(href);

      const parts = createOverlay(nameFor(targetPath));

      // Cover the screen (strips grow upward from the bottom)
      gsap.to(parts.strips, {
        scaleY: 1,
        duration: 0.58,
        ease: "power3.inOut",
        stagger: { each: 0.06, from: "edges" },
        onComplete: () => {
          // The screen is fully black now: bring in the name
          const nameShown = new Promise((resolve) => {
            gsap.to(parts.letters, {
              yPercent: 0,
              opacity: 1,
              duration: 0.9,
              ease: "expo.out",
              stagger: { amount: 0.3 },
              force3D: true,
              // short pause so the name can be read
              onComplete: () => gsap.delayedCall(0.2, resolve),
            });
          });

          // Load the next page behind the black screen at the same time
          const routeReady = new Promise((resolve) => {
            if (alreadyOnRoute) return resolve();
            const prevMain = document.querySelector("main");
            router.push(href);
            waitForRouteCommit(targetPath, prevMain, resolve);
          });

          Promise.all([nameShown, routeReady]).then(() => revealStrips(parts));
        },
      });
    },
    [router],
  );

  return { navigateTo, prefetch };
};

export default useViewTransition;