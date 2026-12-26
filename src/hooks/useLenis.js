"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap, { ScrollTrigger } from "@/libs/gsap";

export default function useLenis() {
  useEffect(() => {
    // Visitors who prefer reduced motion get normal browser scrolling
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.07, // lower = silkier and longer glide, higher = tighter
      wheelMultiplier: 0.9, // smaller steps per wheel notch
      smoothWheel: true,
      syncTouch: false, // phones keep their own native momentum
    });

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time) => lenis.raf(time * 1000);
    // The third argument runs this first in every frame, so animations
    // read the new scroll position instead of lagging one frame behind
    gsap.ticker.add(update, false, true);
    gsap.ticker.lagSmoothing(0);

    // Stops jumps when a phone's address bar shows or hides
    ScrollTrigger.config({ ignoreMobileResize: true });

    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33); // GSAP's default
      lenis.destroy();
    };
  }, []);
}