"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import InfiniteCarousel from "@/components/InfiniteCarousel";
import TextReveal from "@/components/TextReveal";
import Achievements from "@/components/Achievements";
import useViewTransition from "@/hooks/useViewTransition";
import gsap, { ScrollTrigger, SplitText, useGSAP } from "@/libs/gsap";
import { projects } from "@/data/projects";
import { contact } from "@/data/contact";

// The "!" beats the mono font that globals.css gives every h1 and span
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
const CHAPTERS = ["Hello", "The work", "The proof", "Next"];

const Chapter = ({ children, tone = "text-[#6b6b6b]" }) => (
  <p className={`chapter-label text-[0.75rem] tracking-[0.06em] ${MONO}! ${tone}`}>{children}</p>
);

// A window into the projects, set inside the headline
function Peek({ onOpen }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % projects.length), 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <button
      type="button"
      onClick={() => onOpen(`/project/${projects[i].slug}`)}
      aria-label={`Open ${projects[i].title}`}
      className={`peek relative mx-[0.18em] inline-block h-[0.74em] w-[1.6em] cursor-pointer overflow-hidden rounded-full bg-[#f5f5f2] align-baseline transition-[width] duration-700 hover:w-[2.4em] ${EASE}`}
    >
      {projects.map((p, n) => (
        <img
          key={p.slug}
          src={p.coverImage.replace("w=1600", "w=600")}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-[clip-path,scale] duration-700 ${EASE} ${
            n === i ? "z-10 scale-100 [clip-path:inset(0_0_0_0)]" : "scale-125 [clip-path:inset(100%_0_0_0)] delay-300"
          }`}
        />
      ))}
    </button>
  );
}

export default function Home() {
  const rootRef = useRef(null);
  const cursor = useRef(null);
  const timer = useRef(null);
  const [active, setActive] = useState(null);
  const [shown, setShown] = useState(projects[0]); // stays filled while fading out
  const [zoom, setZoom] = useState(1);
  const [chapter, setChapter] = useState(0);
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
      // Tracks which chapter is on screen, for the side rail
      gsap.utils.toArray("[data-chapter]").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => self.isActive && setChapter(Number(el.dataset.chapter)),
        });
      });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Headline lines swing up, then the picture window opens
      gsap.from(".line", { yPercent: 110, skewY: 3, duration: 1.25, ease: "expo.out", stagger: 0.1, delay: 0.6 });
      gsap.from(".peek", { width: 0, marginLeft: 0, marginRight: 0, duration: 1.4, ease: "expo.inOut", delay: 1, clearProps: "width,margin" });

      // Two rows of project names slide against each other as you scroll
      gsap.utils.toArray(".names").forEach((row, i) => {
        gsap.fromTo(
          row,
          { xPercent: i ? -30 : 0 },
          { xPercent: i ? 0 : -30, ease: "none", scrollTrigger: { trigger: ".marquee", start: "top bottom", end: "bottom top", scrub: 0.6 } }
        );
      });

      // A line draws across the four steps as you scroll
      gsap.from(".steps-line", { scaleX: 0, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 85%", end: "top 40%", scrub: true } });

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
        { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: ".story", start: "top 85%", end: "bottom 50%", scrub: true } }
      );

      // The four step cards rise one after another
      gsap.from(".step-card", {
        y: 48,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".steps", start: "top 85%", once: true },
      });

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
        gsap.from(el, { x: -24, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });

      // The carousel and the ending grow into place as they arrive
      gsap.fromTo(".stage", { scale: 0.93 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".stage", start: "top bottom", end: "top 30%", scrub: true } });
      gsap.fromTo(
        ".ending",
        { scale: 0.9, transformOrigin: "50% 100%" },
        { scale: 1, ease: "none", scrollTrigger: { trigger: ".ending", start: "top bottom", end: "bottom bottom", scrub: true } }
      );

      // Mouse only: a "View" bubble trails the cursor over the carousel
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine)", () => {
        const x = gsap.quickTo(cursor.current, "x", { duration: 0.5, ease: "power3" });
        const y = gsap.quickTo(cursor.current, "y", { duration: 0.5, ease: "power3" });
        const move = (e) => {
          x(e.clientX);
          y(e.clientY);
        };
        window.addEventListener("pointermove", move, { passive: true });
        return () => window.removeEventListener("pointermove", move);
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

  const goTo = (n) => rootRef.current.querySelector(`[data-chapter="${n}"]`)?.scrollIntoView({ behavior: "smooth" });

  const layer = (visible) =>
    `col-start-1 row-start-1 flex items-center justify-between gap-8 transition-opacity duration-500 motion-reduce:transition-none ${
      visible ? "opacity-100" : "pointer-events-none opacity-0"
    }`;

  return (
    <main ref={rootRef} className="relative w-full overflow-x-clip bg-white text-[#010101]">
      {/* Chapter rail: inverts itself, so it reads on white and black */}
      <nav aria-label="Chapters" className="fixed right-3 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 text-white mix-blend-difference lg:flex">
        {CHAPTERS.map((name, i) => (
          <button key={name} type="button" onClick={() => goTo(i)} aria-label={name} aria-current={chapter === i ? "step" : undefined} className="group flex cursor-pointer items-center gap-3 py-1">
            <span className={`translate-x-2 text-[0.7rem] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 ${MONO}!`}>{name}</span>
            <span className={`h-px bg-white transition-all duration-500 ${EASE} ${chapter === i ? "w-7" : "w-3"}`} />
          </button>
        ))}
      </nav>

      <div
        ref={cursor}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-20 hidden [@media(pointer:fine)]:block"
      >
        <div className={`-ml-10 -mt-10 flex h-20 w-20 items-center justify-center rounded-full bg-white text-[0.8rem] font-medium shadow-xl transition-[scale,opacity] duration-500 ${EASE} ${active ? "scale-100 opacity-100" : "scale-0 opacity-0"}`}>
          View ↗
        </div>
      </div>

      {/* CHAPTER 1: HELLO */}
      <section data-chapter="0" className="hello-wrap overflow-hidden">
        <div className="hello flex min-h-svh flex-col justify-center gap-6 px-6 pb-10 pt-28 md:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Chapter>chapter 1 · hello</Chapter>
            <p className="hello-meta flex items-center gap-2.5 rounded-full bg-[#f5f5f2] px-4 py-2 text-[0.85rem]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#1f8a4c] motion-safe:animate-pulse" />
              {contact.status}
            </p>
          </div>
          <h1 className={`text-[clamp(2.5rem,min(8.5vw,16vh),9rem)] font-medium leading-[1.05] tracking-[-0.05em] ${SANS}`}>
            <span className={`block overflow-hidden pb-[0.06em] ${SANS}`}>
              <span className={`line block origin-bottom-left ${SANS}`}>I build full-stack</span>
            </span>
            <span className={`block overflow-hidden pb-[0.1em] ${SANS}`}>
              <span className={`line block origin-bottom-left ${SANS}`}>
                and AI
                <Peek onOpen={navigateTo} />
                products.
              </span>
            </span>
          </h1>
          <div className="relative flex flex-wrap justify-between gap-3 pt-5">
            <span aria-hidden="true" className="hello-line absolute inset-x-0 top-0 h-px origin-left bg-[#010101]/15" />
            <p className="hello-meta">Darshan Walher, Computer Engineering student</p>
            <p className="hello-meta text-[#010101]/50">Scroll to read the story ↓</p>
          </div>
        </div>
      </section>

      <div data-chapter="1">
        {/* Project names drifting in opposite directions */}
        <div aria-hidden="true" className="marquee overflow-hidden border-y border-[#010101]/15 py-4">
          {[projects.slice(0, 6), projects.slice(6)].map((group, row) => (
            <div key={row} className="names flex w-max whitespace-nowrap">
              {[...group, ...group].map((p, i) => (
                <p key={i} className={`px-6 text-[clamp(2.5rem,6vw,5.5rem)] font-medium leading-[1.15] tracking-[-0.05em] ${row ? "text-transparent [-webkit-text-stroke:1px_#010101]" : ""}`}>
                  {p.title}
                </p>
              ))}
            </div>
          ))}
        </div>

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
            <p className="story max-w-[34ch] text-[clamp(1.35rem,2.2vw,2rem)] font-medium leading-[1.4] tracking-[-0.02em]">{STORY}</p>
          </div>

          <div className="steps relative pt-6">
            <span aria-hidden="true" className="steps-line absolute inset-x-0 top-0 h-px origin-left bg-[#010101]" />
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => (
                <li key={step} className="step-card">
                  <div className={`group relative flex h-52 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-[#f5f5f2] p-7 transition-[color,translate] duration-700 hover:-translate-y-2 hover:text-white ${EASE}`}>
                    <span aria-hidden="true" className={`absolute inset-0 translate-y-full rounded-[1.75rem] bg-[#0c0c0c] transition-transform duration-700 group-hover:translate-y-0 ${EASE}`} />
                    <span aria-hidden="true" className={`absolute -bottom-8 -right-2 text-[9rem] font-medium leading-none tracking-[-0.08em] opacity-[0.06] transition-[translate] duration-700 group-hover:-translate-y-6 ${SANS} ${EASE}`}>{i + 1}</span>
                    <p className={`relative text-[0.75rem] opacity-50 ${MONO}!`}>0{i + 1}</p>
                    <p className="relative text-[1.5rem] font-medium tracking-[-0.03em]">{step}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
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

          <div className="relative z-10 grid items-center bg-white px-6 md:px-12" style={{ height: BAR_H }}>
            {/* Hairline fills to show where this project sits among all of them */}
            <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-[#010101]/12 md:inset-x-12">
              <span
                className={`block h-full origin-left bg-[#010101] transition-transform duration-700 ${EASE}`}
                style={{ transform: `scaleX(${active ? (index + 1) / projects.length : 0})` }}
              />
            </span>

            <div className={layer(!active)}>
              <p>Selected Projects</p>
              <p className="hidden text-[#010101]/50 md:block">{projects.length} projects. Hover to pause, click to open.</p>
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
              <p className="detail hidden max-w-[52ch] text-[0.95rem] leading-[1.5] text-[#010101]/70 md:block">{shown.description}</p>
            </div>
          </div>
        </section>
      </div>

      {/* CHAPTER 3: THE PROOF */}
      <div data-chapter="2" className="flex flex-col lg:h-svh [&_#achievements]:border-t-0! lg:[&_#achievements]:h-auto! lg:[&_#achievements]:min-h-0 lg:[&_#achievements]:flex-1 lg:[&_#achievements]:pt-6!">
        <div className="px-6 pt-20 md:px-12">
          <Chapter>chapter 3 · the proof</Chapter>
        </div>
        <Proof />
      </div>

      {/* CHAPTER 4: NEXT */}
      <section data-chapter="3" className="ending relative isolate mx-3 mb-3 mt-16 flex min-h-[75svh] flex-col justify-between gap-8 overflow-hidden rounded-[2.5rem] bg-[#0c0c0c] bg-[radial-gradient(60%_80%_at_85%_0%,rgba(255,255,255,0.12),transparent)] px-6 py-12 text-white md:mx-6 md:mb-6 md:px-12">
        <Chapter tone="text-white/60">chapter 4 · next</Chapter>
        <TextReveal trigger="scroll" scrollStart="top 85%" splitBy="lines" blur={0} skew={3} duration={1.1}>
          <h2 className="max-w-[14ch] text-[clamp(2.5rem,7vw,6.5rem)] font-medium leading-[1.1] tracking-[-0.05em]">
            The next chapter is still being written.
          </h2>
        </TextReveal>
        <Link
          href="/about"
          onClick={openAbout}
          className="hello-button peer flex h-36 w-36 flex-col items-center justify-center self-end rounded-full bg-white text-center text-[0.95rem] font-medium text-[#010101] transition-[scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 focus-visible:scale-110"
        >
          Know about me
          <span className="mt-1 text-[0.6rem] font-normal opacity-60">click here</span>
        </Link>
        {/* A circle grows from the button and flips the colours it passes over */}
        <span
          aria-hidden="true"
          className="pointer-events-none invisible absolute bottom-[7.5rem] right-[6rem] z-30 h-[300vmax] w-[300vmax] translate-x-1/2 translate-y-1/2 scale-0 rounded-full bg-white mix-blend-difference transition-[scale,visibility] duration-[1100ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform peer-hover:visible peer-hover:scale-100 peer-focus-visible:visible peer-focus-visible:scale-100 motion-reduce:transition-none md:right-[7.5rem]"
        />
      </section>
    </main>
  );
}