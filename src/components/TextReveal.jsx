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
      autoSplit = true,
    },
    ref,
  ) => {
    const wrapperRef = useRef(null);
    const tlRef = useRef(null);
    const initRef = useRef(null);
    const intentRef = useRef(trigger === "mount" ? "play" : "paused");
    const speedRef = useRef(1);
    const completedRef = useRef(false);

    // CHANGED: play/reverse accept an optional speed multiplier, so the card
    // can clear the label quickly on leave (e.g. reverse(1.8)).
    useImperativeHandle(ref, () => ({
      play: (speed = 1) => {
        intentRef.current = "play";
        speedRef.current = speed;
        if (!tlRef.current && initRef.current) {
          initRef.current();
          return;
        }
        tlRef.current?.timeScale(speed).play();
      },
      reverse: (speed = 1) => {
        intentRef.current = "reverse";
        speedRef.current = speed;
        completedRef.current = false;
        tlRef.current?.timeScale(speed).reverse();
      },
      reset: () => {
        intentRef.current = "paused";
        speedRef.current = 1;
        completedRef.current = false;
        tlRef.current?.pause(0);
      },
    }));

    useGSAP(
      (_, contextSafe) => {
        const el = wrapperRef.current;
        if (!el) return;

        // Respect reduced motion: show the text, skip the animation.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          gsap.set(el, { visibility: "visible" });
          return;
        }

        const each =
          stagger ?? (splitBy === "chars" ? 0.018 : splitBy === "words" ? 0.05 : 0.1);

        intentRef.current = trigger === "mount" ? "play" : "paused";
        speedRef.current = 1;
        completedRef.current = false;

        let split;
        let cancelled = false;
        let fallbackTimer;

        const initSplit = contextSafe(() => {
          if (cancelled || !el || split) return;

          // autoSplit waits for fonts and re-splits on resize, so line breaks stay correct.
          split = SplitText.create(el, {
            type: TYPES[splitBy],
            // Each line gets its own clipping mask, so text rises out of a
            // hidden "slot" instead of the whole block clipping at the edge.
            mask: splitBy === "chars" ? "lines" : splitBy,
            autoSplit,
            onSplit(self) {
              gsap.set(el, { visibility: "visible" });

              const fromVars = {
                yPercent: 110,
                skewY: skew,
                opacity: 0,
                transformOrigin: "0% 100%",
                willChange: blur ? "transform, opacity, filter" : "transform, opacity",
              };

              const toVars = {
                yPercent: 0,
                skewY: 0,
                opacity: 1,
                duration,
                delay,
                ease,
                stagger: { each, from: "start" },
                paused: true,
                force3D: true,
                onComplete: () => {
                  completedRef.current = true;
                  // Drop compositor hints / filter so text renders crisp afterwards.
                  gsap.set(self[splitBy], {
                    clearProps: blur ? "filter,willChange" : "willChange",
                  });
                },
              };

              if (blur) {
                fromVars.filter = `blur(${blur}px)`;
                toVars.filter = "blur(0px)";
              }

              const tween = gsap.fromTo(self[splitBy], fromVars, toVars);

              tlRef.current = tween;

              // Preserve playback state across SplitText re-splits (e.g. font load / resize)
              // so the text never gets stuck paused at opacity: 0 on reload.
              if (completedRef.current && intentRef.current === "play") {
                tween.progress(1);
              } else if (intentRef.current === "play") {
                tween.timeScale(speedRef.current).play();
              } else if (intentRef.current === "reverse") {
                tween.timeScale(speedRef.current).reverse();
              }

              // Returned animation is reverted and its progress restored on re-split.
              return tween;
            },
          });
        });

        initRef.current = initSplit;

        // Defer manual reveals until first play() so dozens of hidden card labels
        // don't split and re-split on initial page load.
        if (trigger === "manual") {
          // Initialize lazily when play() is called.
        } else if (
          trigger === "mount" &&
          document.fonts &&
          document.fonts.status !== "loaded"
        ) {
          let started = false;
          const runOnce = () => {
            if (started || cancelled) return;
            started = true;
            clearTimeout(fallbackTimer);
            initSplit();
          };
          document.fonts.ready.then(runOnce);
          fallbackTimer = setTimeout(runOnce, 300);
        } else {
          initSplit();
        }

        if (trigger === "scroll") {
          ScrollTrigger.create({
            trigger: el,
            start: scrollStart,
            once: true,
            onEnter: () => {
              intentRef.current = "play";
              tlRef.current?.play();
            },
          });
        }

        return () => {
          cancelled = true;
          initRef.current = null;
          clearTimeout(fallbackTimer);
          tlRef.current?.kill();
          tlRef.current = null;
          split?.revert();
        };
      },
      {
        scope: wrapperRef,
        dependencies: [splitBy, trigger, stagger, duration, delay, skew, blur, autoSplit],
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