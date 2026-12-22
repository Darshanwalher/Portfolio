"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import TextReveal from "./TextReveal";
import gsap, { ScrollTrigger, SplitText, useGSAP } from "@/libs/gsap";
import useViewTransition from "@/hooks/useViewTransition";
import { about } from "@/data/about";
import { projects } from "@/data/projects";

// globals.css sets h1/h3/span to mono and h2/p/h4 to Inter,
// so anything that should be Inter gets SANS explicitly.
const SANS = "font-[family-name:var(--font-inter)]";
const MONO = "font-[family-name:var(--font-jetbrains-mono)]";

const SECTION = "border-t border-[#010101] px-6 py-24 md:px-12 lg:py-28";
const GRID = "grid gap-6 lg:grid-cols-12 lg:gap-x-8";
const BIG_TITLE =
  "text-[clamp(2.2rem,4.4vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.04em]";
const ROMAN = ["i.", "ii.", "iii.", "iv.", "v."];

// Group projects by year (ascending) for the journey chapter.
const timeline = [...new Set(projects.map((p) => p.year))]
  .sort()
  .map((year) => ({ year, items: projects.filter((p) => p.year === year) }));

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
  const { hero, story, drive, journey, toolkit, funFact, contact } = about;

  const mailto = contact.email ? `mailto:${contact.email}` : null;
  const links = contact.links.filter((l) => l.href);

  // Same behaviour as the Navbar: keep new-tab / modified clicks native.
  const handleNavigate = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateTo(href);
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
          { rotate: 10, transformOrigin: "0% 100%" },
          {
            rotate: 0,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: card.parentElement,
              start: "top bottom",
              end: "top 25%",
              scrub: true,
            },
          }
        );
      }

      // 6. Mouse only: the Say hello button follows the cursor a little
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine)", () => {
        const cleanups = [];
        q(".magnet").forEach((el) => {
          const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
          const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
          const move = (e) => {
            const r = el.getBoundingClientRect();
            x((e.clientX - r.left - r.width / 2) * 0.3);
            y((e.clientY - r.top - r.height / 2) * 0.3);
          };
          const leave = () => {
            x(0);
            y(0);
          };
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          });
        });
        return () => cleanups.forEach((fn) => fn());
      });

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
      <section className={SECTION}>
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

      {/* 03 JOURNEY */}
      <section className={SECTION}>
        <ChapterHeader label={journey.label} title={journey.title} />

        <div data-stagger className={`mt-14 gap-y-12 ${GRID}`}>
          <div data-item className="relative pt-5 lg:col-span-4">
            <Line />
            <p className={`${BIG_TITLE} text-[#8a8a85]`}>{journey.now.title}</p>
            <p className="mt-4 max-w-[34ch] text-[1rem] leading-[1.6] text-[#010101]/65">
              {journey.now.text}
            </p>
          </div>

          {timeline.map(({ year, items }) => (
            <div key={year} data-item className="relative pt-5 lg:col-span-4">
              <Line />
              <p className={BIG_TITLE}>{year}</p>
              {journey.descriptions[year] && (
                <p className="mb-5 mt-4 max-w-[34ch] text-[1rem] leading-[1.6] text-[#010101]/65">
                  {journey.descriptions[year]}
                </p>
              )}
              <ul
                className={`text-[1.1rem] leading-[2] ${
                  items.length > 4 ? "sm:columns-2 sm:gap-x-6" : ""
                }`}
              >
                {items.map((project) => (
                  <li key={project.slug} className="break-inside-avoid">
                    <Link
                      href={`/project/${project.slug}`}
                      onClick={(e) => handleNavigate(e, `/project/${project.slug}`)}
                      className="editorial-link"
                    >
                      {project.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 04 TOOLKIT */}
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

      {/* 05 FUN FACT */}
      <section className={SECTION}>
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

      {/* 06 SAY HELLO */}
      <section id="contact" className="relative z-10 pt-10">
        <div className="closing-card flex min-h-[90vh] flex-col justify-between bg-[#010101] px-6 pb-8 pt-24 text-white shadow-[0_-30px_80px_rgba(0,0,0,0.22)] md:px-12 md:pt-28">
          <div>
            <Label tone="text-white/60">{contact.label}</Label>

            <div className="mt-7">
              <TextReveal
                trigger="scroll"
                scrollStart="top 80%"
                splitBy="lines"
                blur={0}
                skew={3}
                duration={1.1}
              >
                <h2
                  className={`max-w-[12ch] text-[clamp(3rem,9vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.045em]`}
                >
                  {contact.title}
                </h2>
              </TextReveal>
            </div>

            <p
              data-fade
              className="mt-10 max-w-[52ch] text-[1.15rem] leading-[1.6] text-white/70"
            >
              {contact.text}
            </p>

            {mailto && (
              <div className="mt-16 flex flex-wrap items-center justify-between gap-8">
                <a
                  href={mailto}
                  className="editorial-link text-[clamp(1.4rem,2.4vw,2rem)] font-medium tracking-[-0.02em]"
                >
                  {contact.email}
                </a>
                <a
                  href={mailto}
                  className="magnet flex h-28 w-28 items-center justify-center rounded-full bg-white text-[0.95rem] font-medium text-[#010101] md:h-32 md:w-32"
                >
                  Say hello
                </a>
              </div>
            )}
          </div>

          <div className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 text-[0.85rem] text-white/60">
            <div className="flex gap-8">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link transition-colors duration-300 hover:text-white"
                >
                  {link.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="editorial-link cursor-pointer transition-colors duration-300 hover:text-white"
            >
              Back to top <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;