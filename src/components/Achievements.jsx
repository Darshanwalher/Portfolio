"use client";

import { useRef } from "react";
import gsap, { useGSAP } from "@/libs/gsap";

const SANS = "font-[family-name:var(--font-inter)]";
const MONO = "font-[family-name:var(--font-jetbrains-mono)]";
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// Replace the [bracketed] text with your real details.
// image: put the file in /public and write e.g. "/achievements/hackathon.webp"
// link: certificate URL. Leave "" to hide.
const ACHIEVEMENTS = [
  { chapter: "the first spark", story: "It started with a hackathon, [what you built] and very little sleep.", award: "[Hackathon result]", year: "[Year]", image: "", link: "" },
  { chapter: "learning the craft", story: "Curiosity turned into study. I set out to learn [topic].", award: "[Certificate name]", year: "[Year]", image: "", link: "" },
  { chapter: "the test", story: "Then came the competition, and [the hardest problem].", award: "[Position or award]", year: "[Year]", image: "", link: "" },
  { chapter: "the milestone", story: "The moment it felt real: [what happened].", award: "[Milestone]", year: "[Year]", image: "", link: "" },
];

export default function Achievements() {
  const root = useRef(null);

  // Columns rise in one by one when the section scrolls into view
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".chapter-col", {
        y: 48,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.1,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="achievements"
      className={`flex w-full flex-col gap-12 border-t border-[#010101] bg-white px-6 py-16 text-[#010101] md:px-12 lg:min-h-svh lg:pt-28 ${SANS}`}
    >
      <h2 className="text-[clamp(2.5rem,6vw,5rem)] font-medium leading-none tracking-[-0.045em]">
        Achievements
      </h2>

      <div className="flex flex-1 flex-col border-y border-[#010101] lg:min-h-[520px] lg:flex-row">
        {ACHIEVEMENTS.map((item, i) => (
          <article
            key={item.chapter}
            tabIndex={0}
            className={`chapter-col group flex min-w-0 flex-col gap-5 border-t border-[#d9d9d9] px-6 py-7 outline-none transition-[flex-grow,background-color,color] duration-700 first:border-t-0 hover:bg-[#010101] hover:text-white focus-within:bg-[#010101] focus-within:text-white motion-reduce:transition-none lg:flex-1 lg:border-l lg:border-t-0 lg:first:border-l-0 lg:hover:grow-[1.7] lg:focus-within:grow-[1.7] ${EASE}`}
          >
            <p className={`text-[0.75rem] opacity-70 ${MONO}`}>
              chapter {i + 1} · {item.chapter}
            </p>

            {/* The proof: always visible on phones, revealed on hover on desktop */}
            <div className={`h-44 overflow-hidden transition-[opacity,translate] duration-700 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 motion-reduce:transition-none ${EASE}`}>
              {item.image ? (
                <img src={item.image} alt={`${item.award} certificate`} loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center bg-[#808080]/20 text-[0.8rem]">
                  Certificate image
                </div>
              )}
            </div>

            <p className="mt-auto text-[clamp(1.35rem,1.9vw,1.75rem)] font-medium leading-[1.3] tracking-[-0.02em]">
              {item.story}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-current/30 pt-3 text-[0.85rem]">
              <p>{item.award} · {item.year}</p>
              {item.link && (
                <a href={item.link} target="_blank" rel="noopener noreferrer" className="editorial-link">
                  View <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      <p className="text-right text-[1.1rem] text-[#5f5f5f]">Next chapter: still being written →</p>
    </section>
  );
}