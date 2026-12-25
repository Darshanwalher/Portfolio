"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import TextReveal from "./TextReveal";
import JourneySection from "./JourneySection";
import gsap, { ScrollTrigger, SplitText, useGSAP } from "@/libs/gsap";
import useViewTransition from "@/hooks/useViewTransition";
import { about } from "@/data/about";

// globals.css sets h1/h3/span to mono and h2/p/h4 to Inter,
// so anything that should be Inter gets SANS explicitly.
const SANS = "font-[family-name:var(--font-inter)]";
const MONO = "font-[family-name:var(--font-jetbrains-mono)]";

// Original dark colour of the last section
const DARK = "#010101";

const SECTION = "px-6 py-24 md:px-12 lg:py-28";
// Soft rounded panel that separates chapters instead of a line
const PANEL = `${SECTION} rounded-[2.5rem] bg-[#f5f5f2]`;
const GRID = "grid gap-6 lg:grid-cols-12 lg:gap-x-8";
const BIG_TITLE =
  "text-[clamp(2.2rem,4.4vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.04em]";
// The file lives in /public, so its web address starts at "/"
const RESUME = "/darshanResume.pdf";
const EASE = "ease-[cubic-bezier(0.76,0,0.24,1)]";

// Black strips rise, the words roll over and the arrow drops through
const ResumeButton = () => (
  <a
    href={RESUME}
    download="Darshan-Walher-Resume.pdf"
    className="group relative inline-flex items-center gap-5 overflow-hidden rounded-full border border-[#010101] py-2 pl-7 pr-2 transition-[scale] duration-300 active:scale-95"
  >
    <span aria-hidden="true" className="absolute inset-0 flex">
      {[0, 60, 120, 60, 0].map((delay, i) => (
        <span
          key={i}
          style={{ transitionDelay: `${delay}ms` }}
          className={`-mr-px flex-1 origin-bottom scale-y-0 bg-[#010101] transition-[scale] duration-500 group-hover:scale-y-100 group-focus-visible:scale-y-100 ${EASE}`}
        />
      ))}
    </span>
    <span className="relative block h-6 overflow-hidden leading-6">
      <span className={`block transition-[translate] duration-500 group-hover:-translate-y-6 group-focus-visible:-translate-y-6 ${EASE}`}>
        <span className={`block ${SANS}!`}>Download résumé</span>
        <span aria-hidden="true" className={`block text-white ${SANS}!`}>Download résumé</span>
      </span>
    </span>
    <span aria-hidden="true" className="relative block h-11 w-11 overflow-hidden rounded-full bg-[#010101] text-white transition-colors duration-500 group-hover:bg-white group-hover:text-[#010101] group-focus-visible:bg-white group-focus-visible:text-[#010101]">
      <span className={`relative block transition-[translate] duration-500 group-hover:translate-y-11 group-focus-visible:translate-y-11 ${EASE}`}>
        <span className="flex h-11 items-center justify-center">↓</span>
        <span className="absolute inset-x-0 -top-11 flex h-11 items-center justify-center">↓</span>
      </span>
    </span>
  </a>
);

const ROMAN = ["i.", "ii.", "iii.", "iv.", "v."];

const Label = ({ children, className = "", tone = "text-[#6b6b6b]" }) => (
  <span className={`${MONO} block text-[0.75rem] tracking-[0.06em] ${tone} ${className}`}>
    {children}
  </span>
);

// Hairline that draws left to right (animated by the [data-line] hook below).
const Line = ({ tone = "bg-[#010101]/15" }) => (
  <span
    data-line
    aria-hidden="true"
    className={`absolute left-0 top-0 block h-px w-full origin-left ${tone}`}
  />
);

const ChapterHeader = ({ label, title }) => (
  <div className={GRID}>
    <Label className="lg:col-span-3">{label}</Label>
    <h2 data-fade className={`${BIG_TITLE} lg:col-span-9`}>
      {title}
    </h2>
  </div>
);

function ToolColumn({ group }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div data-item className="relative pt-4">
      <Line tone="bg-[#010101]" />
      <Label className="mb-4">{group.name}</Label>
      <ul onMouseLeave={() => setHovered(null)}>
        {group.items.map((item) => (
          <li
            key={item}
            onMouseEnter={() => setHovered(item)}
            className={`py-1 text-[1.1rem] leading-[1.6] transition-opacity duration-300 ${
              hovered && hovered !== item ? "opacity-35" : "opacity-100"
            }`}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

const AboutPage = () => {
  const containerRef = useRef(null);
  const { navigateTo } = useViewTransition();
  const { hero, story, drive, experience, toolkit, funFact, contact } = about;

  const openContact = (e) => {
    // Let Ctrl/Cmd-click still open a new tab
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigateTo("/contact");
  };

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const q = gsap.utils.selector(root);
      const story = q(".story-text")[0];

      window.scrollTo(0, 0);

      // Reduced motion: show everything in its final state.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(story, { color: "#010101" });
        return;
      }

      // 1. Hero: rule draws, meta rows rise in (after the strip transition lifts)
      gsap.fromTo(
        ".hero-rule",
        { scaleX: 0 },
        { scaleX: 1, transformOrigin: "left", duration: 1.1, ease: "expo.out", delay: 1 }
      );
      gsap.fromTo(
        ".hero-fade",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, delay: 1.15, force3D: true }
      );

      // 2. Story: words turn from grey to black as you scroll
      const split = SplitText.create(story, { type: "words" });
      gsap.fromTo(
        split.words,
        { color: "#c4c4bf" },
        {
          color: "#010101",
          duration: 0.3,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: story, start: "top 78%", end: "bottom 50%", scrub: true },
        }
      );

      // 3. Single elements fade up once
      q("[data-fade]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "expo.out",
            force3D: true,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          }
        );
      });

      // 4. Groups: items rise in with a stagger while their hairlines draw
      q("[data-stagger]").forEach((group) => {
        const items = group.querySelectorAll("[data-item]");
        const lines = group.querySelectorAll("[data-line]");
        gsap
          .timeline({ scrollTrigger: { trigger: group, start: "top 82%", once: true } })
          .fromTo(
            items,
            { opacity: 0, y: 32 },
            { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.1, force3D: true },
            0
          )
          .fromTo(
            lines,
            { scaleX: 0 },
            { scaleX: 1, transformOrigin: "left", duration: 1.1, ease: "expo.out", stagger: 0.1 },
            0
          );
      });

      // 5. Closing card rotates in from the bottom-left corner
      const card = q(".closing-card")[0];
      if (card) {
        gsap.fromTo(
          card,
          { rotate: 6, transformOrigin: "0% 100%" },
          {
            rotate: 0,
            ease: "power1.out",
            force3D: true,
            scrollTrigger: {
              trigger: card.parentElement,
              start: "top bottom",
              end: "top 10%",
              scrub: 0.8,
            },
          }
        );
      }

      // Text splits and fonts change the page height, so measure again.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      return () => split.revert();
    },
    { scope: containerRef }
  );

  return (
    <main
      ref={containerRef}
      className={`relative w-full overflow-x-clip bg-white text-[#010101] ${SANS}`}
    >
      {/* HERO */}
      <section className="px-6 pb-20 pt-36 md:px-12 lg:pt-44">
        <Label>{hero.label}</Label>

        <div className="mt-7">
          <TextReveal delay={0.6} splitBy="lines" blur={0} skew={3} duration={1}>
            <h1
              className={`text-[clamp(3rem,9vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.045em] ${SANS}`}
            >
              {hero.title}
            </h1>
          </TextReveal>
        </div>

        <div className="mt-10 max-w-[34ch] text-balance">
          <TextReveal delay={0.9} splitBy="lines" blur={0} skew={2} duration={0.95}>
            <p className="text-[clamp(1.25rem,2.1vw,1.9rem)] font-medium leading-[1.35] tracking-[-0.02em]">
              {hero.intro}
            </p>
          </TextReveal>
        </div>

        <div className="hero-fade mt-10">
          <ResumeButton />
        </div>

        <div className="mt-16">
          <div className="hero-rule h-px w-full origin-left bg-[#010101]/15" />
          <dl className="grid gap-6 pt-5 sm:grid-cols-3">
            {hero.meta.map(({ label, value }) => (
              <div key={label} className="hero-fade">
                <dt>
                  <Label>{label}</Label>
                </dt>
                <dd className="mt-1.5 text-[1rem]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 01 STORY */}
      <section className={`${SECTION} ${GRID}`}>
        <div className="lg:col-span-3">
          <Label className="sticky top-28">{story.label}</Label>
        </div>
        <div className="lg:col-span-9">
          <p className="story-text text-pretty text-[clamp(1.6rem,3vw,2.6rem)] font-medium leading-[1.25] tracking-[-0.025em] text-[#c4c4bf]">
            {story.text}
          </p>
          <p
            data-fade
            className="mt-12 max-w-[52ch] text-[1.15rem] leading-[1.6] text-[#010101]/65"
          >
            {story.note}
          </p>
        </div>
      </section>

      {/* 02 WHAT DRIVES ME */}
      <section className={PANEL}>
        <ChapterHeader label={drive.label} title={drive.title} />

        <div className={`mt-10 ${GRID}`}>
          <p
            data-fade
            className="max-w-[56ch] text-[clamp(1.05rem,1.5vw,1.4rem)] leading-[1.6] text-[#010101]/65 lg:col-span-7 lg:col-start-4"
          >
            {drive.text}
          </p>
        </div>

        <Label className="mt-16">{drive.habitsLabel}</Label>
        <ol data-stagger className="mt-4">
          {drive.habits.map((habit, i) => (
            <li key={habit.title} data-item className={`relative py-8 ${GRID}`}>
              <Line />
              <Label className="lg:col-span-3">{ROMAN[i]}</Label>
              <h3
                className={`text-[clamp(1.4rem,2.1vw,1.9rem)] font-medium leading-[1.15] tracking-[-0.03em] lg:col-span-4 ${SANS}`}
              >
                {habit.title}
              </h3>
              <p className="max-w-[44ch] text-[1.05rem] leading-[1.6] text-[#010101]/65 lg:col-span-4 lg:col-start-9">
                {habit.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 03 EXPERIENCE */}
      <section className={SECTION}>
        <ChapterHeader label={experience.label} title={experience.company} />

        <div className={`mt-12 ${GRID}`}>
          <div data-fade className="self-start lg:sticky lg:top-28 lg:col-span-3">
            <p className="text-[1.25rem] font-medium tracking-[-0.02em]">{experience.role}</p>
            <Label className="mt-2">{experience.period}</Label>
            <Label className="mt-1">{experience.place}</Label>
          </div>

          <div className="lg:col-span-9">
            <dl data-stagger className="grid gap-8 sm:grid-cols-2">
              {experience.stats.map((stat) => (
                <div key={stat.label} data-item className="relative flex flex-col-reverse pt-4">
                  <Line tone="bg-[#010101]" />
                  <dt>
                    <Label>{stat.label}</Label>
                  </dt>
                  <dd className="mb-1 text-[clamp(3rem,7vw,6rem)] font-medium leading-none tracking-[-0.055em]">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <ul data-stagger className="mt-12">
              {experience.points.map((point) => (
                <li key={point} data-item className="relative py-6">
                  <Line />
                  <p className="max-w-[62ch] text-[clamp(1.1rem,1.6vw,1.4rem)] leading-[1.55]">{point}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 04 JOURNEY */}
      {/* The wrapper removes the line that JourneySection draws on top */}
      <div className="rounded-[2.5rem] bg-[#f5f5f2] [&>section]:border-t-0!">
        <JourneySection />
      </div>

      {/* 05 TOOLKIT */}
      <section className={SECTION}>
        <ChapterHeader label={toolkit.label} title={toolkit.title} />

        <div
          data-stagger
          className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-8"
        >
          {toolkit.groups.map((group) => (
            <ToolColumn key={group.name} group={group} />
          ))}
        </div>
      </section>

      {/* 06 FUN FACT */}
      <section className={PANEL}>
        <ChapterHeader label={funFact.label} title={funFact.title} />

        <div data-stagger className={`mt-12 ${GRID}`}>
          {funFact.items.map((item, i) => (
            <div
              key={item.tag}
              data-item
              className={`relative pt-4 lg:col-span-3 ${i === 0 ? "lg:col-start-4" : ""}`}
            >
              <Line tone="bg-[#010101]" />
              <Label>{item.tag}</Label>
              <p className="mt-3 text-[clamp(1.4rem,2vw,1.75rem)] font-medium leading-[1.2] tracking-[-0.02em]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 07 SAY HELLO: fits in one screen */}
      <section id="contact" className="relative z-10">
        <div
          style={{ backgroundColor: DARK }}
          className="closing-card relative flex h-svh min-h-[600px] flex-col overflow-hidden px-6 pb-6 pt-20 text-white will-change-transform md:px-12"
        >
          <div className="my-auto">
            <Label tone="opacity-60">{contact.label}</Label>

            <div className="mt-5">
              <TextReveal
                trigger="scroll"
                scrollStart="top 80%"
                splitBy="lines"
                blur={0}
                skew={3}
                duration={1.1}
              >
                {/* leading 1.1 stops the g's being cut off */}
                <h2 className="max-w-[12ch] text-inherit text-[clamp(2.5rem,min(8vw,12vh),7rem)] font-medium leading-[1.1] tracking-[-0.045em]">
                  {contact.title}
                </h2>
              </TextReveal>
            </div>

            <div className="mt-6 opacity-70">
              <p data-fade className="max-w-[52ch] text-[1.1rem] leading-[1.6] text-inherit">
                {contact.text}
              </p>
            </div>
          </div>

          <Link
            href="/contact"
            onClick={openContact}
            className="peer absolute bottom-24 right-6 z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white text-[#010101] text-[0.95rem] font-medium transition-[scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 focus-visible:scale-110 md:right-12 md:h-32 md:w-32"
          >
            Say hello
            <span className="mt-1 text-[0.6rem] font-normal opacity-60">click me</span>
          </Link>

          <div className="relative flex justify-end pt-5 text-[0.85rem]">
            <span aria-hidden="true" className="absolute left-0 top-0 h-px w-full bg-current opacity-15" />
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="editorial-link relative z-20 cursor-pointer opacity-60 transition-opacity duration-300 hover:opacity-100"
            >
              Back to top <span aria-hidden="true">↑</span>
            </button>
          </div>

          {/* A circle grows from the button and flips the colours it passes over.
              It only scales, so the browser never repaints the card. */}
          <span
            aria-hidden="true"
            className="pointer-events-none invisible absolute bottom-[9.5rem] right-[5rem] z-30 h-[300vmax] w-[300vmax] translate-x-1/2 translate-y-1/2 scale-0 rounded-full bg-white mix-blend-difference transition-[scale,visibility] duration-[1100ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform peer-hover:visible peer-hover:scale-100 peer-focus-visible:visible peer-focus-visible:scale-100 motion-reduce:transition-none md:bottom-[10rem] md:right-[7rem]"
          />
        </div>
      </section>
    </main>
  );
};

export default AboutPage;