"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap, { ScrollTrigger } from "@/libs/gsap";

export default function useLenis() {
  useEffect(() => {
    // Visitors who prefer reduced motion get normal browser scrolling
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      // How quickly the page catches up each frame.
      // Lower = silkier with more glide, higher = tighter. Try 0.07 to 0.12.
      lerp: 0.085,
      smoothWheel: true,
    });

    // Keep scroll animations in step with the smooth position
    lenis.on("scroll", ScrollTrigger.update);

    // One shared animation loop for Lenis and GSAP
    const update = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33); // GSAP's default
      lenis.destroy();
    };
  }, []);
}