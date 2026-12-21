"use client";

import { useRef } from "react";
import TextReveal from "./TextReveal";
import gsap, { ScrollTrigger, useGSAP } from "@/libs/gsap";
import useViewTransition from "@/hooks/useViewTransition";

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const SANS = "font-[family-name:var(--font-inter)]";
const MONO = "font-[family-name:var(--font-jetbrains-mono)]";

function splitIntoParagraphs(text) {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function SplitHoverText({ text }) {
  return (
    <span aria-hidden="true" className="nav-split">
      {["base", "clone"].map((layer) => (
        <span key={layer} className={`nav-split-layer nav-split-layer--${layer}`}>
          {text.split("").map((char, i) => (
            <span key={i} className="nav-split-char" style={{ transitionDelay: `${i * 18}ms` }}>
              {char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

function NavButton({ label, onClick, before, after }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group inline-flex cursor-pointer items-center gap-2 text-[0.72rem] uppercase tracking-[0.14em] text-[#010101]/60 transition-colors duration-300 hover:text-[#010101]"
    >
      {before && <span aria-hidden="true">{before}</span>}
      <SplitHoverText text={label} />
      {after && <span aria-hidden="true">{after}</span>}
    </button>
  );
}

const ProjectPage = ({ project, nextProject }) => {
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const { navigateTo } = useViewTransition();

  const gallery = project.gallery ?? [];
  const paragraphs = splitIntoParagraphs(project.longDescription);
  const links = [
    ["Visit live site", project.liveUrl?.trim()],
    ["View source code", project.githubUrl?.trim()],
  ].filter(([, href]) => href);
  const facts = [
    ["Role", project.role],
    ["Discipline", project.category],
    ["Year", project.year],
    ["Team", project.team?.join(", ")],
  ].filter(([, value]) => value);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      window.scrollTo(0, 0);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(imageRef.current, { clipPath: "inset(0 0 0% 0)", scale: 1 });
        gsap.set(".hero-fade, .overview-fade", { opacity: 1, y: 0 });
        gsap.set(".hero-rule", { scaleX: 1 });
        gsap.set(".rotate-card", { rotate: 0 });
        gsap.set(".gallery-img", { scale: 1 });
        return;
      }

      gsap.to(imageRef.current, {
        clipPath: "inset(0 0 0% 0)",
        scale: 1,
        duration: 1.6,
        ease: "expo.out",
        delay: 0.7,
        force3D: true,
        onComplete: () => gsap.set(imageRef.current, { clearProps: "willChange" }),
      });

      gsap.fromTo(
        ".hero-rule",
        { scaleX: 0 },
        { scaleX: 1, transformOrigin: "left", duration: 1, ease: "expo.out", delay: 0.65, stagger: 0.1 }
      );

      gsap.fromTo(
        ".hero-fade",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, delay: 0.95, force3D: true }
      );

      gsap.to(".hero-parallax", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: { trigger: ".hero-section", start: "top top", end: "bottom top", scrub: true },
      });

      gsap.fromTo(
        ".overview-fade",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: ".overview-section", start: "top 75%", once: true },
        }
      );

      const sections = gsap.utils.toArray(".project-section");

      sections.forEach((section, idx) => {
        const card = section.querySelector(".rotate-card");
        const img = section.querySelector(".gallery-img");

        if (card) {
          gsap.to(card, {
            rotate: 0,
            ease: "none",
            force3D: true,
            scrollTrigger: { trigger: section, start: "top bottom", end: "top 20%", scrub: true },
          });
        }

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.1 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true },
            }
          );
        }

        if (idx < sections.length - 1) {
          ScrollTrigger.create({
            trigger: section,
            start: "bottom bottom",
            end: "bottom top",
            pin: true,
            pinSpacing: false,
          });
        }
      });

      ScrollTrigger.refresh();

      // Mouse only: magnetic links and a "View" cursor on Next Project
      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const cleanups = [];
          const listen = (el, type, fn) => {
            el.addEventListener(type, fn);
            cleanups.push(() => el.removeEventListener(type, fn));
          };

          q('a[target="_blank"]').forEach((link) => {
            const x = gsap.quickTo(link, "x", { duration: 0.4, ease: "power3" });
            const y = gsap.quickTo(link, "y", { duration: 0.4, ease: "power3" });
            listen(link, "pointermove", (e) => {
              const r = link.getBoundingClientRect();
              x((e.clientX - r.left - r.width / 2) * 0.25);
              y((e.clientY - r.top - r.height / 2) * 0.35);
            });
            listen(link, "pointerleave", () => {
              x(0);
              y(0);
            });
          });

          const next = root.querySelector('footer button[aria-label^="View next project"]');
          if (next) {
            const dot = document.createElement("div");
            dot.textContent = "View";
            dot.setAttribute("aria-hidden", "true");
            dot.style.cssText =
              "position:fixed;top:0;left:0;width:88px;height:88px;border-radius:50%;background:#010101;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;pointer-events:none;visibility:hidden;z-index:200";
            root.appendChild(dot);
            cleanups.push(() => dot.remove());

            gsap.set(dot, { xPercent: -50, yPercent: -50, scale: 0 });
            const x = gsap.quickTo(dot, "x", { duration: 0.45, ease: "power3" });
            const y = gsap.quickTo(dot, "y", { duration: 0.45, ease: "power3" });
            const show = (on) =>
              gsap.to(dot, {
                scale: on ? 1 : 0,
                autoAlpha: on ? 1 : 0,
                duration: 0.35,
                overwrite: "auto",
              });

            listen(next, "pointerenter", (e) => {
              gsap.set(dot, { x: e.clientX, y: e.clientY });
              show(true);
            });
            listen(next, "pointermove", (e) => {
              x(e.clientX);
              y(e.clientY);
            });
            listen(next, "pointerleave", () => show(false));
          }

          return () => cleanups.forEach((fn) => fn());
        }
      );
    },
    { scope: containerRef, dependencies: [project.slug], revertOnUpdate: true }
  );

  const goHome = () => navigateTo("/");

  return (
    <main ref={containerRef} className="relative w-full overflow-x-clip bg-white text-[#010101]">
      {/* HERO */}
      <section className="project-section hero-section relative z-10 min-h-screen w-full bg-white lg:h-screen">
        <div className="grid min-h-screen w-full grid-cols-1 gap-10 px-6 pt-28 pb-10 md:px-12 lg:h-full lg:grid-cols-12 lg:gap-x-8 lg:pt-[6.75rem] lg:pb-[3.25rem]">
          <div className="flex items-center justify-between lg:col-span-1 lg:flex-col lg:items-start">
            <TextReveal delay={0.5} blur={0} skew={3} duration={0.9}>
              <h3 className="text-[1.4rem] font-medium tabular-nums md:text-[1.85rem]">{project.number}</h3>
            </TextReveal>
            <span className="text-[0.75rem] text-[#010101]/50 lg:hidden">
              {project.category}, {project.year}
            </span>
            <div aria-hidden="true" className="hero-fade hidden flex-col items-start gap-3 lg:flex">
              <span className="block h-12 w-px overflow-hidden bg-[#010101]/10">
                <span className="scroll-cue-line block h-full w-full bg-[#010101]" />
              </span>
              <span className="rotate-180 text-[0.7rem] text-[#010101]/45 [writing-mode:vertical-rl]">Scroll</span>
            </div>
          </div>

          <div className="h-[52vh] w-full sm:h-[60vh] lg:col-span-4 lg:h-full">
            <div className="relative h-full w-full overflow-hidden bg-[#f2f2ef]">
              <div className="hero-parallax h-full w-full">
                <img
                  ref={imageRef}
                  fetchPriority="high"
                  style={{ clipPath: "inset(0 0 100% 0)", willChange: "transform, clip-path" }}
                  className="h-full w-full scale-[1.7] object-cover"
                  src={project.heroImage || project.coverImage}
                  alt={project.title}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-end lg:col-span-7 lg:h-full lg:pl-[clamp(1.5rem,4vw,5.5rem)]">
            <TextReveal delay={0.8} ease="power4.out" splitBy="chars" blur={0} skew={4} duration={0.95}>
              <h1 className="text-[clamp(2.5rem,5.5vw,5.35rem)] font-medium leading-[0.98] tracking-[-0.04em]">
                {project.title}
              </h1>
            </TextReveal>
            <div className="mt-4">
              <TextReveal delay={0.86} splitBy="words" blur={0} skew={2} duration={0.9}>
                <h3 className="text-[clamp(1rem,1.6vw,1.45rem)] text-[#010101]/55">{project.subtitle}</h3>
              </TextReveal>
            </div>
            <div className="mt-7 max-w-[48ch] text-balance">
              <TextReveal delay={0.92} splitBy="lines" blur={0} skew={2} duration={0.95}>
                <p className="text-[1rem] leading-[1.68] text-[#010101]/80 md:text-[1.12rem]">{project.description}</p>
              </TextReveal>
            </div>

            {project.tags?.length > 0 && (
              <ul className="hero-fade mt-7 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li key={tag} className="border border-[#010101]/15 px-3 py-1 text-[0.78rem] text-[#010101]/65">
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            <div className="hero-rule mt-8 h-px w-full bg-[#010101]/12" />
            <div className="hero-fade flex flex-wrap items-center justify-between gap-6 pt-5">
              <div className="flex flex-wrap gap-8">
                {links.map(([label, href]) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="editorial-link text-[0.85rem]">
                    {label} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
              <NavButton label="All Work" onClick={goHome} before="←" />
            </div>
          </div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section className="project-section overview-section relative z-20 min-h-screen w-full bg-white">
        <div className="flex min-h-screen w-full flex-col justify-center gap-12 px-6 py-16 md:px-12 lg:gap-14">
          <header className="overview-fade grid gap-8 lg:grid-cols-12 lg:items-end">
            <h2 className="text-balance text-[clamp(2.2rem,5vw,4.8rem)] font-medium leading-none tracking-[-0.045em] lg:col-span-8">
              {project.subtitle}
            </h2>
            <p className="max-w-[42ch] text-pretty text-[1.05rem] leading-[1.6] text-[#010101]/65 lg:col-span-4">
              {project.description}
            </p>
          </header>

          <div className="grid gap-x-12 gap-y-12 border-t border-[#010101] pt-8 lg:grid-cols-12">
            {/* Project facts + Masked Tech Stack */}
            <aside className="overview-fade lg:col-span-4">
              <dl className="divide-y divide-[#010101]/10">
                {facts.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[7rem_1fr] gap-4 py-3 first:pt-0">
                    <dt className="text-[0.85rem] text-[#010101]/45">{label}</dt>
                    <dd className="text-[0.95rem] leading-[1.5]">{value}</dd>
                  </div>
                ))}
              </dl>

              {project.stack?.length > 0 && (
                <div className="mt-8 border-t border-[#010101]/10 pt-5">
                  <span className={`mb-3 block text-[0.75rem] uppercase tracking-[0.14em] text-[#010101]/45 ${MONO}`}>
                    Built with
                  </span>
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
                    {project.stack.map((tech, idx) => (
                      <div key={tech} className="inline-flex items-baseline gap-2.5">
                        <TextReveal
                          trigger="scroll"
                          scrollStart="top 92%"
                          splitBy="chars"
                          blur={0}
                          skew={3}
                          duration={0.65}
                          delay={idx * 0.035}
                        >
                          <span className={`text-[1.05rem] font-medium tracking-[-0.02em] text-[#010101]/85 transition-colors duration-300 hover:text-[#010101] ${SANS}`}>
                            {tech}
                          </span>
                        </TextReveal>
                        {idx < project.stack.length - 1 && (
                          <span aria-hidden="true" className="text-[0.8rem] text-[#010101]/25">
                            /
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>

            {/* Story: structured 3-beat narrative with lead paragraph */}
            <div className="overview-fade lg:col-span-8">
              <div className="max-w-[66ch] space-y-5 text-pretty">
                {paragraphs.map((para, i) => (
                  <p
                    key={i}
                    className={
                      i === 0
                        ? "text-[clamp(1.1rem,1.5vw,1.3rem)] leading-[1.6] text-[#010101]"
                        : "text-[1rem] leading-[1.75] text-[#010101]/68"
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY */}
      {gallery.map((src, idx) => (
        <section key={idx} style={{ zIndex: 30 + idx }} className="project-section relative h-screen w-full">
          <div
            style={{ transformOrigin: "bottom left" }}
            className="rotate-card relative h-full w-full rotate-[30deg] overflow-hidden bg-[#0a0a0a] shadow-[0_-30px_80px_rgba(0,0,0,0.28)]"
          >
            <img
              decoding="async"
              className="gallery-img h-full w-full object-cover"
              src={src}
              alt={`${project.title} preview ${idx + 1}`}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-6 pb-6 text-white md:px-12 md:pb-8">
              <span className="text-[1rem]">{project.title}</span>
              <span className="text-[0.85rem] tabular-nums">
                {idx + 1} of {gallery.length}
              </span>
            </div>
          </div>
        </section>
      ))}

      {/* FOOTER */}
      <footer style={{ zIndex: 30 + gallery.length }} className="project-section relative h-screen w-full">
        <div
          style={{ transformOrigin: "bottom left" }}
          className="rotate-card flex h-full w-full rotate-[30deg] flex-col justify-between bg-white px-6 py-12 shadow-[0_-30px_80px_rgba(0,0,0,0.22)] md:px-12 md:py-16"
        >
          <div className="flex items-end justify-between border-b border-[#010101] pb-5">
            <span className="text-[0.9rem]">
              Next project: {nextProject.category}, {nextProject.year}
            </span>
            <span className="text-[clamp(2rem,4.5vw,4rem)] font-light leading-none tabular-nums text-[#010101]/20">
              {nextProject.number}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigateTo(`/project/${nextProject.slug}`)}
            aria-label={`View next project: ${nextProject.title}`}
            className="group my-auto flex w-full cursor-pointer flex-col-reverse items-start gap-8 py-8 text-left lg:flex-row lg:items-end lg:justify-between"
          >
            <div>
              <h2 className="text-[clamp(2.6rem,8vw,8rem)] font-medium leading-[0.95] tracking-[-0.05em]">
                {nextProject.title}
              </h2>
              <p className="mt-3 text-[clamp(1rem,1.5vw,1.4rem)] text-[#010101]/55">{nextProject.subtitle}</p>
              <div className="mt-8 flex items-center gap-4 text-[0.85rem]">
                <SplitHoverText text="View Project" />
                <span aria-hidden="true" className={`h-px w-8 bg-[#010101] transition-all duration-500 ${EASE} group-hover:w-20`} />
              </div>
            </div>
            <div className="aspect-[300/420] w-[50%] max-w-[300px] shrink-0 overflow-hidden bg-[#f2f2ef] lg:w-[22%]">
              <img
                src={nextProject.coverImage}
                alt={nextProject.title}
                className={`h-full w-full scale-[1.08] object-cover transition-transform duration-700 ${EASE} group-hover:scale-100`}
              />
            </div>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#010101]/12 pt-5">
            <NavButton label="All Work" onClick={goHome} before="←" />
            <span className="hidden text-[0.75rem] text-[#010101]/40 sm:inline">Darshan Walher</span>
            <NavButton label="Back to Top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} after="↑" />
          </div>
        </div>
      </footer>
    </main>
  );
};

export default ProjectPage;