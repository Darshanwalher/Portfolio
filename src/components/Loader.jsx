"use client";

import { useRef, useState } from "react";
import gsap, { useGSAP } from "@/libs/gsap";

const GREETINGS = ["Hello", "Bonjour", "Ciao", "Hola", "こんにちは", "Olá", "नमस्ते"];

export default function Loader() {
  const root = useRef(null);
  const timeline = useRef(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const words = gsap.utils.toArray(".greeting");
      document.body.style.overflow = "hidden";

      const unlock = () => {
        document.body.style.overflow = "";
      };

      const tl = gsap.timeline({
        onComplete: () => {
          unlock();
          setDone(true);
        },
      });
      timeline.current = tl;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(words[0], { autoAlpha: 0 });
        gsap.set(words.at(-1), { autoAlpha: 1 });
        tl.to(root.current, { autoAlpha: 0, duration: 0.3 }, 1);
      } else {
        // Hello holds 1s, the next ones flip every 0.25s, नमस्ते stays
        words.slice(1).forEach((word, i) => {
          const at = 1 + i * 0.25;
          tl.set(words[i], { autoAlpha: 0 }, at).set(word, { autoAlpha: 1 }, at);
        });

        tl.fromTo(".progress", { scaleX: 0 }, { scaleX: 1, duration: 3, ease: "power1.inOut" }, 0)
          .addLabel("lift", 3.1)
          // Unlock while the page is still covered, so the scrollbar can't cause a jump
          .call(unlock, null, "lift")
          // The word, line and button drift up and fade first
          .to(".content", { y: -80, autoAlpha: 0, duration: 0.7, ease: "power3.in" }, "lift")
          // Then the curtain glides away
          .to(".curtain", { yPercent: -100, y: -100, duration: 1.3, ease: "power4.inOut", force3D: true }, "lift+=0.25")
          // Its curve flattens as it leaves
          .to(".curve", { scaleY: 0.15, duration: 0.8, ease: "power2.in" }, "lift+=0.75");
      }

      return unlock;
    },
    { scope: root }
  );

  const skip = () => {
    const tl = timeline.current;
    if (!tl) return;
    if (tl.labels.lift === undefined) tl.progress(1);
    else if (tl.time() < tl.labels.lift) tl.play("lift");
  };

  if (done) return null;

  return (
    <div ref={root} className="intro-loader pointer-events-none fixed inset-0 z-[9999]">
      <div className="curtain pointer-events-auto relative h-full w-full text-white will-change-transform">
        {/* Curved bottom edge */}
        <div className="curve absolute -bottom-[90px] -left-[10%] h-[180px] w-[120%] rounded-[50%] bg-[#010101]" />
        <div className="absolute inset-0 bg-[#010101]" />

        <p className="sr-only" role="status">Loading</p>

        <div className="content absolute inset-0">
          <div aria-hidden="true" className="absolute inset-0 font-[family-name:var(--font-inter)] text-[clamp(2.75rem,8vw,6rem)] font-medium">
            {GREETINGS.map((word, i) => (
              <span
                key={word}
                className={`greeting absolute inset-0 flex items-center justify-center font-[family-name:var(--font-inter)]! ${i === 0 ? "" : "invisible opacity-0"}`}
              >
                {word}
              </span>
            ))}
          </div>

          <div className="progress absolute bottom-12 left-6 right-6 h-px origin-left scale-x-0 bg-white md:left-12 md:right-12" />
        </div>
      </div>
    </div>
  );
}