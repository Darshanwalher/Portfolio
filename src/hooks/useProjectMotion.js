"use client";

import gsap, { useGSAP } from "@/libs/gsap";

// Extra motion only. It never touches the hero image reveal, hero fades,
// stack chips, section pinning or gallery card rotation.
export default function useProjectMotion(containerRef, slug) {
  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. Scroll progress line
        const bar = document.createElement("div");
        bar.setAttribute("aria-hidden", "true");
        bar.style.cssText =
          "position:fixed;top:0;left:0;width:100%;height:2px;background:#fff;mix-blend-mode:difference;transform-origin:left;pointer-events:none;z-index:200";
        root.appendChild(bar);
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
          }
        );

        // 2. Project info rows enter one by one
        const rows = q("aside dl > div");
        if (rows.length) {
          gsap.from(rows, {
            autoAlpha: 0,
            x: -24,
            duration: 0.8,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: rows[0], start: "top 88%", once: true },
          });
        }

        // 3. Gallery: slow image settle and caption reveal
        q(".rotate-card").forEach((card) => {
          const section = card.parentElement;
          const img = card.querySelector("img");
          const captions = card.querySelectorAll("span");

          gsap.fromTo(
            img,
            { scale: 1.18 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "top top",
                scrub: true,
              },
            }
          );

          gsap.from(captions, {
            autoAlpha: 0,
            y: 24,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: {
              trigger: section,
              start: "top 35%",
              toggleActions: "play none none reverse",
            },
          });
        });

        // 4. Next project: image wipes up, text follows
        const next = root.querySelector("footer > button");
        if (next) {
          const [frame, copy] = next.children;
          const tl = gsap.timeline({
            scrollTrigger: { trigger: next, start: "top 75%", once: true },
          });
          tl.fromTo(
            frame,
            { clipPath: "inset(100% 0 0 0)" },
            { clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: "expo.out" }
          ).from(
            copy.children,
            {
              y: 36,
              clipPath: "inset(0 0 100% 0)",
              duration: 0.9,
              ease: "expo.out",
              stagger: 0.08,
              clearProps: "clipPath,transform",
            },
            "-=0.9"
          );
        }

        return () => bar.remove();
      });

      // Desktop only: hero text drifts away as the overview covers it
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.to(q(".thirdSegment"), {
            y: -70,
            autoAlpha: 0.2,
            ease: "none",
            scrollTrigger: {
              trigger: q(".project-section")[0],
              start: "bottom bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      );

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

          const next = root.querySelector("footer > button");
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
    { scope: containerRef, dependencies: [slug], revertOnUpdate: true }
  );
}