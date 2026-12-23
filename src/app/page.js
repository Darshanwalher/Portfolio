"use client";

import { useEffect, useRef, useState } from "react";
import InfiniteCarousel from "@/components/InfiniteCarousel";
import TextReveal from "@/components/TextReveal";
import gsap, { useGSAP } from "@/libs/gsap";
import { projects } from "@/data/projects";
import Achievements from "@/components/Achievements";

const SANS = "font-[family-name:var(--font-inter)]";
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// Natural height of InfiniteCarousel: 283.5 top padding + 567 track + 24 bottom
const STAGE_H = 874;
const BAR_H = 104;

export default function Home() {
  const rootRef = useRef(null);
  const timer = useRef(null);
  const [active, setActive] = useState(null);
  const [shown, setShown] = useState(projects[0]); // stays filled while fading out
  const [zoom, setZoom] = useState(1);
  const index = projects.indexOf(shown);

  useEffect(() => {
    const fit = () =>
      setZoom(Math.max(0.6, Math.min(1, (window.innerHeight - BAR_H) / STAGE_H)));
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      clearTimeout(timer.current);
      setActive(null); // add this line
    };
  }, []);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".track > div", {
        y: 80,
        opacity: 0,
        duration: 1.4,
        ease: "expo.out",
        stagger: 0.06,
        delay: 0.4,
        clearProps: "transform,opacity",
      });
    },
    { scope: rootRef }
  );

  // Project details glide in each time the hovered card changes
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".detail",
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "expo.out", stagger: 0.05, overwrite: true }
      );
    },
    { scope: rootRef, dependencies: [shown] }
  );

  const clear = () => {
    clearTimeout(timer.current);
    // A short wait stops flicker when the pointer crosses the gap between cards
    timer.current = setTimeout(() => setActive(null), 150);
  };

  const handleOver = (e) => {
    const title = e.target.closest(".track > div")?.querySelector("img")?.alt;
    const project = projects.find((p) => p.title === title);
    if (!project) return clear();
    clearTimeout(timer.current);
    setActive(project);
    setShown(project);
  };

  const layer = (visible) =>
    `col-start-1 row-start-1 flex items-center justify-between gap-8 transition-opacity duration-500 motion-reduce:transition-none ${
      visible ? "opacity-100" : "pointer-events-none opacity-0"
    }`;

  return (
    <>
    <main ref={rootRef} className="relative h-svh w-full overflow-hidden">
      <div
        className={`pointer-events-none absolute left-0 top-[6.5rem] z-10 px-6 transition-all duration-700 motion-reduce:transition-none md:px-12 ${EASE} ${
          active ? "-translate-y-3 opacity-[0.03]" : "opacity-100"
        }`}
      >
        <TextReveal delay={0.6} splitBy="lines" blur={0} skew={3}>
          <h1
            className={`text-[clamp(2rem,min(6vw,9vh),5.5rem)] font-medium leading-[0.95] tracking-[-0.045em] ${SANS}`}
          >
            I build full-stack
            <br />
            and AI products.
          </h1>
        </TextReveal>
      </div>

      {/* The other cards fade to grey so the hovered one stands out */}
      <div
        className={`absolute left-0 top-0 w-full [&_.imageDiv]:transition-[filter] [&_.imageDiv]:duration-500 ${
          active ? "[&_.track>div:not(:hover)_.imageDiv]:grayscale" : ""
        }`}
        style={{ zoom }}
        onMouseOver={handleOver}
        onMouseLeave={clear}
      >
        <InfiniteCarousel projects={projects} />
      </div>

      <footer
        className="absolute inset-x-0 bottom-0 z-10 grid items-center bg-white px-6 md:px-12"
        style={{ height: BAR_H }}
      >
        {/* Hairline fills to show where this project sits among all of them */}
        <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-[#010101]/12 md:inset-x-12">
          <span
            className={`block h-full origin-left bg-[#010101] transition-transform duration-700 ${EASE}`}
            style={{ transform: `scaleX(${active ? (index + 1) / projects.length : 0})` }}
          />
        </span>

        <div className={layer(!active)}>
          <p>Darshan Walher, Computer Engineering student</p>
          <p className="hidden text-[#010101]/50 md:block">
            {projects.length} projects. Hover to pause, click to open.
          </p>
        </div>

        <div className={layer(active)}>
          <div className="flex items-center gap-6">
            {/* Rolling project number */}
            <div aria-hidden="true" className="h-10 overflow-hidden text-[2.5rem] font-light tabular-nums leading-10">
              <div
                className={`transition-transform duration-700 motion-reduce:transition-none ${EASE}`}
                style={{ transform: `translateY(${-index * 2.5}rem)` }}
              >
                {projects.map((p) => (
                  <span key={p.slug} className="block h-10">{p.number}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="detail text-[1.1rem] font-medium">{shown.subtitle}</p>
              <p className="detail text-[0.85rem] text-[#010101]/55">
                {shown.category}, {shown.year}
              </p>
            </div>
          </div>
          <p className="detail hidden max-w-[52ch] text-[0.95rem] leading-[1.5] text-[#010101]/70 md:block">
            {shown.description}
          </p>
        </div>
      </footer>
    </main>
    <Achievements />
    </>
    

  );
}