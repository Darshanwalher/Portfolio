"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import InfiniteCarousel from "@/components/InfiniteCarousel";
import TextReveal from "@/components/TextReveal";
import Achievements from "@/components/Achievements";
import useViewTransition from "@/hooks/useViewTransition";
import gsap, { ScrollTrigger, SplitText, useGSAP } from "@/libs/gsap";
import { projects } from "@/data/projects";

// The "!" beats the mono font that globals.css gives every h1
const SANS = "font-[family-name:var(--font-inter)]!";
const MONO = "font-[family-name:var(--font-jetbrains-mono)]";
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// Natural height of InfiniteCarousel: 283.5 top padding + 567 track + 24 bottom
const STAGE_H = 874;
const BAR_H = 104;
// Unused part of the carousel top padding (the title still fits above a card)
const TOP_TRIM = 165;

// Hovering a project updates this page, so skip re-rendering Achievements each time
const Proof = memo(Achievements);

const STORY =
  "Every project I create has a story behind it. It’s not just about “making a website.” It’s about exploring an idea, experimenting, failing a few times, and then finally watching it come alive on screen.";
const STEPS = ["An idea", "Experiments", "A few failures", "Alive on screen"];

const Chapter = ({ children, tone = "text-[#6b6b6b]" }) => (
  <p className={`chapter-label text-[0.75rem] tracking-[0.06em] ${MONO}! ${tone}`}>{children}</p>
);

export default function Home() {
  const rootRef = useRef(null);
  const timer = useRef(null);
  const [active, setActive] = useState(null);
  const [shown, setShown] = useState(projects[0]); // stays filled while fading out
  const [zoom, setZoom] = useState(1);
  const { navigateTo } = useViewTransition();
  const index = projects.indexOf(shown);

  useEffect(() => {
    const fit = () =>
      setZoom(Math.max(0.6, Math.min(1, (window.innerHeight - BAR_H) / STAGE_H)));
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      clearTimeout(timer.current);
      setActive(null);
    };
  }, []);

  // The carousel size changes the page height, so scroll positions are measured again
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [zoom]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Cards rise in when the carousel scrolls into view
      gsap.from(".track > div", {
        y: 80,
        opacity: 0,
        duration: 1.4,
        ease: "expo.out",
        stagger: 0.06,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: ".stage", start: "top 60%", once: true },
      });

      // The story turns from grey to black as you read
      const split = SplitText.create(".story", { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.2 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: ".story", start: "top 85%", end: "bottom 50%", scrub: true },
        }
      );

      // The four steps draw their line and rise, one after another
      const steps = { trigger: ".steps", start: "top 85%", once: true };
      gsap.from(".step-line", { scaleX: 0, duration: 1.1, ease: "expo.out", stagger: 0.15, scrollTrigger: steps });
      gsap.from(".step-text", { y: 28, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.15, scrollTrigger: steps });

      // Hello drifts away slowly as you leave it
      gsap.to(".hello", {
        yPercent: 22,
        force3D: true,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: { trigger: ".hello-wrap", start: "top top", end: "bottom top", scrub: true },
      });
      gsap.from(".hello-line", { scaleX: 0, duration: 1.6, ease: "expo.inOut", delay: 0.8 });
      gsap.from(".hello-meta", { y: 20, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, delay: 1.4 });

      // Chapter labels glide in from the left
      gsap.utils.toArray(".chapter-label").forEach((el) => {
        gsap.from(el, {
          x: -24,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      // The carousel and the ending grow into place as they arrive
      gsap.fromTo(
        ".stage",
        { scale: 0.93 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: ".stage", start: "top bottom", end: "top 30%", scrub: true } }
      );
      gsap.fromTo(
        ".ending",
        { scale: 0.9, transformOrigin: "50% 100%" },
        { scale: 1, ease: "none", scrollTrigger: { trigger: ".ending", start: "top bottom", end: "bottom bottom", scrub: true } }
      );

      // Mouse only: the button leans towards the cursor
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine)", () => {
        const button = rootRef.current.querySelector(".hello-button");
        const x = gsap.quickTo(button, "x", { duration: 0.8, ease: "power3" });
        const y = gsap.quickTo(button, "y", { duration: 0.8, ease: "power3" });
        const move = (e) => {
          const r = button.getBoundingClientRect();
          x((e.clientX - r.left - r.width / 2) * 0.35);
          y((e.clientY - r.top - r.height / 2) * 0.35);
        };
        const leave = () => {
          x(0);
          y(0);
        };
        button.addEventListener("pointermove", move);
        button.addEventListener("pointerleave", leave);
        return () => {
          button.removeEventListener("pointermove", move);
          button.removeEventListener("pointerleave", leave);
        };
      });

      return () => split.revert();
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

  const openAbout = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigateTo("/about");
  };

  const layer = (visible) =>
    `col-start-1 row-start-1 flex items-center justify-between gap-8 transition-opacity duration-500 motion-reduce:transition-none ${
      visible ? "opacity-100" : "pointer-events-none opacity-0"
    }`;

  return (
    <main ref={rootRef} className="relative w-full overflow-x-clip bg-white text-[#010101]">
      {/* CHAPTER 1: HELLO */}
      <section className="hello-wrap overflow-hidden">
        <div className="hello flex min-h-svh flex-col justify-center gap-6 px-6 pb-10 pt-28 md:px-12">
        <Chapter>chapter 1 · hello</Chapter>
        <TextReveal delay={0.6} splitBy="lines" blur={0} skew={3}>
          <h1 className={`text-[clamp(2.5rem,min(8.5vw,16vh),9rem)] font-medium leading-[1.05] tracking-[-0.05em] ${SANS}`}>
            I build full-stack
            <br />
            and AI products.
          </h1>
        </TextReveal>
        <div className="relative flex flex-wrap justify-between gap-3 pt-5">
          <span aria-hidden="true" className="hello-line absolute inset-x-0 top-0 h-px origin-left bg-[#010101]" />
          <p className="hello-meta">Darshan Walher, Computer Engineering student</p>
          <p className="hello-meta text-[#010101]/50">Scroll to read the story ↓</p>
        </div>
        </div>
      </section>

      {/* CHAPTER 2: THE WORK */}
      <section className="flex flex-col gap-10 px-6 pb-4 pt-20 md:px-12">
        <Chapter>chapter 2 · the work</Chapter>
        <div className="grid gap-10 lg:grid-cols-2">
          <TextReveal trigger="scroll" scrollStart="top 85%" splitBy="chars" blur={0} skew={5} duration={1.1}>
            <h2 className="text-[clamp(2.75rem,7vw,6rem)] font-medium leading-[1.05] tracking-[-0.05em]">
              Selected
              <br />
              Projects
            </h2>
          </TextReveal>
          <p className="story max-w-[34ch] text-[clamp(1.35rem,2.2vw,2rem)] font-medium leading-[1.4] tracking-[-0.02em]">
            {STORY}
          </p>
        </div>

        <ol className="steps grid gap-8 sm:grid-cols-4 sm:gap-6">
          {STEPS.map((step, i) => (
            <li key={step} className="relative pt-4">
              <span aria-hidden="true" className="step-line absolute inset-x-0 top-0 h-px origin-left bg-[#010101]" />
              <div className="step-text">
                <p className={`text-[0.75rem] text-[#6b6b6b] ${MONO}!`}>0{i + 1}</p>
                <p className="mt-2 text-[1.35rem] font-medium tracking-[-0.02em]">{step}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* The carousel, with its original hover effect and details bar */}
      <section className="stage relative w-full overflow-hidden">
        {/* The other cards fade to grey so the hovered one stands out */}
        <div
          className={`w-full [&_.imageDiv]:transition-[filter] [&_.imageDiv]:duration-500 ${
            active ? "[&_.track>div:not(:hover)_.imageDiv]:grayscale" : ""
          }`}
          style={{ zoom, marginTop: -TOP_TRIM }}
          onMouseOver={handleOver}
          onMouseLeave={clear}
        >
          <InfiniteCarousel projects={projects} />
        </div>

        <div
          className="relative z-10 grid items-center bg-white px-6 md:px-12"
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
            <p>Selected Projects</p>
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
        </div>
      </section>

      {/* CHAPTER 3: THE PROOF */}
      <div className="flex flex-col lg:h-svh [&_#achievements]:border-t-0! lg:[&_#achievements]:h-auto! lg:[&_#achievements]:min-h-0 lg:[&_#achievements]:flex-1 lg:[&_#achievements]:pt-6!">
        <div className="px-6 pt-20 md:px-12">
          <Chapter>chapter 3 · the proof</Chapter>
        </div>
        <Proof />
      </div>

      {/* CHAPTER 4: NEXT */}
      <section className="ending relative isolate mt-16 flex min-h-[75svh] flex-col justify-between gap-8 rounded-t-[2rem] bg-[#010101] px-6 py-12 text-white md:px-12">
        <Chapter tone="text-white/60">chapter 4 · next</Chapter>
        <TextReveal trigger="scroll" scrollStart="top 85%" splitBy="lines" blur={0} skew={3} duration={1.1}>
          <h2 className="max-w-[14ch] text-[clamp(2.5rem,7vw,6.5rem)] font-medium leading-[1.1] tracking-[-0.05em]">
            The next chapter is still being written.
          </h2>
        </TextReveal>
        <Link
          href="/about"
          onClick={openAbout}
          className="hello-button peer flex h-36 w-36 flex-col items-center justify-center self-end rounded-full bg-white text-center text-[0.95rem] font-medium text-[#010101]"
        >
          Know about me
          <span className="mt-1 text-[0.6rem] font-normal opacity-60">click here</span>
        </Link>
        {/* Same colour flip as the About page button */}
        <span
          aria-hidden="true"
          className="pointer-events-none invisible absolute inset-0 bg-white opacity-0 mix-blend-difference transition-[opacity,visibility] duration-500 peer-hover:visible peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:opacity-100"
        />
      </section>
    </main>
  );
}