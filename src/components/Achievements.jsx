"use client";

import { useRef, useState } from "react";
import TextReveal from "./TextReveal";
import gsap, { useGSAP } from "@/libs/gsap";
import { achievements } from "@/data/achievements";

const SANS = "font-[family-name:var(--font-inter)]";
const MONO = "font-[family-name:var(--font-jetbrains-mono)]";
const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";
const GROW = 1.7; // how wide the hovered column gets
// Text keeps the narrowest column's width, so it never re-wraps while columns move
const STEADY = "lg:w-[calc(100cqw/var(--parts)-3rem)]";

const HINTS = ["psst… hover me", "go on, I dare you", "don’t leave me hanging"];

export default function Achievements() {
  const root = useRef(null);
  const viewer = useRef(null);
  const [shown, setShown] = useState(null);

  const open = (item) => {
    setShown(item);
    viewer.current.showModal();
  };
  const { title, closing, items } = achievements;

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Borders draw, columns unveil, then their contents settle in
      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        scrollTrigger: { trigger: ".chapters", start: "top 80%", once: true },
      });
      tl.from(".rule", { scaleX: 0, duration: 1.4, ease: "expo.inOut" })
        .from(".chapter-col", { clipPath: "inset(100% 0 0 0)", duration: 1.2, stagger: 0.12, clearProps: "clipPath" }, 0.3)
        .from(".item", { y: 40, opacity: 0, duration: 1, stagger: 0.05, clearProps: "transform,opacity" }, 0.6);

      // Mouse only: a soft light follows the cursor inside each column
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine)", () => {
        const cleanups = gsap.utils.toArray(".chapter-col").map((col) => {
          const glow = col.querySelector(".glow");
          const x = gsap.quickTo(glow, "x", { duration: 0.8, ease: "power3" });
          const y = gsap.quickTo(glow, "y", { duration: 0.8, ease: "power3" });
          const move = (e) => {
            const r = col.getBoundingClientRect();
            x(e.clientX - r.left);
            y(e.clientY - r.top);
          };
          col.addEventListener("pointermove", move);
          return () => col.removeEventListener("pointermove", move);
        });
        return () => cleanups.forEach((fn) => fn());
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="achievements"
      className={`flex w-full flex-col gap-8 border-t border-[#010101] bg-white px-6 py-16 text-[#010101] md:px-12 lg:h-svh lg:gap-[2vh] lg:overflow-hidden lg:pb-[2vh] lg:pt-24 ${SANS}`}
    >
      <TextReveal trigger="scroll" scrollStart="top 85%" splitBy="chars" blur={0} skew={5} duration={1.1}>
        <h2 className="text-[clamp(2.5rem,6vw,5rem)] lg:text-[clamp(2rem,min(5vw,8vh),5rem)] font-medium pb-1 leading-[1.15] tracking-[-0.045em]">{title}</h2>
      </TextReveal>

      <div className="chapters relative flex flex-1 flex-col lg:min-h-0 lg:flex-row lg:[container-type:inline-size]" style={{ "--parts": items.length - 1 + GROW }}>
        <span aria-hidden="true" className="rule absolute inset-x-0 top-0 h-px origin-left bg-[#010101]" />
        <span aria-hidden="true" className="rule absolute inset-x-0 bottom-0 h-px origin-right bg-[#010101]" />

        {items.map((item, i) => (
          <article
            key={item.chapter}
            tabIndex={0}
            className={`chapter-col group relative flex min-w-0 flex-col gap-5 lg:min-h-0 lg:gap-[1.4vh] lg:py-[2vh] overflow-hidden border-t border-[#d9d9d9] px-6 py-7 outline-none transition-[flex-grow,color] duration-[900ms] first:border-t-0 hover:text-white focus-visible:text-white motion-reduce:transition-none lg:flex-1 lg:border-l lg:border-t-0 lg:first:border-l-0 lg:hover:grow-[1.7] lg:focus-visible:grow-[1.7] lg:has-[:focus-visible]:grow-[1.7] ${EASE}`}
          >
            {/* Black fill rises from the bottom, with the cursor light on top */}
            <span aria-hidden="true" className={`absolute inset-0 translate-y-full bg-[#010101] transition-transform duration-[900ms] group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none ${EASE}`} />
            <span aria-hidden="true" className="glow pointer-events-none absolute left-0 top-0 -ml-64 -mt-64 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.13),transparent)] opacity-0 transition-opacity duration-[900ms] group-hover:opacity-100" />

            <p className={`item relative text-[0.75rem] opacity-70 ${MONO} ${STEADY}`}>
              chapter {i + 1} · {item.chapter}
            </p>

            {/* The proof: always visible on phones, wipes open on desktop */}
            <div className="item relative -mx-4 h-72 lg:h-auto lg:min-h-0 lg:flex-1">
              <div className={`h-full overflow-hidden transition-[clip-path] duration-[900ms] lg:[clip-path:inset(0_0_100%_0)] lg:group-hover:[clip-path:inset(0_0_0%_0)] lg:group-focus-visible:[clip-path:inset(0_0_0%_0)] motion-reduce:transition-none ${EASE}`}>
                <div className={`h-full w-full transition-[scale] duration-[900ms] lg:scale-125 lg:group-hover:scale-100 lg:group-focus-visible:scale-100 motion-reduce:transition-none ${EASE}`}>
                  {item.image && (
                    <button type="button" onClick={() => open(item)} aria-label={`View ${item.award} full size`} className="block h-full w-full cursor-zoom-in">
                      <img src={item.image} alt={`${item.award} certificate`} className="h-full w-full object-contain" />
                    </button>
                  )}
                </div>
              </div>

              {/* Spinning "hover me" sticker, spins away once hovered */}
              {/* <p aria-hidden="true" className="pointer-events-none absolute inset-0 hidden items-center justify-center text-[0.87rem] text-[#8a8a85] group-hover:invisible group-focus-visible:invisible lg:flex">
                Turn the page
              </p> */}
            </div>

            {/* Large chapter number rolls in behind the story */}
            <span aria-hidden="true" className={`pointer-events-none absolute -right-2 top-2 translate-y-6 text-[9rem] font-medium leading-none opacity-0 transition-all duration-[900ms] group-hover:translate-y-0 group-hover:opacity-10 ${EASE}`}>
              {i + 1}
            </span>

            <p className={`item relative mt-auto whitespace-nowrap text-[clamp(2.5rem,4vw,4.25rem)] lg:text-[clamp(2rem,min(4vw,7vh),4.25rem)] font-medium leading-none tracking-[-0.05em] ${STEADY}`}>
              {item.stat}
            </p>

            <p className={`item relative text-[1.15rem] leading-[1.5] lg:text-[clamp(0.85rem,2vh,1.15rem)] lg:leading-[1.4] ${STEADY}`}>
              {item.story}
            </p>

            <div className={`item relative flex flex-wrap items-center justify-between gap-3 pt-3 text-[0.85rem]`}>
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-current opacity-25" />
              <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-current transition-transform duration-[900ms] group-hover:scale-x-100 group-focus-visible:scale-x-100 ${EASE}`} />
              <p className={STEADY}>{item.award} · {item.year}</p>
              {item.link && (
                <a href={item.link} target="_blank" rel="noopener noreferrer" className="editorial-link">
                  View <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Full-size view: click anywhere or press Esc to close */}
      <dialog ref={viewer} data-lenis-prevent onClick={() => viewer.current.close()} className="m-auto max-h-none max-w-none cursor-zoom-out bg-transparent p-0 backdrop:bg-black/90">
        {shown && <img src={shown.image} alt={`${shown.award} certificate`} className="max-h-[92vh] max-w-[94vw] object-contain" />}
      </dialog>

      <TextReveal trigger="scroll" scrollStart="top bottom" splitBy="chars" blur={0} skew={4} duration={0.9} stagger={0.025}>
        <p className="pb-1 text-right text-[1.35rem] font-medium tracking-[-0.02em] text-[#5f5f5f] lg:text-[clamp(1.25rem,3vh,1.75rem)]">
          {closing} →
        </p>
      </TextReveal>
    </section>
  );
}