"use client";

import { useRef, useState } from "react";
import TextReveal from "./TextReveal";
import gsap, { useGSAP } from "@/libs/gsap";
import { achievements } from "@/data/achievements";

const SANS = "font-[family-name:var(--font-inter)]";
const MONO = "font-[family-name:var(--font-jetbrains-mono)]";
const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";
const GROW = 1.7; // how wide the hovered card gets
// Text keeps the narrowest card's width, so it never re-wraps while cards move
const STEADY = "lg:w-[calc((100cqw-var(--gaps))/var(--parts)-4rem)]";

export default function Achievements() {
  const root = useRef(null);
  const viewer = useRef(null);
  const [shown, setShown] = useState(null);
  const { title, items } = achievements;

  const open = (item) => {
    setShown(item);
    viewer.current.showModal();
  };

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Cards unveil one by one, then their contents settle in
      gsap
        .timeline({
          defaults: { ease: "expo.out" },
          scrollTrigger: { trigger: ".chapters", start: "top 80%", once: true },
        })
        .fromTo(
          ".chapter-col",
          { clipPath: "inset(100% 0 0 0 round 1.75rem)" },
          { clipPath: "inset(0% 0 0 0 round 1.75rem)", duration: 1.4, stagger: 0.14, clearProps: "clipPath" }
        )
        .from(".item", { y: 32, opacity: 0, duration: 1.1, stagger: 0.04, clearProps: "transform,opacity" }, 0.4);

      // Mouse only: a soft light follows the cursor inside each card
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine)", () => {
        const cleanups = gsap.utils.toArray(".chapter-col").map((col) => {
          const glow = col.querySelector(".glow");
          const x = gsap.quickTo(glow, "x", { duration: 0.9, ease: "power3" });
          const y = gsap.quickTo(glow, "y", { duration: 0.9, ease: "power3" });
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
      className={`flex w-full flex-col gap-8 bg-white px-6 py-16 text-[#010101] md:px-12 lg:h-svh lg:gap-[3vh] lg:overflow-hidden lg:pb-[4vh] lg:pt-24 ${SANS}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <TextReveal trigger="scroll" scrollStart="top 85%" splitBy="chars" blur={0} skew={5} duration={1.1}>
          <h2 className="pb-1 text-[clamp(2.5rem,6vw,5rem)] font-medium leading-[1.15] tracking-[-0.05em] lg:text-[clamp(2rem,min(5vw,8vh),5rem)]">
            {title}
          </h2>
        </TextReveal>
        <p className={`pb-3 text-[0.75rem] tracking-[0.06em] text-[#6b6b6b] ${MONO}!`}>
          {items.length} moments that shaped me
        </p>
      </div>

      <div
        className="chapters flex flex-1 flex-col gap-4 lg:min-h-0 lg:flex-row lg:[container-type:inline-size]"
        style={{ "--parts": items.length - 1 + GROW, "--gaps": `${items.length - 1}rem` }}
      >
        {items.map((item, i) => (
          <article
            key={item.chapter}
            tabIndex={0}
            className={`chapter-col group relative isolate flex min-w-0 flex-col gap-5 overflow-hidden rounded-[1.75rem] bg-[#f5f5f2] p-8 outline-none transition-[flex-grow,color] duration-[1000ms] hover:text-white focus-visible:text-white motion-reduce:transition-none lg:min-h-0 lg:flex-1 lg:gap-[1.6vh] lg:hover:grow-[1.7] lg:focus-visible:grow-[1.7] lg:has-[:focus-visible]:grow-[1.7] ${EASE}`}
          >
            {/* Dark fill rises from the bottom, with the cursor light on top */}
            <span aria-hidden="true" className={`absolute inset-0 -z-10 translate-y-full bg-[#0c0c0c] transition-transform duration-[1000ms] group-hover:translate-y-0 group-focus-visible:translate-y-0 group-has-[:focus-visible]:translate-y-0 motion-reduce:transition-none ${EASE}`} />
            <span aria-hidden="true" className="glow pointer-events-none absolute left-0 top-0 -z-10 -ml-64 -mt-64 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.14),transparent)] opacity-0 transition-opacity duration-[1000ms] group-hover:opacity-100" />

            <div className="item flex items-center justify-between gap-3">
              <p className={`whitespace-nowrap rounded-full border border-current/15 px-3 py-1 text-[0.7rem] tracking-[0.04em] ${MONO}!`}>
                {item.chapter}
              </p>
              <p className={`text-[0.75rem] opacity-50 ${MONO}!`}>0{i + 1}</p>
            </div>

            {/* The certificate sits in a white frame: open on phones, unveiled on desktop */}
            <div className="item h-72 lg:h-auto lg:min-h-0 lg:flex-1">
              {item.image && (
                <button
                  type="button"
                  onClick={() => open(item)}
                  aria-label={`View ${item.award} full size`}
                  className={`block h-full w-full cursor-zoom-in overflow-hidden rounded-2xl bg-white p-3 transition-[clip-path,translate] duration-[1000ms] lg:translate-y-6 lg:[clip-path:inset(100%_0_0_0_round_1rem)] lg:group-hover:translate-y-0 lg:group-hover:[clip-path:inset(0_0_0_0_round_1rem)] lg:group-focus-visible:translate-y-0 lg:group-focus-visible:[clip-path:inset(0_0_0_0_round_1rem)] lg:focus-visible:translate-y-0 lg:focus-visible:[clip-path:inset(0_0_0_0_round_1rem)] motion-reduce:transition-none ${EASE}`}
                >
                  <img src={item.image} alt={`${item.award} certificate`} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                </button>
              )}
            </div>

            <p className={`item mt-auto whitespace-nowrap text-[clamp(2.75rem,4.5vw,4.75rem)] font-medium leading-none tracking-[-0.06em] lg:text-[clamp(2rem,min(4.5vw,8vh),4.75rem)] ${STEADY}`}>
              {item.stat}
            </p>

            <p className={`item text-[1.05rem] leading-[1.55] opacity-75 lg:text-[clamp(0.85rem,1.9vh,1.05rem)] lg:leading-[1.45] ${STEADY}`}>
              {item.story}
            </p>

            <div className="item flex items-center justify-between gap-4 pt-2">
              <p className={`text-[0.85rem] leading-[1.4] ${STEADY}`}>
                <span className={`block font-medium ${SANS}`}>{item.award}</span>
                <span className={`block opacity-50 ${SANS}`}>{item.year}</span>
              </p>
              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${item.award}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-current/25 transition-[rotate] duration-500 hover:rotate-45"
                >
                  ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Full-size view: click anywhere or press Esc to close */}
      <dialog ref={viewer} data-lenis-prevent onClick={() => viewer.current.close()} className="m-auto max-h-none max-w-none cursor-zoom-out bg-transparent p-0 backdrop:bg-black/90 backdrop:backdrop-blur-sm">
        {shown && <img src={shown.image} alt={`${shown.award} certificate`} className="max-h-[92vh] max-w-[94vw] rounded-xl object-contain" />}
      </dialog>
    </section>
  );
}