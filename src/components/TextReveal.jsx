"use client";

import gsap, { ScrollTrigger, SplitText, useGSAP } from "@/libs/gsap";
import { forwardRef, useImperativeHandle, useRef } from "react";

const TYPES = {
  lines: "lines",
  words: "lines,words",
  chars: "lines,words,chars",
};

const TextReveal = forwardRef(
  (
    {
      children,
      className = "",
      trigger = "mount", // "mount" | "scroll" | "manual"
      scrollStart = "top 75%",
      splitBy = "lines", // "lines" | "words" | "chars"
      duration = 1.25,
      stagger, // defaults depend on splitBy
      delay = 0,
      ease = "expo.out",
      skew = 6, // degrees, gives each line a "swung up" feel
      blur = 6, // px, set 0 to disable
    },
    ref,
  ) => {
    const wrapperRef = useRef(null);
    const tlRef = useRef(null);

    // CHANGED: play/reverse accept an optional speed multiplier, so the card
    // can clear the label quickly on leave (e.g. reverse(1.8)).
    useImperativeHandle(ref, () => ({
      play: (speed = 1) => tlRef.current?.timeScale(speed).play(),
      reverse: (speed = 1) => tlRef.current?.timeScale(speed).reverse(),
      reset: () => tlRef.current?.pause(0),
    }));

    useGSAP(
      () => {
        const el = wrapperRef.current;
        if (!el) return;

        // Respect reduced motion: show the text, skip the animation.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          gsap.set(el, { visibility: "visible" });
          return;
        }

        const each =
          stagger ?? (splitBy === "chars" ? 0.018 : splitBy === "words" ? 0.05 : 0.1);

        let started = false;

        // autoSplit waits for fonts and re-splits on resize, so line breaks stay correct.
        const split = SplitText.create(el, {
          type: TYPES[splitBy],
          // Each line gets its own clipping mask, so text rises out of a
          // hidden "slot" instead of the whole block clipping at the edge.
          mask: splitBy === "chars" ? "lines" : splitBy,
          autoSplit: true,
          onSplit(self) {
            gsap.set(el, { visibility: "visible" });

            const tween = gsap.fromTo(
              self[splitBy],
              {
                yPercent: 120,
                skewY: skew,
                opacity: 0,
                filter: blur ? `blur(${blur}px)` : "none",
                transformOrigin: "0% 100%",
              },
              {
                yPercent: 0,
                skewY: 0,
                opacity: 1,
                filter: blur ? "blur(0px)" : "none",
                duration,
                delay,
                ease,
                stagger: { each, from: "start" },
                paused: true,
                force3D: true,
                onComplete: () => {
                  // Drop the filter so text renders crisp afterwards.
                  gsap.set(self[splitBy], { clearProps: "filter,willChange" });
                },
              },
            );

            tlRef.current = tween;

            if (trigger === "mount" && !started) {
              started = true;
              tween.play();
            }

            // Returned animation is reverted and its progress restored on re-split.
            return tween;
          },
        });

        if (trigger === "scroll") {
          ScrollTrigger.create({
            trigger: el,
            start: scrollStart,
            once: true,
            onEnter: () => tlRef.current?.play(),
          });
        }

        return () => {
          tlRef.current?.kill();
          split.revert();
        };
      },
      {
        scope: wrapperRef,
        dependencies: [splitBy, trigger, stagger, duration, delay, skew, blur],
      },
    );

    return (
      // visibility is hidden until SplitText is ready, which prevents a flash of unstyled text
      <div ref={wrapperRef} className={className} style={{ visibility: "hidden" }}>
        {children}
      </div>
    );
  },
);

TextReveal.displayName = "TextReveal";

export default TextReveal;