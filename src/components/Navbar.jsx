"use client";

import useViewTransition from "@/hooks/useViewTransition";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "#contact" },
];

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

function PathnameSync({ onChange }) {
  const pathname = usePathname();

  useEffect(() => {
    onChange(pathname);
  }, [pathname, onChange]);

  return null;
}

const Navbar = () => {
  const { navigateTo } = useViewTransition();
  const [hidden, setHidden] = useState(false);
  const [pathname, setPathname] = useState(LINKS[0].href);
  const [active, setActive] = useState(LINKS[0].href);
  const [hovered, setHovered] = useState(null);
  const [indicator, setIndicator] = useState({
    x: 0,
    width: 0,
    visible: false,
    animated: false,
  });

  const linkRefs = useRef({});
  const progressRef = useRef(null);
  const lastY = useRef(0);

  const handlePathnameChange = useCallback((nextPath) => {
    setPathname(nextPath);
    setHidden(false);
    const match = LINKS.find(
      (l) => !l.href.startsWith("#") && l.href === nextPath
    );
    if (match) {
      setActive(match.href);
    } else if (nextPath?.startsWith("/project")) {
      setActive("/");
    }
  }, []);

  const handleNavClick = (e, href) => {
    if (href.startsWith("#")) return;
    // Allow normal browser behavior for new-tab / modified clicks
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    e.preventDefault();

    if (pathname === href) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setActive(href);
    navigateTo(href);
  };

  // Scroll progress + hide on scroll down / reveal on scroll up
  useEffect(() => {
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const max =
        document.documentElement.scrollHeight - window.innerHeight;

      if (progressRef.current) {
        const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      const delta = y - lastY.current;
      if (y < 80) {
        setHidden(false);
        lastY.current = y;
      } else if (Math.abs(delta) > 6) {
        setHidden(delta > 0);
        lastY.current = y;
      }

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    // Start from the restored scroll position so the header doesn't animate on reload
    lastY.current = window.scrollY;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track which section is in view (needs id="home", id="about", id="contact")
  useEffect(() => {
    const sections = LINKS.filter((l) => l.href.startsWith("#"))
  .map((l) => document.querySelector(l.href))
  .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Slide the underline to the hovered link, or back to the active one
  const target = hovered ?? active;

  useEffect(() => {
    const measure = () => {
      const el = linkRefs.current[target];
      if (!el) return;
      setIndicator((prev) => ({
        x: el.offsetLeft,
        width: el.offsetWidth,
        visible: true,
        animated: prev.visible,
      }));
    };

    // Wait for fonts so widths are final (avoids a jump after the font swap)
    let cancelled = false;
    const ready = document.fonts?.ready ?? Promise.resolve();
    ready.then(() => {
      if (!cancelled) measure();
    });

    window.addEventListener("resize", measure);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", measure);
    };
  }, [target]);

  return (
    <>
      <Suspense fallback={null}>
        <PathnameSync onChange={handlePathnameChange} />
      </Suspense>

      {/* Scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[31] h-[2px] w-full "
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-current will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <header
        className={`pointer-events-none fixed left-0 top-0 z-[30] flex h-[5.5rem] transform-gpu will-change-transform w-full items-center justify-between px-6 transition-transform duration-700 motion-reduce:transition-none md:px-12 ${EASE} ${
          hidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <Link
          href="/"
          onClick={(e) => handleNavClick(e, "/")}
          aria-label="Darshan Walher, go home"
          className="pointer-events-auto rounded-sm focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-current"
        >
          <div className="overflow-hidden">
            <h3 className="nav-reveal text-[1.35rem] font-semibold tracking-[0.04em]">
              DARSHAN WALHER
            </h3>
          </div>
        </Link>

        <nav
          aria-label="Primary"
          className="pointer-events-auto relative flex gap-10"
          onMouseLeave={() => setHovered(null)}
        >
          {LINKS.map(({ label, href }, i) => {
            const chars = label.split("");
            const isHash = href.startsWith("#");
            const LinkTag = isHash ? "a" : Link;
            return (
              <LinkTag
                key={href}
                href={href}
                ref={(el) => {
                  linkRefs.current[href] = el;
                }}
                onClick={(e) => handleNavClick(e, href)}
                aria-label={label}
                aria-current={active === href ? "true" : undefined}
                onMouseEnter={() => setHovered(href)}
                onFocus={() => setHovered(href)}
                onBlur={() => setHovered(null)}
                className={`group rounded-sm py-1 transition-opacity duration-300 motion-reduce:transition-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-current ${
                  target === href ? "opacity-100" : "opacity-50"
                }`}
              >
                <div className="overflow-hidden">
                  <h3
                    aria-hidden="true"
                    className="nav-reveal nav-split text-[1.25rem] font-medium tracking-tight"
                    style={{ animationDelay: `${0.05 + i * 0.05}s` }}
                  >
                    <span className="nav-split-layer nav-split-layer--base">
                      {chars.map((char, ci) => (
                        <span
                          key={ci}
                          className="nav-split-char"
                          style={{ transitionDelay: `${ci * 24}ms` }}
                        >
                          {char}
                        </span>
                      ))}
                    </span>
                    <span className="nav-split-layer nav-split-layer--clone">
                      {chars.map((char, ci) => (
                        <span
                          key={ci}
                          className="nav-split-char"
                          style={{ transitionDelay: `${ci * 24}ms` }}
                        >
                          {char}
                        </span>
                      ))}
                    </span>
                  </h3>
                </div>
              </LinkTag>
            );
          })}

          {/* Sliding underline */}
          <span
            aria-hidden="true"
            className={`absolute -bottom-0.5 left-0 h-px bg-current motion-reduce:transition-none ${
              indicator.animated
                ? `transition-[transform,width,opacity] duration-500 ${EASE}`
                : ""
            }`}
            style={{
              width: indicator.width,
              transform: `translateX(${indicator.x}px)`,
              opacity: indicator.visible ? 1 : 0,
            }}
          />
        </nav>
      </header>
    </>
  );
};

export default Navbar;